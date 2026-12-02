"""Generates docs/screen-flow.svg, the screen map and navigation diagram.

Run with: python3 docs/build-flow-diagram.py
One lane per area (sign-in, each bottom tab, manager). In each lane, the tab or entry
screen sits on the left, and each row is a chain of screens pushed from it.
"""
from html import escape
from pathlib import Path

W, H_NODE, COL0, COLW, NODEW = 1600, 50, 30, 332, 222
ROWH, LANE_PAD = 66, 18

STYLE = {
    "auth": ("#F4ECEE", "#6C3845", "#251F21"),
    "tab": ("#6C3845", "#4F2832", "#FFFFFF"),
    "screen": ("#FFFFFF", "#D9C8CC", "#251F21"),
    "form": ("#FEF4E2", "#E8A33A", "#251F21"),
    "mgr": ("#E8F1FE", "#2A85F5", "#251F21"),
}

# (lane title, entry node, rows). Entry/row node = (kind, title, subtitle). A row item may be ("edge", label).
LANES = [
    ("Signed out", ("auth", "Login", "email + password · demo accounts"), [
        [("edge", "Forgot password?"), ("auth", "Forgot Password", "email → 6-digit OTP → new password"), ("edge", "Update Password"), ("auth", "Back to Login", "")],
        [("edge", "first sign-in"), ("auth", "Activate Account", "temporary → new password"), ("edge", "Activate & Sign In"), ("tab", "Home tab", "signed in")],
    ]),
    ("Tab 1 · Home", ("tab", "Home", "My dashboard"), [
        [("edge", "KPI tiles"), ("screen", "Leave · Payslip · Claims", "Leave Balance, Latest Net Pay, Pending…"), ("edge", "Quick Actions"), ("form", "Apply Leave · Submit Expense", "Request Advance · Apply for Loan")],
        [("edge", "bell"), ("screen", "Notifications", "Today / Yesterday / Earlier"), ("edge", "tap item"), ("screen", "Linked record", "payslip, expense, leave…")],
        [("edge", "avatar"), ("screen", "My Profile", "Employment · Personal · Bank"), ("edge", "Edit contacts"), ("form", "Contact details", "personal email, phone")],
    ]),
    ("Tab 2 · Leave", ("tab", "My Leaves", "Requests | Balances | Calendar"), [
        [("edge", "New Request"), ("form", "New Leave Request", "type, dates, reason, files")],
        [("edge", "row"), ("screen", "Leave Request Details", "balance, rejection reason"), ("edge", "Edit (pending)"), ("form", "Edit Leave Request", "or Delete")],
    ]),
    ("Tab 3 · Pay", ("tab", "My Pay", "latest net pay + history"), [
        [("edge", "payslip row"), ("screen", "Payslip", "earnings, deductions, net · Download")],
        [("edge", "View all"), ("screen", "My Loans", "status filter"), ("edge", "row"), ("screen", "Loan Details", "repayment schedule"), ("edge", "Edit / Resubmit"), ("form", "New / Edit Loan", "amount, tenure, EMI preview")],
    ]),
    ("Tab 4 · Claims", ("tab", "My Claims", "My Expenses | My Advances"), [
        [("edge", "New Claim"), ("form", "Add Receipt", "AI scan or Add manually"), ("edge", "scanned"), ("form", "New Expense Claim", "payroll or against advance")],
        [("edge", "expense row"), ("screen", "Expense Details", "settlement, attachments"), ("edge", "Edit / Resubmit"), ("form", "Edit Expense Claim", "")],
        [("edge", "Request"), ("form", "Request Advance", "name, amount, purpose")],
        [("edge", "advance row"), ("screen", "Advance Details", "utilization, adjustments"), ("edge", "File expense"), ("form", "New Expense Claim", "linked to advance")],
    ]),
    ("Tab 5 · More", ("tab", "More", "menu · badge = unread + approvals"), [
        [("edge", ""), ("screen", "My Assets", "assigned + my requests"), ("edge", "Browse"), ("screen", "Asset Store", "Request Asset sheet")],
        [("edge", ""), ("screen", "My ID Card", "QR · BLE UUID · Print")],
        [("edge", ""), ("screen", "Company Policies", "search, category"), ("edge", "row"), ("screen", "Policy", "key points · View document")],
        [("edge", ""), ("screen", "Support Tickets", "status filter"), ("edge", "Create Ticket"), ("form", "Create Ticket", "subject, category, priority"), ("edge", "Submit"), ("screen", "Ticket", "comments · history")],
        [("edge", ""), ("screen", "Settings", "change password"), ("edge", "Sign Out"), ("auth", "Login", "")],
        [("edge", "also"), ("screen", "Profile · Notifications · My Loans", "same screens as above")],
    ]),
    ("Manager / HR only", ("mgr", "Approvals", "Leave · Expenses · Advances · Loans"), [
        [("edge", "row"), ("mgr", "Review Request", "details + attachments"), ("edge", "Approve"), ("mgr", "Decided", "list updates")],
        [("edge", "Reject"), ("mgr", "Reject sheet", "reason required"), ("edge", "Confirm Reject"), ("mgr", "Decided", "")],
    ]),
]


