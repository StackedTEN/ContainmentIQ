#!/usr/bin/env python3
"""Generate on-brand SVG screenshot placeholders for the README.
Pure-stdlib; writes 1600x1000 mockups that match the app's design tokens."""
import os

W, H = 1600, 1000
INK_BG = "#0a0e14"
INK_PANEL = "#111722"
INK_PANEL2 = "#0e141d"
LINE = "#1e2733"
LINE_STRONG = "#2a3645"
TEXT = "#e2e8f0"
MUTED = "#64748b"
FAINT = "#3b4757"
SIGNAL = "#34d3e0"
SIGNAL_DIM = "#16b6c4"
AMBER = "#fbbf24"
ROSE = "#f87171"
EMERALD = "#34d399"
ORANGE = "#fb923c"

NAV = [
    ("Overview", False),
    ("Intake", False),
    ("Commander", False),
    ("Agentic Analysis", False),
    ("Triage", False),
    ("Blast Radius", False),
    ("Containment", False),
    ("Approvals", False),
    ("Brief", False),
    ("Ledger", False),
]

FONT = "Sora, 'Segoe UI', system-ui, sans-serif"
MONO = "'IBM Plex Mono', ui-monospace, monospace"


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def rect(x, y, w, h, fill, rx=0, stroke=None, sw=1, opacity=None):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"'
    if stroke:
        s += f' stroke="{stroke}" stroke-width="{sw}"'
    if opacity is not None:
        s += f' opacity="{opacity}"'
    return s + "/>"


def text(x, y, s, fill=TEXT, size=15, weight=400, font=FONT, anchor="start", spacing=None):
    extra = f' letter-spacing="{spacing}"' if spacing else ""
    return (f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}" font-weight="{weight}" '
            f'font-family="{font}" text-anchor="{anchor}"{extra}>{esc(s)}</text>')


def circle(cx, cy, r, fill):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"/>'


def badge(x, y, label, color):
    w = 16 + len(label) * 7.2
    return (rect(x, y, w, 22, color, rx=11, opacity=0.14)
            + circle(x + 11, y + 11, 3, color)
            + text(x + 20, y + 15, label, fill=color, size=11, weight=600))


def chrome(active_label, title, eyebrow):
    """Common app chrome: safety banner, sidebar, topbar, page header."""
    p = []
    p.append(rect(0, 0, W, H, INK_BG))
    # safety banner
    p.append(rect(0, 0, W, 28, AMBER, opacity=0.06))
    p.append(circle(24, 14, 4, AMBER))
    p.append(text(38, 19, "Simulated containment actions only. No production systems are modified.",
                  fill=AMBER, size=12, weight=600))
    # sidebar
    SB = 230
    p.append(rect(0, 28, SB, H - 28, INK_PANEL2))
    p.append(f'<line x1="{SB}" y1="28" x2="{SB}" y2="{H}" stroke="{LINE}" stroke-width="1"/>')
    p.append(circle(34, 70, 9, SIGNAL))
    p.append(text(54, 67, "Containment", fill=TEXT, size=15, weight=700))
    p.append(text(54, 85, "Command Lab", fill=MUTED, size=12, weight=500))
    y = 130
    for label, _ in NAV:
        is_active = label == active_label
        if is_active:
            p.append(rect(14, y - 18, SB - 28, 34, SIGNAL, rx=8, opacity=0.12))
            p.append(rect(14, y - 18, 3, 34, SIGNAL, rx=2))
        p.append(circle(34, y - 1, 3, SIGNAL if is_active else FAINT))
        p.append(text(54, y + 3, label, fill=TEXT if is_active else MUTED,
                      size=13, weight=600 if is_active else 400))
        y += 44
    # topbar
    p.append(rect(SB, 28, W - SB, 56, INK_PANEL, opacity=0.5))
    p.append(f'<line x1="{SB}" y1="84" x2="{W}" y2="84" stroke="{LINE}" stroke-width="1"/>')
    p.append(text(SB + 26, 61, "INC-2041", fill=MUTED, size=13, font=MONO))
    p.append(text(SB + 110, 61, "Finance endpoint compromise", fill=TEXT, size=14, weight=500))
    p.append(badge(W - 360, 45, "CRITICAL", ROSE))
    p.append(rect(W - 250, 45, 150, 22, INK_PANEL, rx=6, stroke=LINE, sw=1))
    p.append(text(W - 240, 60, "Payroll run in", fill=MUTED, size=11))
    p.append(text(W - 150, 60, "05:58:12", fill=AMBER, size=11, font=MONO, weight=600))
    p.append(rect(W - 90, 45, 70, 22, INK_PANEL, rx=6, stroke=LINE, sw=1))
    p.append(text(W - 70, 60, "Reset", fill=MUTED, size=11))
    # page header
    p.append(text(SB + 40, 138, eyebrow, fill=SIGNAL, size=12, weight=600, spacing="2"))
    p.append(text(SB + 40, 170, title, fill="#f8fafc", size=28, weight=600))
    return p, SB


