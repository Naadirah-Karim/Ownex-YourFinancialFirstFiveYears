## Naadirah Karim — 2427389
## Ownex — ABSA Next Gen Wealth Studio — First Five Years
## Exam

Demo accounts (all passwords: **12345**):
-**Lona** — Software Engineer · First Property Path
-**Ethan** — Corporate Lawyer · Balanced Lifestyle & Investing
-**Yusuf** — Medical Consultant · Aggressive Global Investor

## WHAT CHANGED FROM MVP → EXAM
* Lucide React icon exports in a source file.
* Single source for all Learn Hub guide articles and glossary terms .
* Card tile for the Financial Guides grid.
* Full article renderer with markdown.
* Filterable glossary list with GSAP animation.
* Shared progress bar.
* GSAP Animations - Stagger, Fade, Card pop, drop and slide in.

## Modified Files
* Finances schema replaced with five categorised spend fields.
* Updated to 2026/2027 SARS tax year; all functions fully documented.
* Fully rebuilt reads live data; categorised spend rows; dismissable nudges.
* Finances tab: five category input cards replacing single fixed costs field.
* Interactive milestone toggle (3-state); track + step icons; Year-by-year projection tables; methodology explainers.
* Lucide icons on pillars.
* Thin orchestrator only — content and rendering extracted to data and components.
* Show/hide password toggle.
* Lucide icons replace unicode symbols in dropdown .
* MVP colours preserved; missing CSS variables added; Lucide sizing rules.
* Tablet media queries at 834 px.

## What was fixed from MVP feedback
- Dashboard hardcoded figures → all driven from `user.finances` and `calculateTakeHome()`
- `finance.js` was dead code → now the primary calculation engine on Dashboard and ProfilePage
- Strategy milestones were static → interactive 3-state toggle persisted to localStorage
- Glossary existed but no guide articles → 5 full articles added to `learnContent.js`
- No explainery layer → rationale sections in Tracks; methodology explainers in Simulation Lab
- `--bg-elevated` and `--space-*` undefined → defined in `global.css`
- `ProgressBar` and `formatZAR` duplicated → extracted to `components/` and `utils/`
- No password toggle → `showPassword` state with Lucide Eye/EyeOff icons on LoginPage

## PROJECT STRUCTURE

src/
├── main.jsx                       # Entry — mounts React app with BrowserRouter
├── App.jsx                        # Route definitions; wraps private routes in RequireAuth
├── context/
│   └── AuthContext.jsx            # Global auth state, demo users, finances persistence
├── data/
│   ├── finance.js                 # 2026/2027 SARS calculations 
│   └── learnContent.js            # All guide articles and glossary terms
├── components/
│   ├── Icons.jsx                  # All Lucide React icon exports
│   ├── Navbar.jsx                 # Top nav — links, avatar, dropdown
│   ├── RequireAuth.jsx            # Route guard
│   ├── ProgressBar.jsx            # Shared progress bar
│   ├── GuideCard.jsx              # Guide grid card
│   ├── GuideArticle.jsx           # Full article view + markdown renderer
│   └── GlossaryList.jsx           # Filterable glossary list
├── pages/
│   ├── LandingPage.jsx            # Public home page
│   ├── LoginPage.jsx              # Login + password toggle
│   ├── Dashboard.jsx              # Money Snapshot
│   ├── StrategyTracksPage.jsx     # 5-year tracks with interactive milestones
│   ├── SimulationLabPage.jsx      # Three scenario studios
│   ├── LearnHubPage.jsx           # Learn Hub orchestrator
│   └── ProfilePage.jsx            # Personal info, finances, track, logout
├── utils/
│   └── format.js                  # formatZAR() — shared currency formatter
└── styles/
    ├── global.css                 # Variables, resets, shared classes, tablet queries
    ├── Navbar.css
    ├── LandingPage.css
    ├── LoginPage.css
    ├── Dashboard.css
    ├── StrategyTracksPage.css
    ├── SimulationLabPage.css
    ├── LearnHubPage.css
    └── ProfilePage.css


## AUTHCONTEXT
Manages all user session state globally using React Context. It is the single source of truth for who is logged in and what their financial data is.

## Functions
-**`login(username, password)`** — finds a matching demo user, merges any previously saved finances from localStorage, sets auth state, persists session. Returns `{ success: true }` or `{ success: false, error }`.
-**`logout()`** — clears state and localStorage. Resets authStatus to `"guest"`.
-**`updateUser(updates)`** — merges partial update into user object (used for track switching). Persists to localStorage.
-**`updateFinances(financialUpdates)`** — merges updates into `user.finances`. Persists to both the session key and a per-user finances key so edits survive logout.

## Finances schema

