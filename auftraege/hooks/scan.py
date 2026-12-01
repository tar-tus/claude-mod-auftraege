"""Liest die Sitzungsverlaeufe unter ~/.claude/projects und gibt pro Sitzung
Titel, Aufgabenlisten, offene Frage, letzte Aktivitaet und Token-Kosten als
JSON aus. Nur lesend; Nachrichten werden nur gekuerzt ausgegeben."""
import json, os, sys, time

DAYS = 14
ROOT = os.path.join(os.path.expanduser("~"), ".claude", "projects")
MARKERS = ('"custom-title"', '"agent-name"', "update_plan", "wrap_up", '"type":"user"', '"usage"')

# US-Dollar pro 1 Mio. Token: (Input, Output, Cache-Lesen). Cache-Schreiben:
# 5 Minuten = 1,25 x Input, 1 Stunde = 2 x Input. Stand der Preisliste 2026-11-03.
PRICES = {
    "claude-fable-5-2": (8.0, 40.0, 0.20),
    "claude-mythos-5-2": (8.0, 40.0, 0.20),
    "claude-fable-5-1": (10.0, 50.0, 0.25),
    "claude-mythos-5-1": (10.0, 50.0, 0.25),
    "claude-fable-5": (10.0, 50.0, 1.00),
    "claude-opus-5-5": (4.0, 20.0, 0.20),
    "claude-opus-5": (5.0, 25.0, 0.50),
    "claude-opus-4-8": (5.0, 25.0, 0.50),
    "claude-opus-4-7": (5.0, 25.0, 0.50),
    "claude-opus-4-6": (5.0, 25.0, 0.50),
    "claude-sonnet-5-5": (2.0, 10.0, 0.10),
    "claude-sonnet-5": (2.0, 10.0, 0.20),
    "claude-sonnet-4-6": (3.0, 15.0, 0.30),
    "claude-haiku-5-5": (0.10, 0.50, 0.01),
    "claude-haiku-4-5": (1.0, 5.0, 0.10),
}


def price_for(model):
    model = (model or "").lower()
    for key in sorted(PRICES, key=len, reverse=True):
        if model.startswith(key) or key in model:
            return PRICES[key]
    return None


def short(text, n=160):
    text = " ".join(str(text).split())
    return text if len(text) <= n else text[: n - 1] + "…"


def apply_plan(plan, inp, history):
    if "items" in inp:
        for p in plan:
            if p["status"] == "completed" and p["content"] not in history:
                history.append(p["content"])
        return [{"content": i.get("content", ""), "status": i.get("status", "pending")} for i in inp["items"]]
    plan = [dict(p) for p in plan]
    for idx in inp.get("done", []) or []:
        if isinstance(idx, int) and 1 <= idx <= len(plan):
            plan[idx - 1]["status"] = "completed"
    if inp.get("advance"):
        cur = next((p for p in plan if p["status"] == "in_progress"), None)
        if cur:
            cur["status"] = "completed"
        nxt = next((p for p in plan if p["status"] == "pending"), None)
        if nxt:
            nxt["status"] = "in_progress"
    start = inp.get("start")
    if isinstance(start, int) and 1 <= start <= len(plan):
        for p in plan:
            if p["status"] == "in_progress":
                p["status"] = "pending"
        plan[start - 1]["status"] = "in_progress"
    return plan