def stat_card(x, y, w, label, value, accent=SIGNAL):
    return [
        rect(x, y, w, 88, INK_PANEL, rx=12, stroke=LINE, sw=1),
        text(x + 18, y + 30, label, fill=MUTED, size=12, weight=500),
        text(x + 18, y + 64, value, fill=accent, size=26, weight=700, font=MONO),
    ]


def panel(x, y, w, h, title=None):
    out = [rect(x, y, w, h, INK_PANEL, rx=14, stroke=LINE, sw=1)]
    if title:
        out.append(text(x + 20, y + 30, title, fill=TEXT, size=14, weight=600))
        out.append(f'<line x1="{x}" y1="{y+46}" x2="{x+w}" y2="{y+46}" stroke="{LINE}" stroke-width="1"/>')
    return out


def bar_rows(x, y, w, rows, gap=34, label_color=MUTED):
    out = []
    for i, (lbl, frac, col) in enumerate(rows):
        ry = y + i * gap
        out.append(text(x, ry, lbl, fill=label_color, size=12))
        track_x = x + 150
        track_w = w - 170
        out.append(rect(track_x, ry - 11, track_w, 8, LINE_STRONG, rx=4))
        out.append(rect(track_x, ry - 11, int(track_w * frac), 8, col, rx=4))
        out.append(text(track_x + track_w + 8, ry, str(int(frac * 100)), fill=col, size=11, font=MONO, anchor="end"))
    return out


def watermark(screen, sb):
    cx = (sb + W) / 2
    return [
        text(cx, H - 30, f"Containment Command Lab  ·  screenshot placeholder  ·  {screen}",
             fill=FAINT, size=12, font=MONO, anchor="middle", spacing="1"),
    ]


def skeleton_lines(x, y, w, n, gap=20, last_short=True):
    out = []
    for i in range(n):
        lw = int(w * (0.6 if (last_short and i == n - 1) else 1.0))
        out.append(rect(x, y + i * gap, lw, 9, LINE_STRONG, rx=4, opacity=0.7))
    return out


def svg_wrap(parts):
    body = "\n".join(parts)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
            f'width="{W}" height="{H}" role="img">\n{body}\n</svg>\n')