grossMonthly — gross salary before tax
pensionPct — pension/RA % of gross (default 7.5)
medicalBeneficiaries — number of medical aid members including self
housing — monthly rent, bond, rates, levies
mobility — car repayment, fuel, insurance, transport
lifestyle — groceries, eating out, subscriptions, clothing
debtRepayments — student loans, credit cards, personal loans
savingsGoals — TFSA top-up, RA additional, deposit saving, emergency
emergencyFundBalance — current emergency fund balance
emergencyFundTarget — target in months of expenses
depositSaved — property deposit saved to date
depositTarget — target deposit amount
tfsaBalance — TFSA balance for current year

---
## FINANCE.JS

Single source of all South African tax calculations.
**Tax year: 2026/ 2027 (1 March 2026 – 28 February 2027)**
Source: https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/

## `calculateAnnualTax(annualIncome)`
Applies 2027 SARS progressive brackets to taxable income (after pension deductions).

1. If income ≤ R99,000 (tax-free threshold), return 0.
2. Find which bracket the income falls into by searching `TAX_BRACKETS`.
3. Compute: `bracket.base + (income − previous ceiling) × marginal rate`.
4. Subtract primary rebate (R17,820). Floor result at zero.

Does not apply Medical Aid Tax Credit — that is handled in `calculateTakeHome()`.

## `calculateTakeHome(grossMonthly, pensionPct, medicalBeneficiaries)`
Main calculation used by Dashboard and ProfilePage. Called every time an income or deduction value changes.

1. `grossAnnual = grossMonthly × 12`
2. `pensionAnnual = grossAnnual × (pensionPct / 100)`
3. `taxableIncome = grossAnnual − pensionAnnual`
4. Calculate monthly MTC from 2027 SARS rates:
- 1 beneficiary: R376/month
- 2 beneficiaries: R752/month
- Each additional beyond 2: +R254/month
5. `annualTaxBeforeMTC = calculateAnnualTax(taxableIncome)`
6. `annualTax = max(0, annualTaxBeforeMTC − annualMTC)`
7. `monthlyTax = annualTax / 12`
8. `takeHome = grossMonthly − monthlyTax − monthlyPension`

## `debtToIncome(totalMonthlyDebt, grossMonthly)`
Returns `(debt / gross) × 100`. SA banks use 35–40% as the home loan approval ceiling. Used by Dashboard health metrics and ProfilePage debt category card.

## `savingsRate(goalsSavings, takeHome)`
Returns `(savings / takeHome) × 100`. The 20% benchmark is the minimum for long-term wealth building.

## `getMarginalBracket(annualIncome)`
Returns `{ rate, floor, ceiling }` of the user's 2027 tax bracket. Used by the Dashboard SARS Profile card.

## `calcTransferDuty(price)`
Applies SARS transfer duty scale. Properties ≤ R1,210,000 are exempt. Imported by `SimulationLabPage` — was duplicated locally in the MVP.

## `calcMTC(n)` 
Display-only helper that returns monthly MTC for `n` beneficiaries using 2027 rates. Keeps the SARS Profile card reactive to the user's `medicalBeneficiaries` input. Defined locally since it does not feed into any calculation.

---
## REQUIREAUTH

Wraps all private routes in `App.jsx`.

- `authStatus === "unknown"` → shows loading state (prevents flash of login for returning users)
- `authStatus === "guest"` → redirects to `/login` via React Router `<Navigate>`
- `authStatus === "authed"` → renders the protected page via `<Outlet>`

---
## NAVBAR
rendered on every page.

**When not logged in:** logo + Login button only.
**When logged in:** logo, four centred NavLinks (Moneyshot, Strategy Tracks, Simulation Lab, Learn Hub), user avatar on the right.

**Avatar dropdown:** shows user name, role, and active track. Three actions — Profile & Settings, Switch Track, Log Out — each with a Lucide icon. Click-outside handled by a `useEffect` document listener that cleans up on unmount.

**NavLink active state:** React Router's `<NavLink>` adds `class="active"` automatically when the route matches, driving the underline highlight in CSS.

---
## LANDINGPAGE

Public page. Redirects to `/dashboard` if already authenticated.

**Sections:** Hero (name, tagline, CTA buttons), three pillars (Clarity / Dashboard, Guidance / Tracks, Exploration / Simulation Lab), SA Context card (SARS features listed as badges).

---
## LOGINPAGE

**Show/hide password:**`showPassword` state toggles input `type` between `"password"` and `"text"`. Toggle button uses `<IconEye>` / `<IconEyeOff>`. Button has `aria-label` that updates dynamically.

**Demo buttons:** Three pre-fill buttons (Lona, Ethan, Yusuf) set username and password with one click.