def node(x, y, kind, title, sub):
    fill, stroke, ink = STYLE[kind]
    sub_ink = "#E9DCE0" if kind == "tab" else "#65656F"
    out = [f'<rect x="{x}" y="{y}" width="{NODEW}" height="{H_NODE}" rx="12" fill="{fill}" stroke="{stroke}" stroke-width="1.4"/>']
    ty = y + (20 if sub else 30)
    out.append(f'<text x="{x + 14}" y="{ty}" class="t" fill="{ink}">{escape(title)}</text>')
    if sub:
        out.append(f'<text x="{x + 14}" y="{y + 37}" class="s" fill="{sub_ink}">{escape(sub)}</text>')
    return "\n".join(out)


def arrow(x1, y1, x2, y2, label=""):
    if y1 == y2:
        d = f"M{x1},{y1} H{x2 - 2}"
    else:
        mx = x1 + 14
        d = f"M{x1},{y1} H{mx} V{y2} H{x2 - 2}"
    out = [f'<path d="{d}" class="a" marker-end="url(#ah)"/>']
    if label:
        lx = (x1 + 22 + x2) / 2 if y1 != y2 else (x1 + x2) / 2
        out.append(f'<text x="{lx}" y="{y2 - 7}" class="l" text-anchor="middle">{escape(label)}</text>')
    return "\n".join(out)


parts, y = [], 86
for title, entry, rows in LANES:
    lane_h = len(rows) * ROWH + LANE_PAD * 2 + 14
    parts.append(f'<rect x="10" y="{y}" width="{W - 20}" height="{lane_h}" rx="16" class="lane"/>')
    parts.append(f'<text x="26" y="{y + 22}" class="lt">{escape(title.upper())}</text>')
    top = y + LANE_PAD + 14
    ey = top + (len(rows) - 1) * ROWH / 2
    parts.append(node(COL0, ey, *entry))
    for r, row in enumerate(rows):
        ry = top + r * ROWH
        col, prev_right, prev_mid, label = 1, COL0 + NODEW, ey + H_NODE / 2, ""
        for item in row:
            if item[0] == "edge":
                label = item[1]
                continue
            x = COL0 + col * COLW
            parts.append(arrow(prev_right, prev_mid, x, ry + H_NODE / 2, label))
            parts.append(node(x, ry, *item))
            prev_right, prev_mid, label, col = x + NODEW, ry + H_NODE / 2, "", col + 1
    y += lane_h + 12

legend_items = [("tab", "Tab / entry"), ("screen", "Pushed screen"), ("form", "Modal form"), ("auth", "Sign-in"), ("mgr", "Manager / HR")]
legend = []
lx = W - 20 - len(legend_items) * 132
for kind, name in legend_items:
    fill, stroke, _ = STYLE[kind]
    legend.append(f'<rect x="{lx}" y="40" width="18" height="18" rx="5" fill="{fill}" stroke="{stroke}"/><text x="{lx + 26}" y="54" class="s" fill="#251F21">{name}</text>')
    lx += 132

H = y + 10
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Inter, -apple-system, Segoe UI, sans-serif">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#B97A8A"/></marker>
<style>.t{{font-size:13.5px;font-weight:600}} .s{{font-size:11.5px}} .l{{font-size:10.5px;fill:#6C3845;font-weight:500}} .a{{fill:none;stroke:#B97A8A;stroke-width:1.5}} .lane{{fill:#FAF8F9;stroke:#E8E2E4}} .lt{{font-size:11px;font-weight:700;letter-spacing:.8px;fill:#65656F}}</style></defs>
<rect width="{W}" height="{H}" fill="#FFFFFF"/>
<text x="20" y="38" font-size="22" font-weight="700" fill="#251F21">HRConnect<tspan fill="#6C3845">.AI</tspan> mobile: screen map &amp; navigation</text>
<text x="20" y="62" font-size="12.5" fill="#65656F">Bottom tabs: Home · Leave · Pay · Claims · More. Each lane reads left to right: entry screen, then the screens and forms it opens.</text>
{"".join(legend)}
{chr(10).join(parts)}
</svg>'''
Path(__file__).with_name("screen-flow.svg").write_text(svg)
print("wrote screen-flow.svg", W, H)
