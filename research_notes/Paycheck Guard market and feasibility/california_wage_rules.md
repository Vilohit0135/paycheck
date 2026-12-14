# California Wage-and-Hour Rule Spec for a Paycheck-Checking Engine (V1: Retail and Restaurant Hourly Workers)

Research date: 2026-12-14. Scope: non-exempt hourly employees covered by IWC Wage Order 5 (public housekeeping, which covers restaurants and hotels) and Wage Order 7 (mercantile, which covers retail), plus the federal FLSA baseline and the main California city ordinances.

**How to read the source tags:**
- **[V]** means the fact was checked this session against a fetched page or a dated 2026 search result.
- **[K]** means settled statute or case law, cited to the primary source (Labor Code on leginfo, the IWC Wage Order PDFs on dir.ca.gov, DLSE FAQs, or official reporter citations). It was not re-fetched this session. The statutes and holdings are long-standing, but engineers should confirm exact text against the linked primary source before encoding.
- Case links use Justia's URL pattern. The reporter citation is the authoritative identifier.

**Rule-ID convention used below:** `CA.MW.*` (minimum wage), `CA.OT.*` (overtime), `CA.RR.*` (regular rate), `CA.MEAL.*`, `CA.REST.*`, `CA.ROUND.*`, `CA.RTP.*` (reporting time pay), `CA.SPLIT.*`, `CA.TIP.*`, `CA.STUB.*`, `CA.FINAL.*`, `CA.PAYDAY.*`, `LOCAL.<CITY>.*`.

---

## 1. Minimum wage: state, fast food, health care, and local rates (2026 and 2027)

### Takeaway
- **Statewide rate:** $16.90/hr for all of 2026, rising to $17.40/hr on Jan 1, 2027 (certified July 31, 2026). Fast food stays at $20.00 with no Fast Food Council increase found. Health care has four SB 525 tiers ($19.28 to $25.00 as of July 1, 2026).
- **Local rates override the state rate when higher.** Some cities adjust on Jan 1 and others on July 1. July 1, 2027 local rates were not yet announced as of this research date, and Oakland's 2027 rate was shown as TBA.

### Cited Findings