**Error handling:** Inline error message below the form if `login()` returns `{ success: false }`. Loading state disables the submit button and shows "Signing in..." text.

---
## DASHBOARD/ MONEY SNAPSHOT

Every figure is computed from `user.finances`.

1. Reads five spend categories, income inputs, and goal balances from `user.finances`.
2. Calls `calculateTakeHome(grossMonthly, pensionPct, medicalBeneficiaries)`.
3. Derives `totalSpend`, `disposable`, `allocatedPct`, `dti`, `sr`, `emergencyMonths`.
4. Computes donut chart segment degrees from spend categories as fractions of take-home.
5. Passes all values to cards, spend rows, health metrics, goal progress, and SARS profile.

## `buildNarrative(f, takeHome)`
Generates one plain-language sentence for the welcome banner by comparing real category percentages to benchmarks. Priority order: lifestyle > 30% → housing > 35% → savings ≥ 20% → savings < 10% → balanced fallback.

## Nudges
Six data-driven conditions: emergency fund coverage, TFSA remaining allowance, DTI above 40%, savings rate below 10% or above 20%, property deposit progress. Each nudge is dismissable — dismissed IDs stored in localStorage under `"ownex_dismissed_nudges"`.

## `calcMTC(n)`
Returns monthly Medical Aid Tax Credit for `n` beneficiaries (2026/2027 rates). Used for the SARS Profile display card — reacts to the user's beneficiary input rather than being hardcoded.

---
## STRATEGYTRACKSPAGE

## Interactive milestones
`nextStatus()` cycles: `pending → in_progress → complete → pending`. State stored in localStorage under `ownex_milestones_<username>` via `saveProgress()`. `loadProgress()` reads on mount. `milestoneProgress()` counts complete milestones and returns a percentage for the progress bar and sidebar.

## Applying a track
`updateUser({ trackId, track })` updates context and localStorage. Navbar dropdown and ProfilePage both read from the same context so they update immediately without a page reload.

---
## SIMULATIONLABPAGE

## Local calculation functions

**`bondRepayment(price, deposit, annualRate, years)`**
Standard mortgage amortisation: `loan × (rate × (1+rate)^payments) / ((1+rate)^payments − 1)` where `rate` is monthly rate and `payments` is total months. Used by Buy vs Rent studio.

**`futureValue(monthly, annualRate, years)`**
Future value of equal monthly contributions: `monthly × ((1+rate)^periods − 1) / rates`. Used by Car vs Invest and Local vs Offshore studios.

**`calcTransferDuty(price)`** — imported from `finance.js`. 2027 SARS scale.

## `ProjectionTable`
Reusable sub-component. Accepts `rows[]` and `columns[]` (with `key`, `label`, `accent`). Columns with `accent: true` render in brand violet. Used by all three studios.

## `Explainer`
Collapsible methodology section. Toggle uses `<IconBook>`, `<IconChevronDown>`, `<IconChevronUp>`. Open state is local. One per studio.

## Studios
| Studio | Inputs | Key outputs |
__________________________________
| Buy vs Rent | Price, deposit, rate, rent, escalation | Monthly bond, transfer duty, upfront, 5yr comparison, equity |
| Car vs Invest | Car price, repayment, running costs, return rate, years | Total cost, depreciation, opportunity cost |
| Local vs Offshore | Monthly amount, split %, returns, years | Blended portfolio, growth vs contributed, blended return |

---
## LEARNHUBPAG
Manages state and filtering only. All rendering delegated.

## State
-`tab` — `"guides"` or `"glossary"`
-`search` — query string applied to both tabs
-`activeGuide` — index into `GUIDES`, or `null` for grid
-`glossaryFilter` — category name or `"All"`

## Content source 
-`GUIDES` — 5 articles: TFSA vs RA, First-Time Buyer, SARS Tax (2027 brackets), Offshore Investing, Compound Interest
-`GLOSSARY` — 18 terms with category labels
-`GLOSSARY_CATEGORIES` — sorted unique list derived from `GLOSSARY`

---
## PROFILEPAGE
Four tabs: Personal, Finances, Track, Security.

**Finances tab:** Five category cards (Housing, Mobility, Lifestyle, Debt, Savings) each showing a live percentage of take-home and the relevant benchmark. A `takehome-preview` panel recomputes instantly from `calculateTakeHome()`. Over-budget warning appears if total spend exceeds take-home. `<NumericField>` helper reduces boilerplate per input. Saving calls `updateFinances()`.

**Track tab:** Radio-style cards for each track. Selecting and clicking "Apply Track" calls `updateUser()`.

**Security tab:** Session status display and a Log Out button that calls `logout()` and navigates to `/`.

## Tablet media queries — 834×1194px
Added in every CSS file. No burger menu added