def user_text(msg):
    content = msg.get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        if any(isinstance(c, dict) and c.get("type") == "tool_result" for c in content):
            return None
        parts = [c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text"]
        return " ".join(parts) if parts else None
    return None


class Cost:
    def __init__(self):
        self.seen = set()
        self.usd = 0.0
        self.tokens = {"input": 0, "output": 0, "cacheWrite": 0, "cacheRead": 0}
        self.unpriced = set()

    def add(self, d):
        msg = d.get("message") or {}
        usage = msg.get("usage")
        if not isinstance(usage, dict):
            return
        mid = msg.get("id") or d.get("requestId") or d.get("uuid")
        if mid in self.seen:
            return
        self.seen.add(mid)
        inp = usage.get("input_tokens") or 0
        out = usage.get("output_tokens") or 0
        cw = usage.get("cache_creation_input_tokens") or 0
        cr = usage.get("cache_read_input_tokens") or 0
        split = usage.get("cache_creation") or {}
        cw1h = split.get("ephemeral_1h_input_tokens")
        cw5m = split.get("ephemeral_5m_input_tokens")
        if cw1h is None and cw5m is None:
            cw1h, cw5m = cw, 0  # Claude Code schreibt meist mit 1 Stunde
        self.tokens["input"] += inp
        self.tokens["output"] += out
        self.tokens["cacheWrite"] += cw
        self.tokens["cacheRead"] += cr
        p = price_for(msg.get("model"))
        if p is None:
            if msg.get("model") and msg.get("model") != "<synthetic>":
                self.unpriced.add(msg.get("model"))
            return
        pin, pout, pread = p
        self.usd += (inp * pin + out * pout + (cw5m or 0) * pin * 1.25 + (cw1h or 0) * pin * 2 + cr * pread) / 1e6


AGENT_RECENT_MS = 60 * 60 * 1000  # fertige Agenten noch 1 Std. zeigen
AGENT_STALE_MS = 15 * 60 * 1000  # ohne Lebenszeichen gilt ein Agent als beendet


def agent_info(fp):
    """Art, Aufgabe und Zustand eines Unteragenten aus seiner .meta.json."""
    meta = {}
    try:
        with open(fp[:-6] + ".meta.json", encoding="utf-8") as f:
            meta = json.load(f)
    except (OSError, ValueError):
        pass
    at = os.path.getmtime(fp) * 1000
    running = not meta.get("finished") and time.time() * 1000 - at < AGENT_STALE_MS
    return {
        "id": os.path.basename(fp)[:-6],
        "type": str(meta.get("agentType") or "agent"),
        "desc": short(meta.get("description") or "", 80),
        "running": running,
        "at": at,
    }


def read_lines(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            if any(m in line for m in MARKERS):
                try:
                    yield json.loads(line)
                except ValueError:
                    pass


def scan(path, project):
    st = os.stat(path)
    sid = os.path.basename(path)[:-6]
    s = {"id": sid, "project": project, "title": None, "agent": None, "plan": [], "done": [],
         "recap": None, "ask": None, "askAt": "", "lastUser": None, "lastUserAt": "",
         "mtime": st.st_mtime * 1000, "firstUsers": [], "recaps": [], "cwd": None}
    cost = Cost()
    q = {"total": 0, "answered": 0, "turnTool": 0, "lastText": ""}

    def close_turn(answered):
        n = q["turnTool"] or (1 if q["lastText"].rstrip().endswith("?") else 0)
        q["total"] += n
        if answered:
            q["answered"] += n
        q["turnTool"], q["lastText"] = 0, ""

    for d in read_lines(path):
        t = d.get("type")
        if t == "custom-title":
            s["title"] = d.get("customTitle")
        elif t == "agent-name":
            s["agent"] = d.get("agentName")
        elif t == "assistant":
            cost.add(d)
            if d.get("isSidechain"):
                continue
            msg = d.get("message") or {}
            usage = msg.get("usage")
            if isinstance(usage, dict) and msg.get("model") != "<synthetic>":
                split = usage.get("cache_creation") or {}
                ctx = sum(usage.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
                if ctx:
                    s["cache"] = {
                        "at": d.get("timestamp", ""),
                        "tokens": ctx,
                        "ttlMin": 5 if (split.get("ephemeral_5m_input_tokens") and not split.get("ephemeral_1h_input_tokens")) else 60,
                        "model": msg.get("model"),
                    }
            for c in (d.get("message") or {}).get("content") or []:
                if isinstance(c, dict) and c.get("type") == "text" and c.get("text", "").strip():
                    q["lastText"] = c["text"]
                if not isinstance(c, dict) or c.get("type") != "tool_use":
                    continue
                name, inp = c.get("name", ""), c.get("input") or {}
                q["lastText"] = ""
                if name == "AskUserQuestion":
                    q["turnTool"] += len(inp.get("questions") or []) or 1
                elif name.endswith("wrap_up") and inp.get("ask"):
                    q["turnTool"] += 1
                if name.endswith("update_plan"):
                    s["plan"] = apply_plan(s["plan"], inp, s["done"])
                elif name.endswith("wrap_up"):
                    s["recap"] = short(inp.get("recap", ""), 300)
                    s["recaps"] = (s["recaps"] + [s["recap"]])[-4:]
                    s["ask"] = inp.get("ask")
                    s["askAt"] = d.get("timestamp", "")
        elif t == "user" and not d.get("isSidechain") and not d.get("isMeta"):
            if d.get("cwd"):
                s["cwd"] = d.get("cwd")
            text = user_text(d.get("message") or {})
            # Warmhalte- und Aufraeum-Nachrichten zaehlen nicht als Antwort des Nutzers
            if text and "[Cache warmhalten]" not in text and "[Aufräumen]" not in text and not text.lstrip().startswith(("<", "Base directory for this skill")):
                close_turn(True)
                s["lastUser"] = short(text)
                s["lastUserAt"] = d.get("timestamp", "")
                if len(s["firstUsers"]) < 3:
                    s["firstUsers"].append(short(text, 400))
    close_turn(False)
    s["questions"] = {"total": q["total"], "open": q["total"] - q["answered"]}
    # Kosten der Unteragenten dieser Sitzung (eigene Dateien)
    sub = os.path.join(os.path.dirname(path), sid, "subagents")
    agents = []
    if os.path.isdir(sub):
        for name in os.listdir(sub):
            if name.endswith(".jsonl"):
                fp = os.path.join(sub, name)
                for d in read_lines(fp):
                    if d.get("type") == "assistant":
                        cost.add(d)
                agents.append(agent_info(fp))
    now = time.time() * 1000
    agents = [a for a in agents if a["running"] or now - a["at"] < AGENT_RECENT_MS]
    agents.sort(key=lambda a: (not a["running"], -a["at"]))
    s["agents"] = agents[:10]
    s["name"] = s["title"] or s["agent"] or (short(s["firstUsers"][0], 60) if s["firstUsers"] else "Ohne Titel")
    s["waiting"] = bool(s["ask"]) and s["askAt"] > s["lastUserAt"]
    if not s["waiting"]:
        s["ask"] = None
    s["done"] = s["done"][-20:]
    c = s.get("cache")
    if c:
        p = price_for(c["model"])
        # Neu einlesen = Cache neu schreiben (1 Std.: 2 x Input), warm = nur lesen
        c["coldUsd"] = round(c["tokens"] * p[0] * (2 if c["ttlMin"] == 60 else 1.25) / 1e6, 2) if p else None
        c["warmUsd"] = round(c["tokens"] * p[2] / 1e6, 2) if p else None
    else:
        s["cache"] = None
    s["costUsd"] = round(cost.usd, 4)
    s["tokens"] = cost.tokens
    s["unpriced"] = sorted(cost.unpriced)
    return s


def main():
    now = time.time()
    out = []
    if os.path.isdir(ROOT):
        for project in os.listdir(ROOT):
            pdir = os.path.join(ROOT, project)
            if not os.path.isdir(pdir):
                continue
            for name in os.listdir(pdir):
                path = os.path.join(pdir, name)
                if not name.endswith(".jsonl") or now - os.path.getmtime(path) > DAYS * 86400:
                    continue
                try:
                    out.append(scan(path, project))
                except OSError:
                    pass
    out.sort(key=lambda s: s["mtime"], reverse=True)
    sys.stdout.write(json.dumps({"sessions": out, "at": now * 1000}, ensure_ascii=False))


if __name__ == "__main__":
    main()