**Statewide (all employer sizes)**
- 2026 rate: $16.90/hr, up from $16.50 in 2025 — [V] [DIR Minimum Wage page](https://dir.ca.gov/dlse/minimum_wage.htm); [Squire Patton Boggs, Nov 24 2026](https://www.employmentlawworldview.com/californias-minimum-wage-is-going-up-again-on-january-1-what-employers-need-to-know-about-state-and-local-rates/)
- Jan 1, 2027 rate: $17.40/hr — [V] [CalChamber](https://hrcalifornia.calchamber.com/articles/2027-california-minimum-wage-increasing-to-17-40-hour); [CDF Labor Law, Nov 30 2026](https://www.cdflaborlaw.com/blog/new-year-new-minimum-wages-what-california-employers-need-to-know-for-2027)
  - Department of Finance certified it July 31, 2026, based on a 2.99% CPI increase (July 2025 to June 2026).
  - DIR announced it Aug 13, 2026.
  - The Jan 1, 2028 adjustment is due by Aug 1, 2027.
  - Source for the certification details: [V] [Vensure](https://vensure.com/employment-law-updates/california/california-minimum-wage-increases-to-17-40-in-2027/) (search summary).
- Exempt salary floor (2× state minimum wage × 2080): $70,304 in 2026 and $72,384/yr ($6,032/mo) in 2027 — [V] [CDF Labor Law](https://www.cdflaborlaw.com/blog/new-year-new-minimum-wages-what-california-employers-need-to-know-for-2027)
  - Engine use: this is a misclassification sanity check only. Salary alone does not establish an exemption.
- Minimum wage is enforced through Labor Code 1197 and 1194.
  - Liquidated damages equal to the unpaid minimum wages plus interest (LC 1194.2) apply to minimum wage shortfalls, not to overtime.
  - Sources: [K] [LC 1194](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1194); [LC 1194.2](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1194.2)

**Fast food (AB 1228, LC 1474–1475)**
- Rate: $20.00/hr since Apr 1, 2024 — [V] [Squire Patton Boggs](https://www.employmentlawworldview.com/californias-minimum-wage-is-going-up-again-on-january-1-what-employers-need-to-know-about-state-and-local-rates/)
- The Fast Food Council may raise it by the lesser of 3.5% or CPI-W. A $20.70 increase was proposed but never voted on — [V] [Restaurant Business](https://www.restaurantbusinessonline.com/workforce/californias-fast-food-council-debate-another-minimum-wage-hike)
- EPI reported on Mar 23, 2026 that the Council had not raised the wage — [V] [EPI](https://www.epi.org/publication/adjusting-minimum-wages-for-inflation-is-a-necessary-yet-modest-step-toward-protecting-affordability-for-low-wage-workers-the-case-of-californias-fast-food-council/)
- 2027 secondary sources say the fast-food rate stays at $20 with no scheduled increase — [V] (search summary citing [Vensure](https://vensure.com/employment-law-updates/california/california-minimum-wage-increases-to-17-40-in-2027/) and [CalChamber](https://hrcalifornia.calchamber.com/articles/2027-california-minimum-wage-increasing-to-17-40-hour))
- Fast-food manager exempt salary: $83,200 (2× the fast-food minimum wage × 2080) — [V] [Squire Patton Boggs](https://www.employmentlawworldview.com/californias-minimum-wage-is-going-up-again-on-january-1-what-employers-need-to-know-about-state-and-local-rates/)
- Coverage trigger (LC 1474): a "limited-service restaurant" that belongs to a national fast food chain with more than 60 establishments nationwide. Customers order and pay before eating. — [K] [LC 1474](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1474)
  - Carve-outs: certain bakeries, grocery-store restaurants, and (by later amendment) airports, hotels, event centers, theme parks, museums, and similar venues.
  - Verify the current carve-out list against LC 1474–1475 before encoding.

**Health care (SB 525; supplement effective July 1, 2026 through June 30, 2027)** (mostly out of V1 scope, but relevant to pharmacy or clinic staff at retailers)

| Tier | Rate from July 1, 2026 | Next step |
|---|---|---|
| Large systems and dialysis | $25.00 | — |
| Clinics | $22.00 through June 30, 2027 | $25 on July 1, 2027 |
| "All other" covered facilities | $23.00 through June 30, 2028 | — |
| High-governmental-payor and rural hospitals | $19.28 | +3.5% per year until it reaches $25 |

- Sources: [V] [DIR Health Care Supplement 2026](https://www.dir.ca.gov/iwc/MW-2026-Supplement-Health-Care.pdf) (located but not opened); [Duane Morris](https://www.duanemorris.com/alerts/new_developments_california_employers_ai_tracker_wage_increases_what_lies_ahead_0726.html); [WorkAxle](https://www.workaxle.com/blog/california-healthcare-minimum-wage-2026)
- The $19.28 figure comes from a single blog. It is consistent with $18.00 × 1.035² but was not confirmed against the DIR PDF.

**Local general minimum wages**
- Main source: [V] [UC Berkeley Labor Center inventory, modified Dec 2 2026](https://laborcenter.berkeley.edu/inventory-of-us-city-and-county-minimum-wage-ordinances/)
- July 1, 2026 rates and their prior rates: [V] [Davis Wright Tremaine, June 2026](https://www.dwt.com/blogs/employment-labor-and-benefits/2026/06/california-local-minimum-wage-increases-july-2026)
- Jan 1, 2027 rates: [V] [CDF](https://www.cdflaborlaw.com/blog/new-year-new-minimum-wages-what-california-employers-need-to-know-for-2027) and [Squire Patton Boggs](https://www.employmentlawworldview.com/californias-minimum-wage-is-going-up-again-on-january-1-what-employers-need-to-know-about-state-and-local-rates/)

| Jurisdiction | Adjusts on | Jan 1–Jun 30, 2026 | Jul 1–Dec 31, 2026 | Jan 1, 2027 | Jul 1, 2027 |
|---|---|---|---|---|---|
| CA state | Jan 1 | $16.90 | $16.90 | $17.40 | — |
| Los Angeles (City) | Jul 1 | $17.87 | $18.42 | $18.42 | not announced |
| LA County (unincorporated) | Jul 1 | $17.81 | $18.47 | $18.47 | not announced |
| San Francisco | Jul 1 | $19.18 | $19.61 | $19.61 | not announced |
| Berkeley | Jul 1 | $19.18 | $19.61 | $19.61 | not announced |
| Emeryville | Jul 1 | $19.90 | $20.34 | $20.34 | not announced |
| Santa Monica | Jul 1 | $17.81 | $18.47 | $18.47 | not announced |
| Pasadena | Jul 1 | $18.04 | $18.57 | $18.57 | not announced |
| Malibu | Jul 1 | $17.27 | $17.91 | $17.91 | not announced |
| Alameda | Jul 1 | $17.46 | $17.76 | $17.76 | not announced |
| Fremont | Jul 1 | $17.75 | $18.05 | $18.05 | not announced |
| Milpitas | Jul 1 | $18.20 | $18.50 | $18.50 | not announced |
| San Jose | Jan 1 | $18.45 | $18.45 | $19.00 | — |
| Oakland | Jan 1 | $17.34 | $17.34 | **TBA (unconfirmed)** | — |
| West Hollywood (non-hotel) | Jan 1 | $20.25 | $20.25 | $20.94 | — |
| San Diego | Jan 1 | $17.75 | $17.75 | $18.35 | — |
| Mountain View | Jan 1 | $19.70 | $19.70 | $20.25 | — |
| Sunnyvale | Jan 1 | $19.50 | $19.50 | $20.05 | — |
| Palo Alto | Jan 1 | $18.70 | $18.70 | $19.25 | — |

- **Other Jan 1, 2027 rates** — [V] [CDF](https://www.cdflaborlaw.com/blog/new-year-new-minimum-wages-what-california-employers-need-to-know-for-2027):
  - Belmont $19.60
  - Burlingame $18.47
  - Cupertino $19.25
  - Daly City $18.10
  - El Cerrito $19.36
  - Foster City $18.36
  - Half Moon Bay $18.52
  - Hayward $18.39 (26+ employees) / $17.40 (≤25 employees)
  - Los Altos $19.25
  - Menlo Park $18.05
  - Novato $18.25 (100+) / $17.97 (26–99) / $17.40 (1–25)
  - Petaluma $18.93
  - Redwood City $19.30
  - Richmond $19.61, or $18.11 if the employer contributes at least $1.50/hr toward a qualifying health plan
  - San Carlos $18.35
  - San Mateo (city) $19.25
  - San Mateo County (unincorporated) $18.58
  - Santa Clara $19.25
  - Santa Rosa $18.83
  - Sonoma $19.10 (26+) / $17.97 (≤25)
  - South San Francisco $18.75
- **Conflict:** sources disagree on East Palo Alto's 2027 rate ("not yet announced" vs. $18.50). Oakland is listed as TBA by the Labor Center — [V] (search summary across [Executive HR Consulting](https://executivehrconsulting.com/our-blog/california-minimum-wage-increase-january-1-2027-all-cities) and [RegWatch](https://regwatch.us/updates/collections/california-minimum-wage-increases-2027))

**Hotel and hospitality minimum wages (July 1, 2026)** — relevant when a restaurant or retail outlet operates on hotel premises; [V] [DWT](https://www.dwt.com/blogs/employment-labor-and-benefits/2026/06/california-local-minimum-wage-increases-july-2026)
- **Los Angeles City hotel workers** (hotels with 60+ rooms, or 50+ rooms in the Airport Hospitality Enhancement Zone): $25.00/hr, plus a $4.25/hr health benefit payment if health benefits are not provided ($29.25 effective).
  - This is the "Olympic wage" ordinance schedule. The rate was $22.50 on July 1, 2025.
  - From memory, not verified this session: the schedule continues to about $27.50 (July 2027) and $30.00 (July 2028), and LAX airport workers are covered in parallel.
- Santa Monica (hotels and businesses on hotel premises): $25.00
- Long Beach (hotel): $26.50
- Glendale (hotel): $25.00
- San Diego: $19.00 for covered hotels and amusement parks; $21.06 for covered event centers
- West Hollywood (hotel): $20.87 (adjusted July 1)
  - Squire Patton Boggs lists WeHo's 2027 rates as $20.94 (non-hotel) and $20.87 (hotel). The hotel rate sitting below the general rate is unusual. Verify with the city.

### Inferences
- **Engine rule `CA.MW.FLOOR`:**
  - `required_min_rate(date, work_location, industry, employer_size) = max(state_rate(date), fast_food_rate if LC1474-covered, healthcare_tier_rate if SB525-covered, local_rate(city/county, date, employer_size), local_hotel_rate if hotel-covered)`.
  - Compare per pay period: `sum(hours_at_location × required_rate)` vs. wages actually paid for those hours.
  - California does not allow averaging across a workweek (Armenta v. Osmose, 135 Cal.App.4th 314 (2005)) — [K]. Each hour must be paid at least the minimum, unlike FLSA workweek averaging.
- **Pay periods that span an effective date** (Jan 1 or Jul 1) need a date-split rate lookup per day.
- **Local coverage:** most local ordinances cover any employee who works at least 2 hours in a workweek within the city. This is from memory and not re-verified per city. Encode it per ordinance as a configurable threshold.
- **Data model:** rates must be stored as a dated table keyed by jurisdiction, employer-size tier, and industry. Jan 1 and Jul 1 refreshes are required. July 1, 2027 local rates are typically announced in spring 2027.

### Gaps
- Oakland's Jan 1, 2027 rate was not confirmed. The Labor Center shows TBA as of Dec 2, 2026. Oakland also has a separate hotel-worker rate (Measure Z) that was not researched.
- The DIR SB 525 PDF and the LA Office of Wage Standards hotel-wage bulletin were not opened. The Olympic-wage figures for 2027–2028 and the 2027 health-benefit add-on are unverified.
- The full LC 1474 carve-out list as amended was not re-verified.
- No local July 1, 2027 values exist yet.

---

## 2. Overtime, regular rate of pay, bonuses, and alternative workweeks

### Takeaway
- **California has daily overtime in addition to weekly overtime:** 1.5× after 8 hours/day, 2× after 12 hours/day, 1.5× over 40 hours/week, and 7th-consecutive-day rules.
- **Regular rate:** overtime is paid on the regular rate, which includes non-discretionary bonuses and shift differentials.
- **Flat-sum bonuses** must be converted using non-overtime hours only and then multiplied by 1.5× (Alvarado). This is stricter than the federal 0.5× method.

### Cited Findings

**Overtime triggers — LC 510(a); Wage Orders 5 and 7, §3(A)** — [K] [LC 510](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=510); [Wage Order 5](https://www.dir.ca.gov/IWC/IWCArticle5.pdf); [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf); [DLSE Overtime FAQ](https://www.dir.ca.gov/dlse/faq_overtime.htm)
- 1.5× regular rate applies to:
  - hours over 8 in a workday;
  - hours over 40 in a workweek;
  - the first 8 hours on the 7th consecutive day of work in a single workweek.
- 2× regular rate applies to:
  - hours over 12 in a workday;
  - hours over 8 on the 7th consecutive day.
- Workday and workweek are fixed 24-hour and 168-hour periods defined by the employer.

**7th-day rule (Mendoza v. Nordstrom, 3 Cal.5th 1074 (2017))** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2017/s224611.html)
- Applies only if the employee works all 7 days of the employer's defined workweek. Consecutive days across two workweeks do not count.
- Day of rest (LC 551/552) does not apply when total hours are ≤30 in the week or ≤6 in each day.

**No pyramiding** — [K] [DLSE Overtime FAQ](https://www.dir.ca.gov/dlse/faq_overtime.htm)
- Hours already paid as daily overtime are not counted again toward the weekly 40.
- Algorithm: compute daily OT and DT first. Weekly OT = max(0, straight-time hours in the week − 40).

**Regular rate of pay**
- Includes: hourly wage, shift differentials, non-discretionary bonuses (production, attendance, safety, retention), commissions, and piece rates.
- Excludes: gifts, discretionary bonuses, expense reimbursements, overtime premiums already paid, and tips.
- Follows 29 CFR Part 778 except where California is more protective — [K] [29 CFR 778.208–.209](https://www.ecfr.gov/current/title-29/section-778.209); [DLSE Overtime FAQ](https://www.dir.ca.gov/dlse/faq_overtime.htm)
- Multiple hourly rates in one week: use a weighted average of total straight-time compensation ÷ total hours worked (29 CFR 778.115) — [K] [29 CFR 778.115](https://www.ecfr.gov/current/title-29/section-778.115)

**Flat-sum bonuses (Alvarado v. Dave & Buster's, 5 Cal.5th 542 (2018))** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2018/s232607.html)
- A flat-sum bonus (for example, a fixed attendance bonus paid per shift) is added to the regular rate by dividing the bonus by **non-overtime hours actually worked** in the period.
- Overtime hours are then paid at **1.5×** that per-hour bonus component, plus the 1.5× already paid on the base rate. The holding applied retroactively.
  - Formula: `bonus_OT_due = (bonus / non_OT_hours) × 1.5 × OT_hours + (bonus / non_OT_hours) × 2.0 × DT_hours`
- Production-type bonuses that grow with hours worked use the federal method: `bonus / total_hours × 0.5 × OT_hours` (and × 1.0 for DT hours).
- Bonuses earned over multiple weeks are allocated back to the workweeks in which they were earned (29 CFR 778.209).

**Federal baseline (FLSA)** — [K] [29 USC 207](https://www.law.cornell.edu/uscode/text/29/207); [29 USC 206](https://www.law.cornell.edu/uscode/text/29/206)
- Overtime only for hours over 40 in a workweek, at 1.5×. No daily OT and no double time.
- Federal minimum wage: $7.25.
- Workweek averaging for minimum wage is allowed federally but not in California.

**Alternative workweek schedules (AWS) — Wage Orders 5 and 7, §3(B)–(C); LC 511** — [K] [LC 511](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=511); [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf)
- Adoption: secret-ballot vote of at least 2/3 of affected employees in a work unit, with results reported to DLSE.
- Allows up to 10 hours/day within a 40-hour week without daily OT. Typical example: 4 days × 10 hours.
- Under an AWS:
  - hours beyond the regularly scheduled day (up to 12) are paid at 1.5×;
  - hours over 12 are paid at 2×;
  - hours over 8 on non-scheduled days are paid at 1.5×.
- DLSE keeps a public AWS election database.

**Make-up time (LC 513)** — [K] [LC 513](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=513)
- Requested in writing by the employee for a personal obligation.
- Up to 11 hours/day or 40 hours/week within the same workweek, without daily OT.

### Inferences
- **Engine rule `CA.OT.DAILY`:** for each workday, `OT_1_5 = clamp(hours − 8, 0, 4)` and `DT = max(hours − 12, 0)`. The 7th-day override applies when all 7 days are worked: `OT_1_5 = min(hours, 8)` and `DT = max(hours − 8, 0)`.
- **Engine rule `CA.OT.WEEKLY`:** `weekly_OT = max(0, sum(straight_time_hours) − 40)`, assigned to the latest straight-time hours in the week.
- **Engine rule `CA.RR`:** `RR = (sum(hourly_wages_incl_differentials) + nondiscretionary_bonuses_allocated + commissions) / total_hours`.
  - Use the Alvarado path for flat-sum bonuses.
  - Flag any bonus line item whose character (flat vs. production) is unknown, and ask the user to classify it.
- **AWS:** the engine cannot verify AWS validity from a paystub. Treat it as an input flag ("my employer says I'm on a 4/10"). Default to standard daily OT if none is declared.
- **Workday boundaries:** they matter for overnight retail and restaurant shifts. The engine needs the employer-defined workday start, defaulting to midnight. Note this assumption in outputs.

### Gaps
- The precise DLSE Enforcement Manual text on no-pyramiding and on allocating weekly OT among multiple rates was not fetched this session.
- No 2025–2026 appellate changes to Alvarado application were researched.

---

## 3. Meal periods

### Takeaway
- **Requirement:** a 30-minute, duty-free, unpaid meal period must **start** before the end of the 5th hour of work, and a second must start before the end of the 10th hour.
- **Waivers:** the first meal can be waived only if the shift is ≤6 hours. The second can be waived only if the shift is ≤12 hours and the first was not waived.
- **Premium:** a violation owes 1 hour of pay at the regular rate of compensation, which includes bonuses and differentials (Ferra). There is a maximum of one meal premium per workday.
- **Presumption:** time records showing a missed, short, or late meal create a rebuttable presumption of violation (Donohue).

### Cited Findings

**LC 512(a)** — [K] [LC 512](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=512); [DLSE Meal Periods FAQ](https://www.dir.ca.gov/dlse/faq_mealperiods.htm)
- No work period of more than 5 hours without a meal period of at least 30 minutes.
- If total work for the day is no more than 6 hours, the meal can be waived by mutual consent.
- A second 30-minute meal is required for work periods over 10 hours.
- The second meal can be waived only if total hours are no more than 12 and the first meal was not waived.

**Timing (Brinker Restaurant Corp. v. Superior Court, 53 Cal.4th 1004 (2012))** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2012/s166350.html)
- First meal no later than the end of the 5th hour of work. Second meal no later than the end of the 10th hour.
- No "rolling 5-hour" requirement between meals.
- The employer must relieve the employee of all duty, relinquish control, and permit a 30-minute uninterrupted break. It need not police whether the employee actually takes it.

**Wage Orders 5 and 7, §11** — [K] [Wage Order 5](https://www.dir.ca.gov/IWC/IWCArticle5.pdf); [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf)
- **On-duty meal periods** are allowed only when the nature of the work prevents relief and there is a written agreement that the employee can revoke in writing at any time.
- An on-duty meal period counts as hours worked and is paid.
- Where employees must eat on the premises, a suitable place must be designated.
- §11(B) sets the premium of one additional hour at the regular rate of compensation per workday.

**Premium (LC 226.7(c))** — [K] [LC 226.7](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=226.7)
- One additional hour of pay at the employee's regular rate of compensation for each workday a compliant meal period is not provided.
- A separate premium is owed for rest violations on the same day.
- In practice the cap is one meal premium plus one rest premium per day (United Parcel Service v. Superior Court, 196 Cal.App.4th 57 (2011)) — [K]

**Ferra v. Loews Hollywood Hotel, 11 Cal.5th 858 (2021)** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2021/s254262.html)
- "Regular rate of compensation" in LC 226.7 has the same meaning as "regular rate of pay" for overtime. It includes non-discretionary incentive pay.
- Applies retroactively.

**Donohue v. AMN Services, 11 Cal.5th 58 (2021)** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2021/s253677.html)
- Employers cannot round meal-period punches.
- Time records showing missed, short (<30 min), or late meal periods raise a rebuttable presumption of violation at summary judgment.
- The employer may rebut by showing the employee was provided a compliant opportunity and chose otherwise.

**Naranjo v. Spectrum Security Services, 13 Cal.5th 93 (2022)** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2022/s258966.html)
- Meal and rest premiums are "wages."
- Unpaid premiums can trigger LC 203 waiting-time penalties.
- Failure to report premiums on wage statements can trigger LC 226 penalties.

**Statute of limitations for premiums:** 3 years (Murphy v. Kenneth Cole Productions, 40 Cal.4th 1094 (2007): premiums are wages, not penalties) — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2007/s140308.html)

### Inferences
- **Engine rule `CA.MEAL.FIRST`.** Inputs: punches for a workday. Let `H` = total hours worked and `m1` = first unpaid break of at least 1 minute.
  - Violation if `H > 5`, the first meal was not waived, and any of the following holds:
    - (a) no meal occurs;
    - (b) the meal starts after 5:00 of cumulative work time;
    - (c) the meal lasts less than 30:00.
  - Possible waiver only if `H ≤ 6`. Exactly 5:00 of work does not require a meal; the trigger is "more than 5 hours."
- **Engine rule `CA.MEAL.SECOND`:** violation if `H > 10` and the second meal is missing, starts after 10:00 of work, or lasts less than 30:00. A waiver is possible only if `H ≤ 12` and the first meal was not waived.
- **Engine rule `CA.MEAL.PREMIUM_PAID`:**
  - If any meal violation is detected in a day, expect one hour × the regular rate (with bonuses and differentials, per Ferra) on the paystub.
  - Shortfall = expected − paid.
  - Max 1 meal premium per day.
- **Output wording:** because of Donohue, flags should be presented as "presumptive violation; the employer may have a defense (waiver or voluntary choice)," not as a certain violation.
- **Unknown waivers:** waivers and on-duty agreements are user inputs. If unknown, show the flag with a caveat.

### Gaps
- Whether a meal that starts at exactly 5:00 or ends 1 minute short is treated as de minimis. Post-Donohue appellate decisions trend toward strictness, but there is no bright-line case. Encode as strict, with a configurable tolerance.
- Recent 2024–2026 appellate decisions on meal-premium rebuttal evidence (for example, attestations) were not searched.

---

## 4. Rest periods

### Takeaway
- **Entitlement:** 10 paid, duty-free minutes per 4 hours worked "or major fraction thereof." None is required if the workday is under 3.5 hours.
- **Premium:** 1 hour at the regular rate of compensation, max one per day.
- **On-call breaks:** a rest break where the employee remains on call is not compliant (Augustus).
- **Detection limit:** rest breaks usually are not punched, so violations usually can't be detected from time records.

### Cited Findings

**Wage Orders 5 and 7, §12(A)** — [K] [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf); [DLSE Rest Periods FAQ](https://www.dir.ca.gov/dlse/faq_restperiods.htm)
- Rest time is based on total hours worked daily, at a rate of 10 minutes net per 4 hours or major fraction thereof.
- Breaks should fall in the middle of each work period insofar as practicable.
- Not required for employees whose total daily work time is less than 3.5 hours.
- Rest time counts as hours worked, with no deduction from wages.
- §12(B) sets the premium of one hour at the regular rate of compensation.

**Brinker table (53 Cal.4th 1004)** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2012/s166350.html)

| Hours worked in day | Rest breaks owed |
|---|---|
| < 3.5 | 0 |
| 3.5 to 6 | 1 |
| > 6 to 10 | 2 |
| > 10 to 14 | 3 |
| > 14 to 18 | 4 |
| > 18 to 22 | 5 |

- In general, `n = 0 if H < 3.5`; otherwise `n = floor((H + 2) / 4)`, with boundaries at 6, 10, and 14 placed in the lower bucket.
- Encode boundaries exactly: 6.0 hours gives 1 break, 6.01 hours gives 2.

**Augustus v. ABM Security Services, 2 Cal.5th 257 (2016)** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2016/s224853.html)
- The employer must relieve employees of all duties and relinquish control during rest periods.
- Requiring employees to stay on call (carry radios or phones, respond if needed) violates the rest-period requirement.

### Inferences
- **Engine rule `CA.REST.COUNT`:** compute required breaks from daily hours.
  - Default: no violation can be shown from time records. Ask the worker a structured question: "How many uninterrupted 10-minute breaks did you get?"
  - If rest breaks are recorded as punches, a break under 10 minutes is a short break.
- **Engine rule `CA.REST.PREMIUM`:** one premium per day regardless of how many rest breaks were missed. It is separate from and can be added to the meal premium.
- **Paid time check:** rest break time must be paid. If a schedule deducts rest break time, flag it as unpaid hours.

### Gaps
- No 2024–2026 changes found. A targeted search was not run.

---

## 5. Time-clock rounding

### Takeaway
- **Meal periods:** rounding of meal-period punches is prohibited (Donohue 2021).
- **Overall shift rounding:** neutral rounding of start and end punches was historically permitted (See's Candy 2012; AHMC 2018). The Court of Appeal in Camp v. Home Depot (2022) held that an employer who captures exact minutes must pay all of them.
- **Camp status:** the California Supreme Court granted review Feb 1, 2023 (S277120). No decision was found as of December 2026. Treat as unresolved.
- **Federal:** neutral rounding is allowed if it averages out over time.

### Cited Findings
- **See's Candy Shops v. Superior Court, 210 Cal.App.4th 889 (2012):** a rounding policy is lawful if it is fair and neutral on its face and, as applied, does not result over time in failure to compensate employees for all time worked — [K] [Justia](https://law.justia.com/cases/california/court-of-appeal/2012/d061158.html)
- **AHMC Healthcare v. Superior Court, 24 Cal.App.5th 1014 (2018):** followed See's Candy — [K]
- **Donohue v. AMN, 11 Cal.5th 58 (2021):** rounding meal periods is not permitted because the meal-period rules are precise about timing — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2021/s253677.html)
- **Camp v. Home Depot, 84 Cal.App.5th 638 (2022):** reversed summary judgment for Home Depot; held that where the employer can and does capture exact time, it must pay for all of it — [V] [Justia](https://law.justia.com/cases/california/court-of-appeal/2022/h049033.html); [National Law Review](https://natlawreview.com/article/california-supreme-court-to-address-rounding-employee-time)
  - Home Depot's quarter-hour rounding cost the plaintiff more than 7 hours of work time.
- **Review status:** the Supreme Court granted review Feb 1, 2023 — [V] [CalChamber HR Watchdog](https://hrwatchdog.calchamber.com/2023/02/california-supreme-court-agrees-to-hear-timekeeping-rounding-case/)
  - Under review, the Court of Appeal opinion has persuasive value only.
  - A secondary source reports the Supreme Court had not ruled as of December 2026 — [V] [Mishrax summary](https://www.mishrax.com/library/camp-home-depot-exact-minutes-rounding-review/) (low-authority aggregator).
- **Federal rule (29 CFR 785.48(b)):** rounding to the nearest 5, 10, or 15 minutes is acceptable if it averages out so that employees are fully compensated over a period of time — [K] [eCFR 785.48](https://www.ecfr.gov/current/title-29/section-785.48)
- **No de minimis doctrine under California law:** Troester v. Starbucks, 5 Cal.5th 829 (2018) held there is no de minimis doctrine for regularly occurring off-the-clock work — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2018/s234969.html)

### Inferences
- **Engine rule `CA.ROUND.MEAL`:** always evaluate meal compliance on raw (unrounded) punches. If only rounded punches are available, warn that results may be understated.
- **Engine rule `CA.ROUND.SHIFT`:**
  - If both raw and paid hours are available, compute `delta = raw_minutes − paid_minutes` per pay period and cumulatively.
  - A persistent negative delta (employee underpaid) is a flag under both See's Candy (as-applied non-neutrality) and Camp (any loss).
  - Show it as a "likely recoverable" amount, with the caveat that the law is pending at the California Supreme Court.
- **Product implication:** a worker-side app that captures exact clock-in and clock-out times (for example, phone geofence or manual logging) gives the comparison data this rule needs.

### Gaps
- **Camp decision status** could not be confirmed against the official docket (appellatecases.courtinfo.ca.gov, case S277120). A ruling may have issued in late 2026 without appearing in search results. **High priority to verify before launch.**
- Searches found no 2024–2026 legislation banning rounding.

---

## 6. Reporting time pay, split shifts, off-the-clock work, uniforms and tools, expense reimbursement

### Takeaway
- **Reporting time pay:** half the scheduled shift (minimum 2 hours, maximum 4 hours) when an employee reports and gets less than half the shift. Call-in "on-call" schedules can trigger it (Ward v. Tilly's).
- **Split shift:** a premium of 1 hour at the minimum wage, offset by pay above minimum wage.
- **Exit bag checks:** time spent in security and bag checks is compensable (Frlekin).
- **Uniforms:** employers must provide required uniforms.
- **Expenses:** LC 2802 requires reimbursement of necessary expenses, including a reasonable share of a personal phone bill (Cochran).

### Cited Findings

**Reporting time pay (RTP) — Wage Orders 5 and 7, §5** — [K] [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf); [DLSE Reporting Time Pay FAQ](https://www.dir.ca.gov/dlse/faq_reportingtimepay.htm)
- **Main rule:** an employee who is required to report and does report, but is not put to work or is given less than half the usual or scheduled day's work, is paid for half the usual or scheduled day's work.
  - Never less than 2 hours or more than 4 hours, at the regular rate.
- **Second report in a day:** if the employee must report a second time in one workday and gets less than 2 hours of work, they are paid 2 hours.
- **Exceptions:**
  - threats to employees or property, as recommended by civil authorities;
  - failure of public utilities;
  - interruption by an Act of God or causes beyond the employer's control.
- DLSE treats RTP for hours not worked as not counting toward overtime.

**Ward v. Tilly's, Inc., 31 Cal.App.5th 1167 (2019)** — [K] [Justia](https://law.justia.com/cases/california/court-of-appeal/2019/b280151.html)
- Requiring employees to call in about 2 hours before an on-call shift to learn whether to come in counts as "reporting for work."
- RTP is owed if they are told not to come.

**Split shift — Wage Order §4(C); definition in §2** — [K] [Wage Order 5](https://www.dir.ca.gov/IWC/IWCArticle5.pdf); [DLSE Split Shift FAQ](https://www.dir.ca.gov/dlse/faq_splitshift.htm)
- Definition: a work schedule interrupted by non-paid, non-working periods established by the employer, other than bona fide rest or meal periods.
- When the employee works a split shift, one hour's pay at the minimum wage is owed in addition to minimum wage for that day. This does not apply if the employee lives at the place of employment.
- DLSE and Aleman v. AirTouch Cellular, 209 Cal.App.4th 556 (2012) allow an offset: the premium is owed only to the extent total pay for the day is less than `min_wage × (hours_worked + 1)`.
- DLSE treats an unpaid break of more than 1 hour as a potential split shift. Bona fide meal periods of 1 hour or less are not split shifts.

**Off-the-clock and security checks (Frlekin v. Apple Inc., 8 Cal.5th 1038 (2020))** — [K] [Justia](https://law.justia.com/cases/california/supreme-court/2020/s243805.html)
- Time spent on the employer's premises waiting for and undergoing required exit searches of bags, packages, or personal technology is compensable "hours worked" under Wage Order 7, even if the search is a consequence of a voluntary choice to bring a bag.
- Applies retroactively.
- Combined with Troester (no de minimis exception), regularly occurring pre-shift and post-shift work is compensable.

**Uniforms and tools — Wage Orders 5 and 7, §9** — [K] [Wage Order 7](https://www.dir.ca.gov/IWC/IWCArticle7.pdf)
- When the employer requires uniforms, it must provide and maintain them. "Uniform" includes apparel and accessories of distinctive design or color.
- DLSE permits requiring a general color or style (for example, black pants and a white shirt) that is usable outside work, without reimbursement.
- Tools and equipment must be provided by the employer. An exception applies to employees paid at least 2× the minimum wage, who may be required to provide customary hand tools.

**Expense reimbursement (LC 2802)** — [K] [LC 2802](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=2802)
- The employer must indemnify all necessary expenditures incurred in direct consequence of the duties, such as mileage, required phones, and required equipment.
- **Cochran v. Schwan's Home Service, 228 Cal.App.4th 1137 (2014):** when employees must use personal cell phones for work, the employer must reimburse a reasonable percentage of the bill, even on unlimited plans — [K] [Justia](https://law.justia.com/cases/california/court-of-appeal/2014/b247160.html)
- Statute of limitations: 3 years (CCP 338).

### Inferences
- **Engine rule `CA.RTP`:**
  - Inputs: scheduled shift length `S` and actual hours `A`. Trigger: the employee reported and `A < S/2`.
  - `owed_hours = clamp(S/2, 2, 4)`.
  - Shortfall in pay = `max(0, owed_hours − A) × RR`. DLSE pays the difference between hours worked and RTP hours.
  - Needs schedule data from the worker, such as a schedule screenshot.
- **Engine rule `CA.SPLIT`:**
  - Trigger: an unpaid gap of more than 1 hour between work segments in a workday (excluding a bona fide meal of up to 1 hour).
  - `required = MW × (hours + 1)`.
  - If `day_pay < required`, owed = `required − day_pay`.
- **Open question for `CA.SPLIT`:** which minimum wage (state or local) applies is unsettled. Local ordinances generally don't address split shifts. Default to the state minimum wage, with a configurable option to use the local rate.
- **Engine rule `CA.OFFCLOCK`:** questionnaire-driven (bag checks, pre-shift meetings, closing duties after clock-out, uniform changes required on site). The engine estimates minutes × RR. Overtime may be implicated if the shift is near 8 or 40 hours.
- **Engine rule `CA.2802.PHONE`:** a flag only; there is no fixed dollar amount. Prompt: "Are you required to use your personal phone for work apps, texts, or schedules?"

### Gaps
- The DLSE split-shift FAQ and the exact text of §2 split-shift definitions were not re-fetched (the definition letter differs between Wage Orders 5 and 7).
- There is no authoritative rule on whether the local minimum wage replaces the state minimum wage in the split-shift formula.

---

## 7. Tips and tip pooling

### Takeaway
- **No tip credit:** California prohibits tip credits, so tipped employees get the full minimum wage, state or local, before tips.
- **Tip ownership:** tips belong to employees. Employers, owners, managers, and supervisors acting as the employer's agent may not take any share.
- **Tip pools:** mandatory pools among employees in the "chain of service" are lawful.
- **Card tips:** credit-card tips must be paid by the next regular payday without deducting processing fees.

### Cited Findings

**LC 350–351** — [K] [LC 351](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=351)
- No employer or agent shall collect, take, or receive any gratuity, or any part of one, left for an employee.
- No gratuity may be deducted from or credited against wages.
- Credit-card gratuities must be paid in full, with no processing-fee deduction, no later than the next regular payday.

**Tip pooling**
- Employer-mandated tip pools that share with employees who directly contribute to service are lawful: Leighton v. Old Heidelberg, 219 Cal.App.3d 1062 (1990); Jameson v. Five Feet Restaurant, 107 Cal.App.4th 138 (2003) — [K]
- Managers and "agents" who can hire, fire, or direct work are excluded. Shift supervisors who lack those powers can share (Chau v. Starbucks, 174 Cal.App.4th 688 (2009)) — [K]

**Federal**
- The FLSA allows a tip credit (cash wage $2.13). California law overrides it.
- Since 2018, federal law (29 USC 203(m)(2)(B)) also bars employers, managers, and supervisors from keeping tips — [K] [29 USC 203](https://www.law.cornell.edu/uscode/text/29/203)

**Service charges vs. tips**
- Mandatory service charges are not gratuities under LC 351 unless presented as such: O'Grady v. Merchant Exchange Productions, 41 Cal.App.5th 771 (2019) — [K]
- Some local hotel ordinances, such as LA's, require service charges to be passed through to workers. Not verified this session.

### Inferences
- **Engine rule `CA.TIP.NO_CREDIT`:** check `base_wage_rate ≥ required_min_rate` independent of tips. Any paystub showing "tip credit" or a cash wage below the minimum is a violation.
- **Engine rule `CA.TIP.TIMING`:** credit-card tips from period N must appear by the next regular payday. Compare tip reports (from POS or the worker's log) against paid tips.
- **Engine rule `CA.TIP.RR`:** tips are excluded from the regular rate. Service-charge distributions paid by the employer probably are included as wages (inference; verify).
- **Tip-pool participation:** whether a manager took part in a pool can't be seen on a paystub. It needs a questionnaire.

### Gaps
- Not researched: 2024–2026 developments on mandatory restaurant service charges (SB 478 junk-fee law and SB 1524 restaurant carve-out) and on whether tip-pool distribution must be itemized on paystubs.

---

## 8. Paystub requirements (LC 226), final pay (LC 201–203), and pay timing (LC 204)

### Takeaway
- **Paystub contents:** LC 226(a) requires nine items on every wage statement, plus the paid-sick-leave balance (LC 246(i)).
- **Paystub penalties:** greater of actual damages or $50 for the first violating pay period and $100 for each later one, capped at $4,000 per employee. This requires a knowing and intentional violation and injury.
- **Final pay:** late final pay triggers waiting-time penalties of one day's wages per day, up to 30 days.
- **Paydays:** fixed deadlines apply (by the 26th and 10th for semimonthly pay, or within 7 days of period close for weekly or biweekly pay).

### Cited Findings

**LC 226(a) required items** — [K] [LC 226](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=226)
1. Gross wages earned
2. Total hours worked (except for exempt salaried employees)
3. Number of piece-rate units earned and applicable piece rates, if paid by piece rate
4. All deductions (employee-authorized deductions may be aggregated)
5. Net wages earned
6. Inclusive dates of the pay period
7. Employee name and only the last 4 digits of the SSN, or an employee ID number
8. Name and address of the legal entity that is the employer
9. All applicable hourly rates in effect during the pay period, and the corresponding hours worked at each rate

- Additional item: available paid sick leave, on the wage statement or a separate writing on payday (LC 246(i)) — [K] [LC 246](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=246)
- Statewide paid sick leave has been 40 hours / 5 days since 2024 (SB 616) — [K]

**LC 226(e) penalties** — [K] [LC 226](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=226)
- An employee suffering injury from a knowing and intentional failure gets the greater of actual damages or $50 for the initial pay period and $100 per employee for each subsequent pay period, up to $4,000, plus costs and attorney's fees.
- Injury is deemed if the employee cannot "promptly and easily determine" the required information from the statement alone.
- 226(e)(3): a "knowing and intentional" violation does not include an isolated, unintentional payroll error due to clerical or inadvertent mistake.
- Other related penalties:
  - LC 226(f): $750 for failure to permit inspection of records within 21 days of a request.
  - LC 226.3: civil penalties of $250 per employee per violation, $1,000 for subsequent violations.

**LC 201–203 final pay**
- Discharge or layoff: wages due immediately at termination (LC 201).
- Quit with at least 72 hours' notice: wages due at the time of quitting.
- Quit without notice: wages due within 72 hours (LC 202).
- Sources: [K] [LC 201](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=201); [LC 202](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=202)
- **LC 203 waiting-time penalty:** if the employer willfully fails to pay, wages continue as a penalty at the same daily rate from the due date until paid or an action is filed, up to 30 days — [K] [LC 203](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=203); [DLSE Waiting Time Penalty FAQ](https://www.dir.ca.gov/dlse/faq_waitingtimepenalty.htm)
  - Penalty = daily wage rate (regular rate × usual daily hours) × days late (max 30), per Mamika v. Barca, 68 Cal.App.4th 487 (1998).
  - "Willful" excludes a good-faith dispute that wages are owed.
  - Statute of limitations: 3 years (Pineda v. Bank of America, 50 Cal.4th 1389 (2010)).
  - Unpaid meal and rest premiums count toward it (Naranjo).

**LC 204 pay timing** — [K] [LC 204](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=204); [DLSE Paydays FAQ](https://www.dir.ca.gov/dlse/faq_paydays.htm)
- Wages are due at least twice per calendar month on designated regular paydays.
- Wages earned from the 1st through the 15th must be paid by the 26th of that month.
- Wages earned from the 16th through the end of the month must be paid by the 10th of the following month.
- For weekly, biweekly, or semimonthly payrolls not on that schedule: within 7 calendar days after the period ends.
- Overtime earned in a period may be paid no later than the payday for the next regular payroll period (204(b)(2)).
- Late-payment penalty (LC 210): $100 for the initial violation; $200 plus 25% of the amount withheld for subsequent or willful violations — [K] [LC 210](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=210)

### Inferences
- **Engine rule `CA.STUB.FIELDS`:**
  - Parse the paystub (OCR or PDF) and check for the presence of items 1–9 plus the sick leave balance.
  - Check internal arithmetic: gross − deductions = net, and hours × rate = line amounts.
  - Item 9 also fails when a rate change mid-period (for example, a Jan 1 or Jul 1 local increase) is not shown as separate lines.
  - Meal and rest premiums should appear as separate lines.
- **Engine rule `CA.STUB.PENALTY_EST`:** `min(4000, 50 + 100 × (n_violating_periods − 1))`, limited to pay periods within 1 year (CCP 340(a)).
- **Engine rule `CA.FINAL.203`:**
  - Inputs: separation date and type (fired, quit with notice, or quit without notice), final pay date, and any later corrections.
  - `days_late = min(30, final_paid_date − due_date)`.
  - `penalty = daily_rate × days_late`.
  - Also triggered when unpaid wages, overtime, or premiums are later found in the final period.
- **Engine rule `CA.PAYDAY.204`:** compare the pay date to the period end date and pay frequency.

### Gaps
- No 2025–2026 amendments to LC 226 were found in 2027 new-law roundups — [V] [CDF 2027 new laws](https://www.cdflaborlaw.com/blog/new-california-employment-laws-for-2027-what-employers-need-to-know). This is a negative finding; it was not verified against leginfo bill search.

---

## 9. Statutes of limitations

### Takeaway
| Claim | Look-back |
|---|---|
| Labor Code wage claims (unpaid wages, overtime, meal/rest premiums, waiting-time penalties) | 3 years |
| UCL restitution of wages | 4 years |
| Statutory penalties such as LC 226(e) and PAGA | 1 year |
| FLSA | 2 years, or 3 if willful |

### Cited Findings
- **CCP 338(a):** 3 years for a liability created by statute. Covers unpaid wages, overtime, and minimum wage (LC 1194) — [K] [CCP 338](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=338)
  - Meal and rest premiums: also 3 years (Murphy v. Kenneth Cole, 40 Cal.4th 1094 (2007)) — [K]
  - LC 203 penalties: 3 years (Pineda v. Bank of America, 50 Cal.4th 1389 (2010)) — [K]
- **B&P 17208:** 4 years for UCL (B&P 17200) claims. Unpaid wages are recoverable as restitution; penalties are not (Cortez v. Purolator Air Filtration, 23 Cal.4th 163 (2000)) — [K] [B&P 17208](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17208)
- **CCP 340(a):** 1 year for statutory penalties, including LC 226(e) and PAGA civil penalties. PAGA tolling during the LWDA notice period: 65 days — [K] [CCP 340](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=340)
- **FLSA (29 USC 255(a)):** 2 years, or 3 years for willful violations. Liquidated damages equal to the unpaid amount (29 USC 216(b)) — [K] [29 USC 255](https://www.law.cornell.edu/uscode/text/29/255)

### Inferences
- **Engine rule `LOOKBACK`:** each finding is tagged with its claim type.
  - The UI shows "recoverable window" as 3 years for wages and premiums, 4 years for wages via UCL, and 1 year for paystub penalties.
  - Data ingestion should encourage uploading up to 4 years of paystubs and time records.

### Gaps
- Tolling rules (for example, filing with the Labor Commissioner tolls) were not researched in detail.

---

## 10. Fair scheduling ordinances (San Francisco, Los Angeles City and County, Emeryville, Berkeley, San Jose)

### Takeaway
- **Covered jurisdictions:**
  - Predictive-scheduling ordinances cover large retail employers in LA City (since 2023) and unincorporated LA County (since July 1, 2025), and formula retail in San Francisco.
  - Emeryville and Berkeley cover retail and food service.
  - San Jose's ordinance is an "offer hours first" law only.
- **Common features:** about 14 days' advance notice, predictability pay for late changes, and rest-between-shifts premiums in some cities.
- **Verification status:** amounts and thresholds below are from established knowledge and were **not re-verified this session**. No 2026 changes to amounts or thresholds were found.

### Cited Findings

**Los Angeles City Fair Work Week Ordinance (LAMC Art. 5.7; effective Apr 1, 2023)** — [V] for basics: [LA Office of Wage Standards FWW info](https://wagesla.lacity.gov/fair-work-week-information); [FWWO Rules, Mar 2025](https://wagesla.lacity.gov/sites/g/files/wph1941/files/2025-03/FWWO-RulesandRegulations-2025-03-04.pdf)
- Coverage: retail businesses with **300+ employees globally**; covered employees work 2+ hours per week in the city — [V]
- Schedules: at least **14 days** in advance — [V]
- [K, not re-verified]:
  - Good-faith estimate of hours at hire.
  - Predictability pay:
    - 1 hour at the regular rate for each employer-initiated change that adds hours or changes the date or time with no loss of hours;
    - for each hour of reduced time, one-half the regular rate.
  - Right to decline hours not on the posted schedule.
  - At least 10 hours of rest between shifts. Otherwise 1.5× for hours worked inside the 10-hour window.
  - Additional hours must be offered to existing part-time employees (posted 72 hours) before hiring.

**Los Angeles County Fair Workweek Ordinance (unincorporated areas; effective July 1, 2025)** — [V] [LA County DCBA](https://dcba.lacounty.gov/fairworkweek/); [SHRM](https://www.shrm.org/topics-tools/employment-law-compliance/understanding-los-angeles-county-new-fair-workweek-law)
- Coverage: retail employers with **300+ employees globally**; employees working 2+ hours per week in unincorporated areas — [V]
- Substantive terms are modeled on the LA City ordinance (14-day notice, predictability pay, 10-hour rest) — [K, not re-verified]

**San Francisco Formula Retail Employee Rights Ordinances (Police Code Art. 33F–33G; effective 2015)** — [K, not re-verified] (enforced by SF OLSE)
- Coverage: formula retail establishments (including restaurants) with **40+ establishments worldwide** and **20+ employees in SF**.
- Schedules: at least **2 weeks** in advance.
- Predictability pay:
  - change with less than 7 days' but at least 24 hours' notice: **1 hour**;
  - change with less than 24 hours' notice that reduces or cancels the shift: **2 hours** if the shift is 4 hours or less, **4 hours** if it is more than 4 hours.
- On-call shifts not used: **2–4 hours** of pay.
- Additional hours must be offered to qualified part-timers first. Equal treatment for part-time employees. 90-day retention on change of ownership.

**Emeryville Fair Workweek Ordinance (effective 2017)** — [K, not re-verified]
- Coverage: retail employers with **56+ employees globally**; fast food with 56+ globally.
- Schedules: **14 days** in advance.
- Predictability pay:
  - **1 hour** for changes with less than 14 days' notice;
  - for reductions or cancellations with less than 24 hours' notice: **4 hours**, or the scheduled hours if fewer.
- **11 hours** of rest between shifts, or 1.5× for the hours inside that window.
- Additional hours must be offered to existing employees.

**Berkeley Fair Workweek Ordinance (effective 2019)** — [K, not re-verified]
- Coverage: retail, food service, and other listed industries with **10+ employees in Berkeley** that belong to chains with **56+ employees globally**. Exact thresholds by industry vary. Verify.
- Schedules: **14 days** in advance.
- Predictability pay structure like Emeryville's.
- **11 hours** of rest between shifts, at 1.5×.

**San Jose Opportunity to Work Ordinance (effective 2017)** — [K, not re-verified]
- Coverage: employers with **36+ employees**.
- Must offer additional hours to existing qualified part-time employees before hiring new staff or using temps or subcontractors.
- **No predictability pay.**

### Inferences
- **Engine rule `LOCAL.<CITY>.SCHED`:**
  - Inputs: employer chain size (global employees or locations), work location, posted-schedule timestamps vs. shift dates, and change log.
  - Predictability pay owed = per-change amounts × RR.
  - Clopening check: `next_shift_start − prev_shift_end < 10h` (LA) or `< 11h` (Emeryville, Berkeley) → 1.5× premium on overlap hours. The premium is additional to regular pay; confirm whether it is the full 1.5× or a 0.5× add-on.
- **Data dependency:** this module requires schedule history, such as screenshots from scheduling apps, which paystubs don't contain. It is a strong differentiator but higher-effort for V1.
- **Recommendation:** ship LA City and LA County plus San Francisco first (largest workforces), with dollar amounts verified against the 2026 OLSE and OWS bulletins.

### Gaps
- None of the SF, Emeryville, Berkeley, or San Jose ordinance texts or 2026 bulletins were fetched this session. Thresholds and amounts above need primary-source verification.
- Emeryville historically indexed some amounts annually. 2026 adjustments are unknown.
- The LA City rest-between-shifts premium mechanics and the exact predictability-pay formula need confirmation from the FWWO rules PDF.

---

## 11. Recent California legislation (2024–2026) affecting these rules

### Takeaway
- **No new laws changing the core wage-and-hour formulas** (overtime, meal/rest, paystub items, final pay) were found effective 2026 or 2027.
- **Changes to watch:** the 2024 PAGA reform (lower penalties, cure rights), Labor Commissioner enforcement tweaks for 2027, the stay-or-pay amendment, pay-data penalty increases, and annual minimum wage indexing.

### Cited Findings

**2027 laws signed Sept 30, 2026** — [V] [CDF, Oct 16 2026](https://www.cdflaborlaw.com/blog/new-california-employment-laws-for-2027-what-employers-need-to-know)
- **AB 1697** (urgency statute): narrows the AB 692 stay-or-pay ban to contracts entered on or after Jan 1, 2027 and adds exceptions. Penalty: greater of actual damages or $5,000 per worker.
- **SB 1237:** repeat failure to file pay data reports carries up to $1,000 per employee, up from $200.
- **SB 1316:** documents not produced in response to a Labor Commissioner request may be excluded from evidence. Final-award liens are renewable.
- **SB 1444:** e-service requirements for Labor Commissioner claims. Penalties for willful misclassification under LC 226.8 become recoverable as damages by the employee.
- **AB 2646:** $19.75 minimum wage for H-2A agricultural workers.
- **Not wage-and-hour:** SB 947 (AI discipline and termination, effective July 1, 2027) and SB 951 (Cal-WARN notice for AI or automation layoffs) — [V] [Faegre Drinker](https://www.faegredrinker.com/en/insights/publications/2026/10/new-california-laws-for-2027-and-beyond-what-employers-should-know) (search summary)

**PAGA reform (AB 2288 / SB 92, signed July 2024; applies to notices filed on or after June 19, 2024)** — [K, not re-verified]
- Default penalty: $100 per employee per pay period.
- Caps:
  - 15% if the employer took "all reasonable steps" before notice;
  - 30% if it does so within 60 days after notice.
- Reduced penalties for some wage-statement violations.
- Plaintiffs must have personally suffered each alleged violation.
- Penalty split changed to 65% LWDA / 35% employees.
- Cure procedures through the LWDA.
- Estrada v. Royalty Carpet Mills, 15 Cal.5th 582 (2024): courts may not strike PAGA claims for unmanageability.

**2025 laws effective Jan 1, 2026** — [K, not re-verified this session]
- SB 261: enhanced penalties for failing to satisfy final wage judgments within 180 days.
- SB 642: pay-scale disclosure defined as a "good faith" range.
- AB 692: original stay-or-pay ban.
- SB 294: Workplace Know Your Rights notice.

### Inferences
- The PAGA reform lowers penalty exposure and rewards employer self-correction. A worker-facing tool's leverage comes from individual Labor Commissioner claims (wages, premiums, LC 203 and 226 penalties), not from PAGA math.
- SB 1316's evidence-exclusion rule strengthens workers' Labor Commissioner claims when employers don't produce time records. This suggests a feature: a generated LC 226(b)/1198.5 records-request letter.

### Gaps
- PAGA reform details and the 2025 laws (SB 261, SB 642, AB 692, SB 294) were not re-fetched. Verify on leginfo.
- No primary-source bill search (leginfo) was run for 2026 bills amending LC 226, 226.7, 510, 512, or 2802. The negative finding relies on two law-firm roundups.
