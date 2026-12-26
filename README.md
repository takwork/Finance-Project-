# High School Finance

A free, interactive personal finance site for high school students, live at **[highschool-finance.com](https://highschool-finance.com/)**.

> **Learn money skills so you have more choices, less stress, and more freedom.**

Plain HTML, CSS, and JavaScript — no build step, no backend. Designed for phones first, with compact layouts on laptops.

---

## Open the site locally

Run `python3 scripts/preview.py` and open [localhost](http://127.0.0.1:8765/). The local server serves the public pages and assets, excludes the reference package and removes the Google Analytics loader in memory. Stop it with Control+C.

Run `python3 tests/check_pages.py`, `node tests/mortgage.test.cjs`, `node tests/refinance.test.cjs` and `node tests/income.test.cjs` for local route, asset and model checks. These checks use Python 3.9+ and Node 18+ without package installation.

---

## How the site is organized

Browse topics in **Invest, Save, Earn, Protect** order. The 12-lesson course still starts with Earn and follows the sequence below.

| Part | Lessons (in `learn/`) |
|------|------------------------|
| **Earn** | Jobs & Paychecks · Taxes Basics · Side Hustles |
| **Save** | Smart Money · Budgeting · Emergency Fund |
| **Invest** | Investment Types · What Is a Stock? · Compound Interest |
| **Protect** | Credit & Debt · Insurance · Scams & Identity Theft |

Every lesson has the same three sections:

1. **Learn** — the idea and a real-life example
2. **Try it** — a calculator or activity using your own numbers
3. **Check** — the one thing to remember, plus a quick question

On phones the sections stack as cards with a sticky section bar; on laptops they sit side by side.

A lesson counts as done when its quick check is answered correctly or you move on with **Next lesson**. Progress ("3 of 12 lessons") shows in the menu, on the All lessons page, and in the laptop header; it lasts for the browser tab and resets when the tab is closed. A moon/sun button in the header switches dark mode, and the choice is remembered.

Other pages: `lessons.html` (all lessons), `tools.html` (calculators and activities), `quiz.html` (12-question money quiz, one question at a time), `ask-ai.html` (copy-paste AI study prompts), `glossary.html` (searchable), `scenarios.html`, `about.html`, `feedback.html` (survey).

---

## File structure

```
index.html            homepage
lessons.html          all 12 lessons
tools.html, quiz.html, ask-ai.html, glossary.html,
scenarios.html, about.html, feedback.html
learn/*.html          the 12 lessons
assets/site.css       existing course components and layouts
assets/design.css     typography, shared shell, quiz and theme overrides
assets/notebook.*     directories, filters, prompts and scenarios
assets/home.*         homepage disclosures and parent resources
trump-accounts/       parent guide with contribution and deadline examples
custodial-accounts/   parent guide with investment income and gift examples
mortgage-calculator/  Home, Car and Should I refinance? tabs, loan comparisons, schedules and CSV export
assets/site.js        menu, lesson navigation, calculators, quick checks
favicon.svg, og-image.png, robots.txt, sitemap.xml
```

Old links from the previous single-page site (e.g. `/#make-jobs`) are redirected to the new pages by a small script in `index.html`.

---

## Tech

| Dependency | Source | Used for |
|------------|--------|----------|
| DM Sans, DM Mono, Caveat | Local assets with OFL licenses | Typography |
| [Tabler Icons](https://tabler.io/icons) | jsDelivr CDN | Icons |
| Google Analytics | googletagmanager.com | Page views and a few learning events |

No npm, bundler, or charting library. Hosted on Vercel — pushing to `main` deploys.

---

## Content review for the local redesign

Reviewed December 24, 2026. The [IRS 2026 adjustments](https://www.irs.gov/irb/2025-45_IRB) and [Form 709 instructions](https://www.irs.gov/instructions/i709) support the corrected distinction between an annual gift tax exclusion and an account contribution cap. The income example uses the 2026 deduction and unearned income thresholds. See the guide for the assumptions and state-specific sources.

For Trump Accounts, see [Form 4547](https://www.irs.gov/instructions/i4547), [IRS Notice 2025-68](https://www.irs.gov/pub/irs-drop/n-25-68.pdf), the [provider agreement](https://cdn.robinhood.com/assets/robinhood/legal/trump_account_customer_agreement.pdf#page=36) and [donor guidance](https://trumpaccount.com/us/en/support/articles/donor-gifts/). Specific stock awards, deadlines and Apple Pay availability were left out pending confirmation. Recheck time-sensitive details before publication.

Existing course calculations remain unchanged. Review the debt example’s full final installment and 600-month cutoff, the credit estimate table and month-end savings deadlines separately from the redesign.

---

## Survey setup

The Feedback page embeds a Google Form once one exists: paste the form link into `GOOGLE_FORM_URL` in `feedback.html`. Until then the page shows "The survey isn't open yet."

---

## For teachers

Suggested 30–45 minute flow:

1. Open one lesson (e.g. **Invest → Compound Interest**)
2. Read **Learn** together
3. Let students move the sliders in **Try it** and discuss what changes
4. Finish with the **Check** question, then the Money Quiz

Content assumes no prior finance knowledge and avoids shaming students for where they start.

---

## Disclaimer

**Educational only — not financial advice.**

- Calculator numbers are estimates for learning
- No specific stocks, crypto, or products are recommended
- Students should talk with a parent, teacher, or trusted adult before real money decisions

---

## Author

**Taksh N**