def screen_landing():
    p = [rect(0, 0, W, H, INK_BG)]
    p.append(rect(0, 0, W, 28, AMBER, opacity=0.06))
    p.append(circle(24, 14, 4, AMBER))
    p.append(text(38, 19, "Simulated containment actions only. No production systems are modified.",
                  fill=AMBER, size=12, weight=600))
    SB = 230
    p.append(rect(0, 28, SB, H - 28, INK_PANEL2))
    p.append(f'<line x1="{SB}" y1="28" x2="{SB}" y2="{H}" stroke="{LINE}" stroke-width="1"/>')
    p.append(circle(34, 70, 9, SIGNAL))
    p.append(text(54, 67, "Containment", fill=TEXT, size=15, weight=700))
    p.append(text(54, 85, "Command Lab", fill=MUTED, size=12, weight=500))
    y = 130
    for label, _ in NAV:
        is_active = label == "Overview"
        if is_active:
            p.append(rect(14, y - 18, SB - 28, 34, SIGNAL, rx=8, opacity=0.12))
            p.append(rect(14, y - 18, 3, 34, SIGNAL, rx=2))
        p.append(circle(34, y - 1, 3, SIGNAL if is_active else FAINT))
        p.append(text(54, y + 3, label, fill=TEXT if is_active else MUTED, size=13,
                      weight=600 if is_active else 400))
        y += 44
    # hero
    hx, hy, hw, hh = SB + 40, 120, W - SB - 80, 300
    p += panel(hx, hy, hw, hh)
    p.append(rect(hx, hy, hw, hh, SIGNAL, rx=14, opacity=0.04))
    p.append(rect(hx + 36, hy + 40, 360, 26, SIGNAL, rx=13, opacity=0.12))
    p.append(text(hx + 52, hy + 58, "Containment Command Lab · public demonstration", fill=SIGNAL, size=12, weight=600))
    p.append(text(hx + 34, hy + 120, "Machine-speed containment reasoning.", fill="#f8fafc", size=40, weight=700))
    p.append(text(hx + 34, hy + 168, "Human-approved action.", fill=SIGNAL, size=40, weight=700))
    p += skeleton_lines(hx + 36, hy + 205, 760, 2, gap=22)
    p.append(rect(hx + 36, hy + 250, 170, 40, SIGNAL, rx=10))
    p.append(text(hx + 121, hy + 275, "Launch the demo", fill="#06141a", size=14, weight=700, anchor="middle"))
    p.append(rect(hx + 220, hy + 250, 150, 40, INK_PANEL, rx=10, stroke=LINE_STRONG, sw=1))
    p.append(text(hx + 295, hy + 275, "See the agents", fill=TEXT, size=14, weight=500, anchor="middle"))
    # scenario cards
    p.append(text(SB + 40, 470, "CHOOSE A SCENARIO", fill=SIGNAL, size=12, weight=600, spacing="2"))
    cards = [
        ("Finance endpoint compromise", "CRITICAL", ROSE),
        ("Cloud identity compromise", "HIGH", ORANGE),
        ("Ransomware on file share", "CRITICAL", ROSE),
        ("Suspicious OAuth app", "MEDIUM", AMBER),
        ("Executive mailbox compromise", "HIGH", ORANGE),
    ]
    cw = (W - SB - 80 - 2 * 20) / 3
    for i, (name, sev, col) in enumerate(cards):
        cx = SB + 40 + (i % 3) * (cw + 20)
        cy = 490 + (i // 3) * 150
        p += panel(cx, cy, cw, 132)
        p.append(rect(cx + 18, cy + 18, 36, 36, SIGNAL, rx=9, opacity=0.12))
        p.append(circle(cx + 36, cy + 36, 7, SIGNAL))
        p.append(badge(cx + cw - 110, cy + 22, sev, col))
        p.append(text(cx + 18, cy + 80, name, fill=TEXT, size=14, weight=600))
        p += skeleton_lines(cx + 18, cy + 98, int(cw - 36), 2, gap=14)
    p += watermark("landing", SB)
    return svg_wrap(p)


def screen_commander():
    p, SB = chrome("Commander", "Incident Commander", "STEP 2 · COMMAND")
    x0 = SB + 40
    cw = (W - SB - 80 - 3 * 18) / 4
    stats = [("Blast radius", "78", SIGNAL), ("Agents", "8 / 8", SIGNAL),
             ("Decisions", "2", TEXT), ("Payroll run", "05:58", AMBER)]
    for i, (l, v, a) in enumerate(stats):
        p += stat_card(x0 + i * (cw + 18), 200, cw, l, v, a)
    # left: recommended option + agent status
    lw = (W - SB - 80) * 0.62
    p += panel(x0, 312, lw, 300, "Recommended containment · agent-proposed")
    p.append(badge(x0 + lw - 150, 320, "TARGETED · B", SIGNAL))
    p += skeleton_lines(x0 + 20, 380, int(lw - 220), 3)
    p += bar_rows(x0 + 20, 470, int(lw - 40), [
        ("Confidence", 0.84, SIGNAL),
        ("Risk of delay", 0.71, AMBER),
        ("Composite fit", 0.80, EMERALD),
    ])
    p.append(rect(x0 + 20, 560, 200, 38, SIGNAL, rx=9, opacity=0.18))
    p.append(text(x0 + 120, 584, "Route for approval", fill=SIGNAL, size=13, weight=600, anchor="middle"))
    # right: agent run summary
    rx = x0 + lw + 24
    rw = (W - SB - 80) - lw - 24
    p += panel(rx, 312, rw, 300, "Agentic analysis")
    agents = ["Triage", "Blast Radius", "Evidence", "Containment", "Business Impact", "Authority", "Briefing", "Guardrail"]
    for i, a in enumerate(agents):
        ay = 372 + i * 28
        p.append(circle(rx + 22, ay - 4, 4, EMERALD))
        p.append(text(rx + 38, ay, a, fill=MUTED, size=12))
        p.append(text(rx + rw - 20, ay, "ok", fill=EMERALD, size=11, font=MONO, anchor="end"))
    p += watermark("commander", SB)
    return svg_wrap(p)


def screen_agents():
    p, SB = chrome("Agentic Analysis", "Agentic Analysis", "ADVISORY · 8 AGENTS")
    x0 = SB + 40
    p.append(rect(x0, 200, W - SB - 80, 44, SIGNAL, rx=10, opacity=0.06))
    p.append(circle(x0 + 22, 222, 4, SIGNAL))
    p.append(text(x0 + 38, 227, "Agents advise · humans approve · the ledger attests. Nothing executes here.",
                  fill=SIGNAL, size=13, weight=500))
    cards = [
        ("Triage Agent", "fact / assumption / unknown", EMERALD),
        ("Blast Radius Agent", "graph + exposure scoring", SIGNAL),
        ("Evidence Agent", "preserve-before-contain", SIGNAL),
        ("Containment Agent", "proposes strategy", AMBER),
        ("Business Impact Agent", "owns the trade-off", ORANGE),
        ("Decision Authority Agent", "maps approval chain", SIGNAL),
        ("Briefing Agent", "leadership summary", SIGNAL),
        ("Execution Guardrail", "blocks until approved", ROSE),
    ]
    cw = (W - SB - 80 - 3 * 18) / 4
    for i, (name, sub, col) in enumerate(cards):
        cx = x0 + (i % 4) * (cw + 18)
        cy = 270 + (i // 4) * 220
        p += panel(cx, cy, cw, 200)
        p.append(rect(cx + 18, cy + 18, 34, 34, col, rx=9, opacity=0.14))
        p.append(circle(cx + 35, cy + 35, 6, col))
        p.append(text(cx + 18, cy + 80, name, fill=TEXT, size=13, weight=600))
        p.append(text(cx + 18, cy + 100, sub, fill=MUTED, size=11, font=MONO))
        p += skeleton_lines(cx + 18, cy + 124, int(cw - 36), 3, gap=16)
        p.append(badge(cx + 18, cy + 168, "requires approval", col))
    p += watermark("agents", SB)
    return svg_wrap(p)


def screen_blast():
    p, SB = chrome("Blast Radius", "Blast Radius Map", "STEP 4 · EXPOSURE")
    x0 = SB + 40
    cw = (W - SB - 80 - 3 * 18) / 4
    stats = [("Blast radius", "78", SIGNAL), ("Nodes mapped", "8", TEXT),
             ("Suspected paths", "2", AMBER), ("Critical services", "2", ROSE)]
    for i, (l, v, a) in enumerate(stats):
        p += stat_card(x0 + i * (cw + 18), 200, cw, l, v, a)
    # graph panel
    gw = W - SB - 80
    p += panel(x0, 312, gw, 470, "Propagation graph")
    nodes = [
        (x0 + 120, 470, "Unusual Geo", ROSE),
        (x0 + 340, 420, "Identity Provider", ORANGE),
        (x0 + 560, 470, "P. Martin", ROSE),
        (x0 + 780, 410, "FIN-EP-204", ROSE),
        (x0 + 780, 560, "M365 Mailbox", ORANGE),
        (x0 + 1000, 470, "FIN-FS-01", ORANGE),
        (x0 + 1180, 410, "Payroll", ROSE),
        (x0 + 1180, 560, "Payment GW", ROSE),
    ]
    edges = [(0, 1), (1, 2), (2, 3), (3, 4), (3, 5), (5, 6), (2, 7)]
    suspected = {(3, 5), (2, 7)}
    for a, b in edges:
        x1, y1 = nodes[a][0], nodes[a][1]
        x2, y2 = nodes[b][0], nodes[b][1]
        dash = ' stroke-dasharray="6 5"' if (a, b) in suspected else ""
        col = AMBER if (a, b) in suspected else LINE_STRONG
        p.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="2"{dash} opacity="0.8"/>')
    for nx, ny, label, col in nodes:
        p.append(circle(nx, ny, 30, INK_PANEL2))
        p.append(f'<circle cx="{nx}" cy="{ny}" r="30" fill="none" stroke="{col}" stroke-width="2"/>')
        p.append(circle(nx, ny, 7, col))
        p.append(text(nx, ny + 52, label, fill=MUTED, size=11, anchor="middle"))
    p += watermark("blast-radius", SB)
    return svg_wrap(p)


def screen_ledger():
    p, SB = chrome("Ledger", "Containment Ledger", "STEP 8 · AUDIT")
    x0 = SB + 40
    cw = (W - SB - 80 - 3 * 18) / 4
    stats = [("Ledger entries", "12", TEXT), ("Decisions tracked", "2", TEXT),
             ("Approval events", "4", EMERALD), ("Simulated exec", "1", SIGNAL)]
    for i, (l, v, a) in enumerate(stats):
        p += stat_card(x0 + i * (cw + 18), 200, cw, l, v, a)
    tw = W - SB - 80
    p += panel(x0, 312, tw, 470)
    # header row
    cols = [("SEQ", x0 + 24), ("TIMESTAMP", x0 + 90), ("ACTOR", x0 + 280),
            ("ACTION", x0 + 520), ("STATUS", x0 + 820), ("HASH", x0 + 1060)]
    for label, cx in cols:
        p.append(text(cx, 348, label, fill=MUTED, size=11, weight=600, font=MONO, spacing="1"))
    p.append(f'<line x1="{x0}" y1="362" x2="{x0+tw}" y2="362" stroke="{LINE}" stroke-width="1"/>')
    rows = [
        ("01", "14:49:22", "system", "Incident opened", "", SIGNAL),
        ("02", "14:50:10", "lab.operator", "Containment drafted", "Drafted", MUTED),
        ("03", "14:50:41", "agent.orchestrator", "Agentic analysis completed", "", SIGNAL),
        ("04", "14:51:02", "IR Lead", "Approval granted", "Approved", EMERALD),
        ("05", "14:51:20", "Incident Commander", "Approval granted", "Approved", EMERALD),
        ("06", "14:51:55", "Business Owner", "Approval granted", "Approved", EMERALD),
        ("07", "14:52:30", "lab.operator", "Simulated execution started", "Sim Executed", SIGNAL),
        ("08", "14:52:31", "containment.engine", "Simulated step", "", MUTED),
        ("09", "14:52:31", "containment.engine", "Simulated step", "", MUTED),
        ("10", "14:53:14", "lab.operator", "Rollback (simulated)", "Rolled Back", AMBER),
    ]
    for i, (seq, ts, actor, action, status, col) in enumerate(rows):
        ry = 392 + i * 37
        if i % 2 == 0:
            p.append(rect(x0 + 8, ry - 22, tw - 16, 32, LINE, rx=6, opacity=0.35))
        p.append(text(x0 + 24, ry, seq, fill=MUTED, size=12, font=MONO))
        p.append(text(x0 + 90, ry, ts, fill=MUTED, size=12, font=MONO))
        p.append(text(x0 + 280, ry, actor, fill=TEXT, size=12, font=MONO))
        p.append(text(x0 + 520, ry, action, fill=TEXT, size=12))
        if status:
            p.append(badge(x0 + 820, ry - 16, status, col))
        p.append(text(x0 + 1060, ry, f"{seq}a9f…{i}c2", fill=FAINT, size=11, font=MONO))
    p += watermark("ledger", SB)
    return svg_wrap(p)


def main():
    out_dir = os.path.join(os.path.dirname(__file__), "..", "public", "screenshots")
    out_dir = os.path.abspath(out_dir)
    os.makedirs(out_dir, exist_ok=True)
    files = {
        "landing.svg": screen_landing(),
        "commander.svg": screen_commander(),
        "agents.svg": screen_agents(),
        "blast-radius.svg": screen_blast(),
        "ledger.svg": screen_ledger(),
    }
    for name, content in files.items():
        with open(os.path.join(out_dir, name), "w") as f:
            f.write(content)
        print("wrote", name, len(content), "bytes")


if __name__ == "__main__":
    main()
