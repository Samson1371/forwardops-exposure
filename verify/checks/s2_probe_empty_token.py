# Generic probe used for AC-2.29 (VERIFY-2-1): empty token on a fresh dashboard page.
# Usage: ~/harness-venv/bin/python verify/checks/s2_probe_empty_token.py <base-url>
import sys, time
from playwright.sync_api import sync_playwright
base = sys.argv[1]
with sync_playwright() as pw:
    br = pw.chromium.launch()
    for variant in ("fresh page, field never touched", "fresh page, fill('')", "type x then clear", "spaces '   '"):
        page = br.new_page()
        reqs = []
        page.on("request", lambda r: reqs.append(r.method + " " + r.url))
        page.goto(base + "/dashboard")
        page.wait_for_timeout(500)
        t = page.locator('[data-testid="dashboard-token"]')
        if variant == "fresh page, fill('')":
            t.fill("")
        elif variant == "type x then clear":
            t.fill("x"); t.fill("")
        elif variant.startswith("spaces"):
            t.fill("   ")
        page.locator('[data-testid="dashboard-open"]').click()
        page.wait_for_timeout(3000)
        e = page.locator('[data-testid="dashboard-error"]')
        info = e.first.evaluate("x => ({text: x.innerText, hidden: x.hidden, display: getComputedStyle(x).display,"
                                " vis: x.checkVisibility()})") if e.count() else "absent"
        print(variant, "| error:", info, "| requests after load:", [r for r in reqs if "/dashboard" not in r])
        page.close()
    br.close()
