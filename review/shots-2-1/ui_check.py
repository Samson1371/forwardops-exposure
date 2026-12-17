import json
import sys
import urllib.request

from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
OUT = sys.argv[2]
results = []


def note(name, value):
    results.append((name, value))
    print(f"{name}: {value}")


def visible_fleet(page):
    ids = ["summary-day", "summary-open-exposures", "summary-overdue", "summary-exploited-open", "summary-risk"]
    vis = [i for i in ids if page.get_by_test_id(i).is_visible()]
    rows = page.locator('[data-testid^="exposure-"]')
    vis_rows = [rows.nth(k).get_attribute("data-testid") for k in range(rows.count()) if rows.nth(k).is_visible()]
    return vis + vis_rows


def error_state(page):
    err = page.get_by_test_id("dashboard-error")
    return {"error_visible": err.is_visible(), "error_text": err.text_content(), "fleet_visible": visible_fleet(page)}


def post(path, token, body, key):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + token, "Idempotency-Key": key})
    with urllib.request.urlopen(req) as r:
        return r.status


with sync_playwright() as p:
    browser = p.chromium.launch()
    for label, size in (("phone", {"width": 390, "height": 844}), ("desktop", {"width": 1440, "height": 900})):
        page = browser.new_page(viewport=size)
        console = []
        requests = []
        page.on("console", lambda m: console.append(f"{m.type}: {m.text}"))
        page.on("pageerror", lambda e: console.append(f"pageerror: {e}"))
        page.on("request", lambda r: requests.append(r.url))
        page.goto(BASE + "/dashboard")
        note(f"{label} initial", error_state(page))
        page.screenshot(path=f"{OUT}/s2-{label}-1-initial.png", full_page=True)

        # Empty token, before any open.
        page.get_by_test_id("dashboard-token").fill("")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(500)
        note(f"{label} empty token before open", error_state(page))
        page.screenshot(path=f"{OUT}/s2-{label}-2-empty-token.png", full_page=True)

        # Wrong and team tokens.
        for name, tok in (("unknown", "nope"), ("team", "team-tok"), ("feed", "feed-tok")):
            page.get_by_test_id("dashboard-token").fill(tok)
            page.get_by_test_id("dashboard-open").click()
            page.wait_for_timeout(700)
            note(f"{label} {name} token", error_state(page))
        page.screenshot(path=f"{OUT}/s2-{label}-3-team-token-error.png", full_page=True)

        # Ops token.
        page.get_by_test_id("dashboard-token").fill("ops-tok")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(700)
        st = error_state(page)
        st["summary"] = {i: page.get_by_test_id(i).text_content() for i in
                         ["summary-day", "summary-open-exposures", "summary-overdue", "summary-exploited-open", "summary-risk"]}
        rows = page.get_by_test_id("exposures").locator(":scope > *")
        st["rows"] = [rows.nth(k).get_attribute("data-testid") for k in range(rows.count())]
        st["cells"] = {t: page.get_by_test_id(t).text_content() for t in
                       ["exposure-d1/A1-package", "exposure-d1/A1-version", "exposure-d1/A1-due", "exposure-d1/A1-state",
                        "exposure-d1/A2-package", "exposure-d1/A2-state"]}
        note(f"{label} ops open", st)
        page.screenshot(path=f"{OUT}/s2-{label}-4-open.png", full_page=True)

        for eco in ("heron", "wren", ""):
            page.get_by_test_id("exposures-ecosystem").select_option(eco)
            page.wait_for_timeout(600)
            rows = page.get_by_test_id("exposures").locator(":scope > *")
            note(f"{label} filter '{eco}'", [rows.nth(k).get_attribute("data-testid") for k in range(rows.count())])
            if eco == "wren":
                page.screenshot(path=f"{OUT}/s2-{label}-5-empty-filter.png", full_page=True)

        # After success: empty token then Open.
        page.get_by_test_id("dashboard-token").fill("")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(600)
        note(f"{label} empty token after success", error_state(page))
        page.screenshot(path=f"{OUT}/s2-{label}-6-empty-after-success.png", full_page=True)

        # After success: team token then Open.
        page.get_by_test_id("dashboard-token").fill("ops-tok")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(600)
        page.get_by_test_id("dashboard-token").fill("team-tok")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(600)
        note(f"{label} team token after success", error_state(page))

        # Refresh shows fresh data.
        page.get_by_test_id("dashboard-token").fill("ops-tok")
        page.get_by_test_id("dashboard-open").click()
        page.wait_for_timeout(600)
        page.get_by_test_id("exposures-ecosystem").select_option("plain")
        page.wait_for_timeout(600)
        before = page.get_by_test_id("summary-day").text_content()
        post("/advisories/A1/exploited" if label == "phone" else "/plans", "feed-tok" if label == "phone" else "ops-tok",
             {"day": 3} if label == "phone" else {"day": 4, "slots": 0}, "ui-" + label)
        page.get_by_test_id("dashboard-refresh").click()
        page.wait_for_timeout(600)
        rows = page.get_by_test_id("exposures").locator(":scope > *")
        note(f"{label} refresh", {"day_before": before, "day_after": page.get_by_test_id("summary-day").text_content(),
                                   "filter": page.get_by_test_id("exposures-ecosystem").input_value(),
                                   "rows": [rows.nth(k).get_attribute("data-testid") for k in range(rows.count())]})
        note(f"{label} console", console)
        note(f"{label} foreign requests", [u for u in requests if not u.startswith(BASE)])
        page.close()
    browser.close()
