#!/usr/bin/env python3
"""s2_dash.py - Verifier's own browser check of the stage-2 dashboard (AC-2.27 .. AC-2.34).

Usage (WSL, harness venv with Playwright + Chromium):
  ~/harness-venv/bin/python verify/checks/s2_dash.py --base http://127.0.0.1:18080 [--out verify/out/s2_dash.md]

Sets up a fleet through the API (POST /_test/reset first), then drives GET /dashboard in headless
Chromium. Every request the page makes is recorded; any request to another origin is blocked and
reported (the page must load nothing from any other host). Written from stage-2.md only.
"""
import argparse
import os
import random
import sys
import time
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import Client, Rec  # noqa: E402
from s2_ac import Ctx2, E, ALLW  # noqa: E402
from s2lib import ECOS, gen_version  # noqa: E402

SUMMARY = [("summary-day", "day"), ("summary-open-exposures", "open_exposures"), ("summary-overdue", "overdue"),
           ("summary-exploited-open", "exploited_open"), ("summary-risk", "risk")]
WAIT = 6.0


def build_fleet(c):
    """> 50 exposures overall and in 'heron'; some exploited and some overdue; ids with '.', ':' and '-'."""
    rnd = random.Random(3)
    ids = [f"d{i:02d}" for i in range(30)] + ["a.b", "a:b", "Z-1"]
    deps = [(d, "t1" if i % 2 else "t2", 1 + i % 5, ALLW()) for i, d in enumerate(ids)]
    ctx = Ctx2(c, deps=deps)
    for eco in ECOS:
        vs = []
        while len(vs) < 2:
            v = gen_version(eco, rnd)
            if v not in vs:
                vs.append(v)
        for p in ("libz", "ssl"):
            for v in vs:
                ctx.must(ctx.release(eco, p, v, 0), 201, "rel")
    for did in ids:
        ent = [E(eco, p, ctx.m.releases[(eco, p)][0].text) for eco in ECOS for p in ("libz", "ssl")
               if rnd.random() < 0.8 or eco == "heron"]
        ctx.must(ctx.scan(did, 1, ent), 200, "scan")
    n = 0
    for eco in ECOS:
        for p in ("libz", "ssl"):
            n += 1
            ctx.must(ctx.advisory(f"A{n}.x", eco, p, [{"introduced": None, "fixed": None}],
                                  [95, 75, 45, 10][n % 4], 1, 2), 201, "adv")
    ctx.must(ctx.exploited("A2.x", 3), 200, "exploit")
    ctx.must(ctx.release("plain", "tick", "1.0.0", 20), 201, "advance day")   # sev 95 exposures overdue
    return ctx, ids


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18080")
    ap.add_argument("--out")
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--stage4-compat", action="store_true",
                    help="stage-4 service: ignore null amended_day/withdrawn_day/accepted_until; late scans")
    a = ap.parse_args()
    if a.stage4_compat:
        import s1lib as _s1c
        _s1c.STRIP_S4 = True
        _s1c.STAGE4 = True
    from playwright.sync_api import sync_playwright
    c = Client(a.base)
    if c.health_wait(60) is None:
        print("not healthy")
        return 2
    rec = Rec()
    origin = "{0.scheme}://{0.netloc}".format(urllib.parse.urlparse(a.base))
    # AC-2.27 over plain HTTP
    r = c.call("GET", "/dashboard")
    rec.ok("AC-2.27", "GET /dashboard without token -> 200 HTML", r.status == 200 and "<" in r.text, "200 html",
           r.short()[:120])
    r2 = c.call("GET", "/dashboard", auth="Bearer nonsense")
    rec.ok("AC-2.27", "GET /dashboard with an unknown token still 200 (needs no token)", r2.status == 200, 200,
           r2.short()[:80])
    ctx, ids = build_fleet(c)
    tok = ctx.tok
    foreign, requests = [], []

    with sync_playwright() as pw:
        br = pw.chromium.launch(headless=not a.headed)
        page = br.new_page()

        def route(rt):
            u = rt.request.url
            requests.append(u)
            if u.startswith("data:") or u.startswith("blob:") or u.startswith(origin + "/") or u == origin:
                rt.continue_()
            else:
                foreign.append(u)
                rt.abort()
        page.route("**/*", route)
        page.goto(a.base + "/dashboard", wait_until="load")
        page.wait_for_timeout(800)

        def tid(t):
            return page.locator(f'[data-testid="{t}"]')

        def visible_fleet():
            return page.eval_on_selector_all(
                '[data-testid^="summary-"], [data-testid^="exposure-"]',
                "els => els.filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);"
                " return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'"
                " && e.checkVisibility(); }).map(e => e.getAttribute('data-testid'))")

        def error_visible():
            loc = tid("dashboard-error")
            return loc.count() > 0 and loc.first.is_visible()

        # AC-2.28 controls exist
        for t, tag in [("dashboard-token", "INPUT"), ("dashboard-open", None), ("dashboard-refresh", None),
                       ("exposures-ecosystem", "SELECT")]:
            n = tid(t).count()
            got_tag = tid(t).first.evaluate("e => e.tagName") if n else None
            rec.ok("AC-2.28" if t != "exposures-ecosystem" else "AC-2.31", f"{t} present" + (f" as {tag}" if tag else ""),
                   n == 1 and (tag is None or got_tag == tag), f"1 {tag or ''}", f"{n} {got_tag}")
        if tid("dashboard-token").count():
            typ = tid("dashboard-token").first.evaluate("e => (e.getAttribute('type') || 'text').toLowerCase()")
            rec.ok("AC-2.28", "dashboard-token is a text input", typ in ("text", "search", "password"), "text", typ)
        btn = [tid(t).first.evaluate("e => e.tagName + ':' + (e.getAttribute('type') || '')")
               for t in ("dashboard-open", "dashboard-refresh") if tid(t).count()]
        rec.ok("AC-2.28", "open and refresh are buttons", all(b.startswith("BUTTON") or b.startswith("INPUT:button") or
                                                            b.startswith("INPUT:submit") for b in btn), "button", btn)
        # AC-2.33 nothing before open
        vf = visible_fleet()
        rec.ok("AC-2.33", "before open: no summary-* or exposure-* visible", not vf, "none", vf[:5])
        rec.ok("AC-2.29", "before open: dashboard-error absent or hidden", not error_visible(), "hidden", error_visible())
        if tid("exposures-ecosystem").count():
            opts = tid("exposures-ecosystem").first.evaluate("e => Array.from(e.options).map(o => o.value)")
            rec.ok("AC-2.31", "select has exactly five options: '', plain, wren, heron, crane",
                   sorted(opts) == sorted(["", "plain", "wren", "heron", "crane"]) and len(opts) == 5,
                   ["", "plain", "wren", "heron", "crane"], opts)

        def poll(fn, timeout=WAIT):
            t0 = time.time()
            last = None
            while time.time() - t0 < timeout:
                ok, last = fn()
                if ok:
                    return True, last, time.time() - t0
                page.wait_for_timeout(150)
            return False, last, time.time() - t0

        def open_with(token):
            tid("dashboard-token").first.fill(token)
            tid("dashboard-open").first.click()

        def expected_rows(eco):
            qq = {"limit": "50"}
            if eco:
                qq["ecosystem"] = eco
            rr = ctx.get("/exposures?" + urllib.parse.urlencode(qq))
            return rr.body["exposures"] if rr.status == 200 else None

        def fleet_matches(eco):
            want = expected_rows(eco)
            s = ctx.get("/summary").body
            try:
                kids = tid("exposures").first.evaluate(
                    "e => Array.from(e.children).map(c => c.getAttribute('data-testid'))")
            except Exception as ex:
                return False, f"no exposures container: {ex}"
            wt = [f"exposure-{x['deployment_id']}/{x['advisory_id']}" for x in want]
            if kids != wt:
                return False, f"rows {len(kids)} {kids[:3]} want {len(wt)} {wt[:3]}"
            probs = []
            for t, f in SUMMARY:
                loc = tid(t)
                txt = loc.first.inner_text().strip() if loc.count() else None
                if txt != str(s[f]) or not loc.first.is_visible():
                    probs.append(f"{t}={txt!r} want {s[f]}")
            for x in want[:50]:
                base = f"exposure-{x['deployment_id']}/{x['advisory_id']}"
                st = "exploited" if x["exploited"] else ("overdue" if x["overdue"] else "open")
                for suf, w in (("-package", f"{x['ecosystem']} {x['package']}"), ("-version", x["version"]),
                               ("-due", str(x["fix_by"])), ("-state", st)):
                    loc = tid(base + suf)
                    txt = loc.first.inner_text().strip() if loc.count() else None
                    if txt != w:
                        probs.append(f"{base}{suf}={txt!r} want {w!r}")
                if len(probs) > 6:
                    break
            return (not probs), "; ".join(probs[:6])

        # AC-2.29 wrong tokens
        for label, t in [("empty", ""), ("unknown", "nope-" + ctx.sfx), ("team t1", tok["t1"]), ("feed", tok["feed"]),
                         ("scanner", tok["scanner"])]:
            open_with(t)
            ok, last, dt = poll(lambda: ((error_visible() and tid("dashboard-error").first.inner_text().strip() != ""
                                          and not visible_fleet()), (error_visible(), visible_fleet()[:3])))
            rec.ok("AC-2.29", f"{label} token: dashboard-error visible with a message, no fleet shown", ok,
                   "error, no fleet", last)
        # AC-2.30 / AC-2.32 ops
        open_with(tok["ops"])
        ok, last, dt = poll(lambda: fleet_matches(""))
        rec.ok("AC-2.30", "ops open: five summary fields as plain integers == GET /summary", ok, "equal", last)
        rec.ok("AC-2.32", f"ops open: rows == first 50 of GET /exposures, in order, with fields ({dt:.1f}s)", ok,
               "equal", last)
        rec.ok("AC-2.29", "ops open: dashboard-error absent or hidden", not error_visible(), "hidden", error_visible())
        total = len(ctx.m.exposures())
        rec.ok("AC-2.32", f"fixture has more than 50 exposures ({total}) so the 50 cap is exercised", total > 50,
               "> 50", total)
        # AC-2.31 filter
        for eco in ["heron", "plain", "wren", "crane", ""]:
            tid("exposures-ecosystem").first.select_option(value=eco)
            ok, last, dt = poll(lambda: fleet_matches(eco))
            rec.ok("AC-2.31", f"choose {eco or 'every ecosystem'!s}: rows == GET /exposures?ecosystem={eco} "
                   f"(first 50)", ok, "equal", last)
        # AC-2.34 refresh shows fresh data, keeps token and filter
        tid("exposures-ecosystem").first.select_option(value="heron")
        poll(lambda: fleet_matches("heron"))
        H = ctx.m.H
        ctx.must(ctx.scan(ids[0], H, [E("plain", "libz", ctx.m.releases[("plain", "libz")][0].text)]), 200, "scan")
        ctx.must(ctx.advisory("NEW", "heron", "ssl", [{"introduced": None, "fixed": None}], 99, 1, H), 201, "adv")
        ctx.must(ctx.exploited("A1.x", H), 200, "exploit")
        tid("dashboard-refresh").first.click()
        ok, last, dt = poll(lambda: fleet_matches("heron"))
        rec.ok("AC-2.34", "refresh after changes: heron rows and summary == service now", ok, "equal", last)
        tv = tid("dashboard-token").first.input_value()
        sv = tid("exposures-ecosystem").first.input_value()
        rec.ok("AC-2.28", "refresh keeps the token and the ecosystem filter", tv == tok["ops"] and sv == "heron",
               ("ops token", "heron"), (tv == tok["ops"], sv))
        ctx.must(ctx.scan(ids[1], H, []), 200, "scan")
        tid("exposures-ecosystem").first.select_option(value="crane")
        ok, last, dt = poll(lambda: fleet_matches("crane"))
        rec.ok("AC-2.34", "filter change after a change: crane rows == service now", ok, "equal", last)
        # AC-2.29 after an earlier success
        open_with(tok["t2"])
        ok, last, dt = poll(lambda: ((error_visible() and not visible_fleet()), (error_visible(), visible_fleet()[:3])))
        rec.ok("AC-2.29", "team token after a successful open: error visible, no fleet left visible", ok,
               "error, no fleet", last)
        open_with("")
        ok, last, dt = poll(lambda: ((error_visible() and not visible_fleet()), (error_visible(), visible_fleet()[:3])))
        rec.ok("AC-2.29", "empty token after a successful open: error, no fleet", ok, "error, no fleet", last)
        open_with(tok["ops"])
        ok, last, dt = poll(lambda: fleet_matches(tid("exposures-ecosystem").first.input_value()))
        rec.ok("AC-2.29", "ops again: fleet shown, error hidden", ok and not error_visible(), "fleet", last)
        # a fresh page: nothing visible before open even after earlier sessions
        page2 = br.new_page()
        page2.route("**/*", route)
        page2.goto(a.base + "/dashboard", wait_until="load")
        page2.wait_for_timeout(800)
        vf = page2.eval_on_selector_all('[data-testid^="summary-"], [data-testid^="exposure-"]',
                                        "els => els.filter(e => e.checkVisibility()).map(e => e.getAttribute('data-testid'))")
        rec.ok("AC-2.33", "fresh page after earlier opens: nothing visible before open", not vf, "none", vf[:5])
        br.close()
    rec.ok("AC-2.27", f"the page requested only its own origin ({len(requests)} requests)", not foreign, "none foreign",
           foreign[:5])
    cnt = rec.counts()
    v = rec.verdicts()
    for ac in sorted(v):
        print(f"{ac:9} {v[ac]}")
    print(f"rows {cnt}")
    if a.out:
        os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
        with open(a.out, "w", newline="\n") as f:
            f.write(f"# s2_dash.py results\n\nbase {a.base}  rows {cnt}\n\n## Verdict per AC\n\n| AC | Result |\n|---|---|\n")
            for ac in sorted(v):
                f.write(f"| {ac} | {v[ac]} |\n")
            f.write("\n## All checks\n\n" + rec.markdown() + "\n")
            f.write("\n## Requests the page made\n\n" + "\n".join(f"- {u}" for u in requests[:60]) + "\n")
    return 1 if cnt["FAIL"] else 0


if __name__ == "__main__":
    sys.exit(main())
