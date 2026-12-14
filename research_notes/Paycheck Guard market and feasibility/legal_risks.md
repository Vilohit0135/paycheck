# Paycheck Guard: Legal and Regulatory Risks (California first, then federal)

Research date: 2026-12-14. This is informational research, not legal advice. Every item marked "counsel review" needs a California-licensed lawyer to look at it before launch.

Source note: sources marked [bg] are primary-source URLs I added from background knowledge. I did not re-fetch them this session, so check them before quoting. All other sources came up in this session's searches. Most were search summaries. Law-firm alerts are secondary sources.

---

## 1. Unauthorized practice of law (UPL): computing violations, estimating amounts owed, drafting notes, pre-filling wage claim forms

### Takeaway
UPL is the biggest structural risk for features (c) and (d). California has no "software is not the practice of law" safe harbor like Texas's. The most relevant California-law precedent, *In re Reynoso* (9th Cir. 2007), held that interactive document software that chose legal options for users was UPL. The Second Circuit's 2025 *Upsolve* decision also weakened First Amendment defenses to UPL statutes. The safer design gives general legal information, does arithmetic on the user's own inputs, shows rules transparently, and fills forms ministerially at the user's direction, with an attorney-supervised tier for anything individualized. Disclaimers help, but they do not cure UPL on their own.

### Cited Findings
- **California statutes.** B&P Code §6125 bars practicing law in California unless the person is an active licensee of the State Bar. §6126 makes UPL a crime, including for anyone who "advertises or holds himself or herself out as practicing or entitled to practice law." — [B&P 6125, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=6125) [bg]; [B&P 6126, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=6126) [bg]
- **California sandbox.** B&P §6034.1 limits any State Bar regulatory sandbox. Such a sandbox must prioritize access to justice for clients of qualified legal services and immigration organizations, and proposals must leave UPL restrictions intact. — [FindLaw, B&P 6034.1](https://codes.findlaw.com/ca/business-and-professions-code/bpc-sect-6034-1/); [public.law, B&P 6034.1](https://california.public.law/codes/business_and_professions_code_section_6034.1)
- **Closing the Justice Gap Working Group.** The Bar revived the sandbox idea in 2020. Consumer Attorneys of California and Public Counsel opposed it, and a December 2021 sandbox-scope subcommittee meeting was cancelled. I found no 2026 sandbox launch or AI-specific UPL rule change. Current State Bar AI work is limited to proposed Rules of Professional Conduct amendments on lawyers' own use of AI, plus a COPRAC advisory on AI hallucinations. — [Law.com/The Recorder 2020](https://law.com/therecorder/2020/05/14/california-bar-jumps-back-into-the-regulatory-sandbox); [State Bar, cancelled subcommittee notice](https://www.calbar.ca.gov/committee/closing-justice-gap-working-group-subcommittee-scope-regulatory-sandbox-cancelled); [State Bar, proposed AI rule amendments](https://www.calbar.ca.gov/es/node/15726)
- **Consumer AI tools are in a gray zone.** An August 2025 NCSC white paper says UPL rules can be read to mean that an AI is "providing advice" to users. It recommends sandboxes for testing AI legal services. — [NCSC AI/UPL White Paper](https://www.ncsc.org/sites/default/files/media/document/AI_UPL_WhitePaper.pdf)
- **Upsolve v. James (2d Cir. Sept. 9, 2025), 155 F.4th 133.** The court vacated the preliminary injunction that had shielded Upsolve's trained non-lawyer debt-advice program. It held that New York's UPL rules regulate speech but are content-neutral, so only intermediate scrutiny applies, relying on its *Brokamp* decision. A cert petition (No. 25-948) was docketed Feb. 10, 2026. The petitioners' supplemental brief of March 11, 2026 argued the preliminary-injunction issues may be moot and asked for GVR/Munsingwear-type relief. Cato, Pacific Legal Foundation, and 32 scholars filed amicus briefs. On remand, Judge Kaplan reportedly ruled that plaintiffs have no First Amendment right to their proposed conduct, and a new Second Circuit appeal (No. 26-847) appears on Justia. I could not confirm how the Supreme Court disposed of the petition. **Status: flag as pending or unverified.** — [Law360](https://www.law360.com/articles/2385874); [2d Cir. opinion 22-1345](https://ww3.ca2.uscourts.gov/decisions/isysquery/2943c69f-c744-476e-8590-0d9f1a00b81d/3/doc/22-1345_opn.pdf); [SCOTUS docket 25-948](https://www.supremecourt.gov/docket/docketfiles/html/public/25-948.html); [Petitioners' supplemental brief](https://www.supremecourt.gov/DocketPDF/25/25-948/400536/20260311110011432_Supplemental%20Brief%20of%20Petitioners_PDF-A.pdf); [Volokh Conspiracy, Mar. 2026, on the district court remand ruling](https://reason.com/volokh/2026/03/08/court-upholds-new-yorks-limits-on-unauthorized-practice-of-law); [Justia docket 26-847](https://dockets.justia.com/docket/circuit-courts/ca2/26-847)
- **DoNotPay, FTC.** The FTC's September 2024 complaint, part of "Operation AI Comply," alleged DoNotPay's "robot lawyer" failed to live up to claims that it could substitute for a human lawyer, and that the company never tested whether its AI performed at a lawyer's level. The final order was approved 5-0 in January 2025 and announced Feb. 11, 2025. It requires $193,000 in monetary relief and notice to 2021–2023 subscribers, and bars claims that the service performs like a real lawyer without sufficient evidence. — [FTC DoNotPay Decision and Order](https://ftc.gov/system/files/ftc_gov/pdf/2323042_donotpay_decision_and_order_0.pdf); [FTC letters to commenters](https://www.ftc.gov/system/files/ftc_gov/pdf/2323042_donotpay_letters_to_commenters.pdf); [Slashdot/FTC coverage](https://tech.slashdot.org/story/25/02/11/1932223/)
- **DoNotPay, private suits.** *Faridian v. DoNotPay* (S.F. Super. Ct., filed March 2023 by Edelson) brought UCL claims centered on UPL and "holding out" as a lawyer. A motion to compel arbitration was pending in late 2023, and ABA Journal and Law.com reported a settlement in June 2024. *MillerKing v. DoNotPay* (S.D. Ill.), a law firm's UPL/Lanham Act suit, was dismissed in November 2023 for lack of standing. In a separate case (*Lee*), a court compelled arbitration under DoNotPay's clause, which had a 30-day opt-out. — [ABA Journal, settlement](https://www.abajournal.com/news/article/robot-lawyer-donotpay-reaches-settlement-in-suit-alleging-it-is-neither-a-robot-nor-a-lawyer); [Law.com, June 2024](https://law.com/2024/06/07/ai-legal-startup-donotpay-reaches-settlement-in-robot-lawyer-class-action); [Faridian complaint](https://s3.documentcloud.org/documents/23701054/faridian-v-donotpay.pdf); [LawNext on MillerKing dismissal](https://www.lawnext.com/2023/11/in-case-of-real-lawyers-against-a-robot-lawyer-federal-court-dismisses-law-firms-suit-against-donotpay-for-unauthorized-law-practice.html); [Frankfurt Kurnit analysis](https://technologylaw.fkks.com/post/102j901/donotpay-cases-underscore-hurdles-for-ai-fueled-legal-help)
- **Texas software safe harbor.** Tex. Gov't Code §81.101(c) excludes from the "practice of law" the design, publishing, distribution, or sale of written materials, forms, or computer software, online included, "if the products clearly and conspicuously state that the products are not a substitute for the advice of an attorney." It was enacted in 1999 (HB 1507) in response to *Unauthorized Practice of Law Committee v. Parsons Technology*. In that case the district court had held that Quicken Family Lawyer's interactive form selection and customized document preparation was UPL, and the Fifth Circuit vacated the injunction after the amendment (179 F.3d 956). — [FindLaw, Tex. Gov't Code 81.101](https://codes.findlaw.com/tx/government-code/gov-t-sect-81-101/); [Justia, 179 F.3d 956](https://law.justia.com/cases/federal/appellate-courts/F3/179/956/546619/); [HB 1507 bill text](https://capitol.texas.gov/tlodocs/76R/billtext/html/HB01507F.htm)
- **In re Reynoso (9th Cir. 2007), 477 F.3d 1117.** Applying California law, the court held that a web-based bankruptcy petition preparer (Frankfort Digital Services' "Ziinet") engaged in UPL. The software went beyond clerical form-filling: it chose exemptions and held itself out as offering expert legal guidance. — [Justia, 477 F.3d 1117](https://law.justia.com/cases/federal/appellate-courts/F3/477/1117/) [bg]
- **Older California precedent on form help.** *People v. Landlords Professional Services* (1989) 215 Cal.App.3d 1599 held that an eviction service could sell forms and do clerical typing at the customer's direction, but giving advice on rights, remedies, or which forms to use crossed into UPL. — [Justia, 215 Cal.App.3d 1599](https://law.justia.com/cases/california/court-of-appeal/3d/215/1599.html) [bg]
- **California Legal Document Assistant (LDA) regime.** B&P §6400 et seq. requires anyone who gives "self-help service" for compensation to people representing themselves, including completing legal documents "in a ministerial manner" selected by the person, to register with the county and post a bond. — [B&P 6400, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=6400) [bg]
- **LegalZoom and the North Carolina model.** *Janson v. LegalZoom* (W.D. Mo. 2011) denied summary judgment to LegalZoom on a UPL theory, and the case settled. In North Carolina, LegalZoom's litigation with the State Bar ended in a 2015 consent judgment. The state then enacted N.C. Gen. Stat. §84-2.2 (2016), which permits interactive legal-document websites that register, disclose limits, and have a lawyer review templates. — [Lawyers Mutual NC](https://www.lawyersmutualnc.com/risk-management-resources/articles/the-road-less-traveled-north-carolina-splits-from-other-jurisdictions-on-fee-splitting-issue) (context); [N.C. Gen. Stat. 84-2.2](https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_84/GS_84-2.2.html) [bg]

### Inferences
- **Lower-risk features.** (a) Hour logging and (b) paystub ingestion are not legal services. Computing "hours logged × posted minimum wage vs. amount paid" is closer to arithmetic and general information. The risk rises when the app (i) decides which law applies to *this* worker (exempt vs. non-exempt, independent contractor vs. employee, wage-order coverage), (ii) tells the user they "have a claim" or "are owed $X," or (iii) chooses claim theories, remedies, or penalties such as waiting-time penalties under Labor Code §203 or §226 penalties. *Reynoso* and *Landlords Professional Services* both put "choosing the legal option for the user" on the UPL side of the line.
- **Mitigations to put in front of counsel.**
  - Frame results as "potential discrepancies" with the rule and formula shown.
  - Let users enter their own classification, with neutral explanations.
  - Avoid "your lawyer" or "legal advice" branding (DoNotPay's "robot lawyer" branding drew both the FTC order and the UPL suits).
  - Make form filling a user-directed transfer of the user's own data into public DLSE forms. The Labor Commissioner's claim process is built for self-filers.
  - Offer an attorney-in-the-loop tier, run as a California law firm or a contracted attorney network, for personalized assessments.
  - Analyze whether LDA registration under §6400 is triggered if the app charges for form preparation. Keeping form fill free or unbundled may reduce the exposure.
- **First Amendment defense.** After *Upsolve*, a First Amendment defense is weaker in the Second Circuit, and California courts have not adopted a robust speech defense for legal-advice software. Do not rely on it.
- **Disclaimers.** Texas makes a conspicuous disclaimer part of the statutory safe harbor. California has no equivalent, so disclaimers there mainly help on deception and "holding out" theories. They do not change what the product actually does.

### Gaps
- I could not confirm the Supreme Court's disposition of *Upsolve* No. 25-948, or the outcome of the remand appeal (No. 26-847). Check the docket.
- I found no California State Bar ethics opinion or California case addressing AI or wage-calculation tools specifically. I also found no 2026 California bill creating a software UPL safe harbor.
- I did not obtain the *Faridian* settlement terms or any ruling on the merits.
- Whether a free app with referral revenue counts as giving "self-help service for compensation" under the LDA statute is unresolved. Counsel review.

---

## 2. Lawyer referral fees: Rules 5.4, 7.2, 7.3; B&P 6155 (certified LRS); running and capping (B&P 6151–6154); pay-per-lead vs. per-case; ABS alternatives

### Takeaway
In California, a for-profit app that routes specific workers to specific plaintiff lawyers and is paid per referral or per retained case is almost certainly operating as a lawyer referral service. That requires State Bar certification under B&P §6155, county by county. Without certification it risks the criminal "runner/capper" statutes, and the resulting fee agreements could be void. California lawyers may pay only (i) the reasonable cost of advertising or (ii) the usual charges of a certified LRS. The legally safer models are a flat-fee or impression-based advertising directory where the user chooses, with no per-case or contingent payment, or obtaining LRS certification. The Avvo Legal Services opinions show how regulators treat "marketing fees" tied to specific matters.

### Cited Findings
- **Rule 7.2.** A California lawyer may not give anything of value for recommending the lawyer's services. The exceptions include paying for advertisements and paying "the usual charges of a legal service plan or a qualified lawyer referral service," meaning one operated under the State Bar's Minimum Standards. — [State Bar Rules, Chapter 7](https://www.calbar.ca.gov/legal-professionals/rules/rules-professional-conduct/current-rules-professional-conduct/chapter-7-information-about-legal-services); [Rule 7.2 Executive Summary](https://www.calbar.ca.gov:443/Portals/0/documents/rules/Rule_7.2-Exec_Summary-Redline.pdf)
- **Rule 5.4.** Fee sharing with non-lawyers is prohibited. An exception lets a lawyer pay a prescribed registration, referral, or other fee to an LRS that complies with the Minimum Standards. — [Rule 5.4 materials](https://calbar.ca.gov/portals/0/documents/rules/rrc2014/final_rules/rrc2-5.4_%5B1-320_1-310_1-600%5D-all.pdf); [Plaintiff Magazine, "Navigating California Rule 5.4," Feb. 2026](https://www.advocatemagazine.com/issues/2026-february/navigating-california-rule-5-4)
- **B&P §6155 and the State Bar LRS Rules.**
  - An entity that refers potential clients to attorneys must register with the State Bar and be certified.
  - Certification is per county: a service must apply separately for each county where it refers clients to attorneys.
  - Fees may scale with gross revenue.
  - Services that make referrals "using purely technological means" must meet rule 3.826(C).
  - Combined charges to the client from the service and the attorney may not exceed what the client would pay without the service.
  - The Bar may suspend or revoke certification.
  - The Bar says whether a business model needs certification depends on its operations, including how client information is collected and passed to attorneys, and the Bar will not give a legal opinion on it.
  — [Justia, B&P 6155 (2020)](https://law.justia.com/codes/california/2020/code-bpc/division-3/chapter-4/article-9/section-6155/); [State Bar LRS Rules](https://calbar.ca.gov/portals/0/documents/certification/LRS-Rules.pdf); [State Bar, LRS certification page](https://www.calbar.ca.gov/es/node/4931); [State Bar Rules Title 3, Ch. 3, Lawyer Referral Services](https://www.calbar.ca.gov/es/node/11541)
- **Running and capping.**
  - B&P §6151 defines a "runner or capper" as anyone acting "for consideration in any manner or in any capacity as an agent for an attorney."
  - §6152(a) makes it unlawful for any person or corporation to act as a runner or capper.
  - §6153 sets the penalty for a first conviction at up to one year in county jail and/or a fine of up to $15,000, with harsher terms for some repeat violations, and gives any person a civil cause of action.
  - §6154 voids any contract for professional services obtained through a runner or capper and lets the fees be recovered under the UCL.
  The current official text should be checked on leginfo. — [public.law, B&P 6152](https://california.public.law/codes/business_and_professions_code_section_6152); [public.law, B&P 6151](https://california.public.law/codes/business_and_professions_code_section_6151); [Justia, B&P 6153 (2025)](https://law.justia.com/codes/california/code-bpc/division-3/chapter-4/article-9/section-6153/); [Justia, B&P 6154 (2025)](https://law.justia.com/codes/california/code-bpc/division-3/chapter-4/article-9/section-6154/)
- **Avvo Legal Services opinions.** In a joint opinion of June 21, 2017, three New Jersey Supreme Court committees held that Avvo's per-matter "marketing fee" was impermissible fee sharing under RPC 5.4(a) and an improper referral fee under RPC 7.2(c) and 7.3(d). The same opinion also barred participation in LegalZoom's and Rocket Lawyer's unregistered legal plans. Earlier opinions reached similar results: Ohio Op. 2016-3, Pennsylvania Formal Op. 2016-200, and South Carolina Op. 16-06. New York Op. 1132 (Aug. 2017) found the fee was an improper payment for a recommendation under Rule 7.2(a). Avvo then shut down Avvo Legal Services. — [ABA Journal, NJ opinion](https://www.abajournal.com/news/article/avvo_violates_nj_ethics_rules_banning_fee_sharing_lawyer_referral_payments); [Law.com NJLJ, June 2017](https://law.com/njlawjournal/2017/06/21/avvo-legalzoom-rocket-lawyer-declared-off-limits); [NYSBA Op. 1132](https://nysba.org/ethics-opinion-1132/); [Hinshaw, Avvo shuts down Legal Services](https://www.hinshawlaw.com/print/v2/content/3841/avvo-shuts-down-its-legal-services-product-in-wake-of-ethics-opinions-warning-attorneys-not-to-participate.pdf); [ABA Journal, Pennsylvania opinion](https://abajournal.com/news/article/ethics_opinion_on_fee_sharing_is_bad_news_for_avvos_legal_referral_service)
- **Arizona ABS.** Arizona eliminated ER 5.4 in 2021 and licenses Alternative Business Structures under ACJA §7-209. That model lets non-lawyer-owned entities share fees, but only within the Arizona-licensed entity. — [Arizona Courts, ABS](https://www.azcourts.gov/cld/Alternative-Business-Structure) [bg]

### Inferences
- **Per-case or per-retainer fees.** Payment from plaintiff firms per referred worker, per signed retainer, or as a share of recovery is the riskiest model. It looks like §6151 consideration "as an agent for an attorney" and an uncertified LRS under §6155, and for the participating lawyers it is a Rule 5.4/7.2 violation. If the app is paid, §6154 voidness could also threaten the law firm's fee. Expect plaintiff firms to refuse such deals or to insist on structures that pass compliance review.
- **Advertising model.** The safer path is a flat subscription or CPM/CPC advertising fee charged to firms regardless of outcome. The user sees several firms, chooses one, and contacts it directly. The app does not "recommend" a lawyer for the user's particular facts. Pay-per-lead pricing sits in between. Whether a per-lead fee is a "reasonable cost of advertising" or a payment for a "recommendation" depends on whether the app screens and matches leads to a specific lawyer. This is unresolved in California. Counsel review.
- **Certified LRS path.** Certification is the cleanest way to charge percentage-of-fee referral fees, which certified LRSs commonly do. It brings Minimum Standards obligations: per-county applications, a client fee cap, attorney malpractice insurance and qualification checks, and rule 3.826(C) for technology-only matching.
- **Class action lead generation.** Sites that sign up class members typically present themselves as advertising, publishing paid "case pages" for law firms. In California, any per-signup payment raises the same §6152 and §6155 issues.
- **Disclosure.** Whatever the model, disclose to users that law firms pay the app. Undisclosed payment could be deceptive under the UCL/FAL and would undercut the "user chose" defense.

### Gaps
- I found no California State Bar formal opinion squarely on pay-per-lead lead generation. I did not retrieve the text of LRS rule 3.826(C).
- I could not verify how specific firms (LegalMatch, class-action aggregators) are structured in California. Their public terms would need review.
- I recall California AB 931 (2025), which reportedly bars California lawyers from sharing fees with out-of-state ABSs for a period and regulates consumer legal funding. I did not verify it this session. Counsel should confirm its status and effect.
- I did not verify the current status of Utah's sandbox.

---

## 3. Privacy: CCPA/CPRA precise geolocation, notice at collection, right to limit, location-privacy bills, FTC location enforcement, paystub/SSN storage, breach law, GLBA

### Takeaway
Precise geolocation and SSN/account data are "sensitive personal information" under the CCPA. The app needs a notice at collection, purpose limitation, and, as of 2026, a documented risk assessment under the CPPA's new regulations. It must also avoid any downstream sale or sharing. Users are the app's consumers, not its employees, so the CCPA's expired employee exemption is beside the point. The proposed California Location Privacy Act (AB 1355) failed in February 2026, but FTC enforcement against Gravy, Mobilewalla, X-Mode, and InMarket shows the regulator's view on location data. Paystubs carrying SSNs or bank data trigger the breach-notice law and the CCPA's statutory-damages private right of action. GLBA probably applies only if the app offers financial products.

### Cited Findings
- **CCPA definitions.** Precise geolocation, meaning data locating a consumer within a 1,850-foot radius, is "sensitive personal information" under Civ. Code §1798.140. So are SSNs and account log-in plus password credentials. — [Civ. Code 1798.140, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.140) [bg]
- **Right to limit.** Civ. Code §1798.121 gives consumers the right to limit use of SPI to what is necessary to provide the requested service. — [Civ. Code 1798.121, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.121) [bg]
- **Risk assessments.** The revised CCPA regulations, effective Jan. 1, 2026, require a risk assessment before processing SPI, including precise geolocation. Assessments conducted in 2026–2027 must be submitted by April 1, 2028. The CPPA or the Attorney General can request full assessments at any time. Sources disagree on how broad the employment carve-out is. Littler cites "requiring employees to download an app that tracks precise geolocation" as an activity needing review. — [Morgan Lewis, July 2026](https://www.morganlewis.com/pubs/2026/07/ccpa-risk-assessment-requirements-and-best-practices); [Taft](https://www.taftlaw.com/news-events/law-bulletins/new-ccpa-risk-assessment-requirements-now-in-effect/); [Littler](https://www.littler.com/news-analysis/asap/time-hr-professionals-and-house-employment-counsel-add-hr-data-privacy-risk); [NatLawReview](https://natlawreview.com/article/understanding-ccpas-new-risk-assessment-requirements-part-1)
- **AB 1355 (California Location Privacy Act).** The bill would have required opt-in consent for location data, CPPA enforcement, and no small-business exemption. It failed on Feb. 2, 2026 under Joint Rule 56. Its author earlier tried to revive the concept by gutting and amending AB 322, which became a two-year bill held in Senate Appropriations as of Aug. 29, 2025. I did not verify AB 322's later status. — [LegiScan AB1355](https://legiscan.com/CA/bill/AB1355/); [CalMatters Digital Democracy](https://calmatters.digitaldemocracy.org/bills/ca_202520260ab1355); [CLA Privacy Law Section on AB 322](https://calawyers.org/privacy-law/ab-322-an-attempt-to-place-guardrails-on-the-collection-of-precise-geolocation-information/); [Fisher Phillips](https://www.fisherphillips.com/en/insights/insights/californias-latest-privacy-push)
- **FTC: Gravy Analytics/Venntel and Mobilewalla.** Both final orders were issued Jan. 14, 2025, by 5-0 votes. They bar selling, disclosing, or using sensitive location data (with narrow exceptions), require a sensitive-location-data program, and require deletion of historic data and products derived from it. The complaints alleged location data revealed visits to health facilities and places of worship. — [FTC press release, Gravy](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-order-prohibiting-gravy-analytics-venntel-selling-sensitive-location-data); [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/ftc-finalizes-orders-against-data-brokers-over-sensitive-location-data); [Federal Register, Mobilewalla](https://www.federalregister.gov/documents/2024/12/06/2024-28745/mobilewalla-inc-analysis-of-proposed-consent-order-to-aid-public-comment)
- **FTC: X-Mode/Outlogic and InMarket (2024).** These were the first FTC orders banning the sale of sensitive location data. InMarket's order also covered using location data for advertising without informed consent. — [FTC, X-Mode](https://www.ftc.gov/news-events/news/press-releases/2024/01/ftc-order-prohibits-data-broker-x-mode-social-outlogic-selling-sensitive-location-data) [bg]; [FTC, InMarket](https://www.ftc.gov/news-events/news/press-releases/2024/01/ftc-order-will-ban-inmarket-selling-precise-consumer-location-data) [bg]
- **Breach law.** Civ. Code §1798.82 requires breach notice for SSNs and financial account numbers, and §1798.81.5 requires reasonable security. CCPA §1798.150 gives a private right of action with statutory damages of $100–$750 per consumer per incident for breaches of such data caused by failure to maintain reasonable security. — [Civ. Code 1798.82](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.82) [bg]; [Civ. Code 1798.150](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.150) [bg]
- **SSNs on California paystubs.** Labor Code §226(a) allows only the last four digits of the SSN, or an employee ID, on California wage statements. Out-of-state stubs, W-2s, and payroll-portal data can still contain full SSNs. — [Lab. Code 226](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=226) [bg]

### Inferences
- **CCPA thresholds.** The CCPA applies to Paycheck Guard as a "business" only if it meets a threshold: revenue above the inflation-adjusted figure (about $26.6M), buying, selling, or sharing PI of 100,000 or more consumers, or deriving 50% or more of revenue from selling or sharing PI. A startup may fall below them at first. The FTC Act §5 and California UCL still apply regardless, so design as if the CCPA applies.
- **Referral data flows.** Passing worker data to law firms for a fee could be a "sale." It is likely exempt as a consumer-directed disclosure (§1798.140(ad)(2)(A)) only if the worker clearly and intentionally tells the app to send their file to a firm they chose. Design the flow that way: per-firm, explicit action, logged.
- **Location data mitigations.**
  - Collect location only during user-designated shifts or near a user-defined workplace geofence.
  - Store raw coordinates encrypted.
  - Never use location for ads or analytics.
  - Never sell or share it, and contractually bar SDK vendors from doing so.
  - Offer deletion on demand.
  - Avoid logging sensitive places, in line with the FTC orders. Washington's My Health My Data Act (RCW 19.373) bans geofencing around health facilities. That should not matter for the core product, but avoid health-facility geofences if the app expands.
- **Opt-in consent.** Treat location as opt-in even though AB 1355 failed. Similar bills keep coming back, and the FTC treats sensitive location data without affirmative express consent as an unfair practice.
- **Paystubs.** Redact or tokenize SSNs and bank numbers on ingestion with OCR, keep only the last four digits, and encrypt documents at rest.
- **GLBA.** The FTC Safeguards Rule probably does not apply unless the app offers financial products, such as earned-wage access, loans, or tax preparation. It would apply if fintech features are added.

### Gaps
- I did not verify the current CCPA monetary threshold in the regulation text, the final wording of the 2026 regulations' employment carve-out, or any CPPA enforcement action involving location data.
- I did not verify the status of *FTC v. Kochava* (D. Idaho) as of December 2026.
- I did not research the terms of payroll-API providers or payroll platforms on credential sharing and scraping, or any payroll-specific privacy rules.

---

## 4. FCRA: does consumer-permissioned payroll data make the app or its vendors consumer reporting agencies?

### Takeaway
FCRA applies only when information is assembled or communicated to third parties for "eligibility" purposes such as credit, employment, insurance, or housing. A worker using their own payroll data to check wage compliance, or choosing to send it to a lawyer, is probably not a consumer report. Payroll-API vendors may themselves be CRAs when they sell income verification to lenders, so contract terms should limit permissible use. If the app ever shares data with lenders, landlords, or employers, FCRA analysis is needed.

### Cited Findings
- FCRA defines a "consumer report" as a communication by a CRA of information bearing on a consumer's characteristics, used or expected to be used for credit, insurance, employment, or other §1681b purposes. — [15 U.S.C. 1681a, Cornell LII](https://www.law.cornell.edu/uscode/text/15/1681a) [bg]

### Inferences
- Lawyers evaluating a worker's case, at the worker's request, is not a listed permissible purpose under §1681b and is not an eligibility decision. So FCRA probably does not apply to the referral flow.
- Risk would come from (i) selling aggregated or individual wage data to lenders or employers, or (ii) adding earned-wage-access or credit features.
- Contract with payroll-data vendors to use data only at the consumer's direction, and avoid "income verification" products.

### Gaps
- I did not verify the status of the CFPB's 2024 proposed FCRA data-broker rule. I believe it was withdrawn in 2025 but have not confirmed it.
- I did not check whether any payroll-API vendor (Argyle, Pinwheel, Truv, and others) registers as a CRA, or whether the CFPB's §1033 open-banking rule reaches payroll data. Its scope is under reconsideration.

---

## 5. Evidentiary value of self-kept hour records: Mt. Clemens, Hernandez v. Mendoza, Labor Code 1174, Donohue, authentication of GPS/app logs

### Takeaway
Employee-kept records are legally valuable. When employer records are missing or inaccurate, both federal (*Mt. Clemens*) and California (*Hernandez*, *Furry*) law let a worker prove hours by "just and reasonable inference," and the burden then shifts to the employer. *Donohue* creates a rebuttable presumption from the employer's own records showing noncompliant meal periods. App logs can be authenticated, and machine-generated GPS data is generally not hearsay. Tamper-evident design (hash chains, server timestamps, raw data kept alongside user edits) makes authentication stronger and weakens fabrication attacks.

### Cited Findings
- **Anderson v. Mt. Clemens Pottery Co., 328 U.S. 680 (1946).** When employer records are inaccurate or inadequate, an employee carries the burden by proving uncompensated work and its amount "as a matter of just and reasonable inference." The burden then shifts to the employer to produce precise evidence or negate the inference. — [Justia, 328 U.S. 680](https://supreme.justia.com/cases/federal/us/328/680/) [bg]
- **Hernandez v. Mendoza (1988) 199 Cal.App.3d 721.** The court reversed a judgment for the employer and held it error to find the employee's evidence insufficient without drawing reasonable inferences. "Where the employer has failed to keep records required by statute, the consequences for such failure should fall on the employer, not the employee" (at 727). It adopted *Mt. Clemens* burden-shifting. — [Justia](https://law.justia.com/cases/california/court-of-appeal/3d/199/721.html); [FindLaw](https://caselaw.findlaw.com/court/ca-court-of-appeal/1769788.html)
- **Furry v. East Bay Publishing (2018) 30 Cal.App.5th 1072.** Relying on *Hernandez*, the court held that imprecise employee testimony can support overtime damages when the employer failed to keep records. — [Furry opinion PDF](https://www.wagehourblog.com/assets/htmldocuments/blog/7/2019/01/Furry-v.-East-Bay-Publishing.pdf)
- **Donohue v. AMN Services (Cal. 2021) S253677.** Time records showing missed, short, or late meal periods raise a rebuttable presumption of violation, including at summary judgment. Employers may rebut it with evidence of bona fide relief from duty or premium payments. Employers may not round time to decide whether a meal period was short or late. — [Cal. Supreme Court opinion](https://courts.ca.gov/opinions/archive/S253677.PDF); [K&L Gates](https://www.klgates.com/thought-leadership/California-Supreme-Court-Strikes-Down-Meal-Break-Rounding-Establishes-Presumption-of-Noncompliance-Through-Records-3-5-2021)
- **Labor Code §1174(d).** Employers must keep accurate time records and payroll records for at least three years. §1174.5 sets civil penalties. — [Lab. Code 1174](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1174) [bg]
- **Authentication and hearsay.**
  - Cal. Evid. Code §§1400–1401 require evidence sufficient to sustain a finding that a writing is what it claims to be.
  - §1552 presumes a printed representation of computer information is accurate, and the presumption shifts the burden once it is challenged.
  - FRE 901(b)(9) allows authentication by describing a process or system that produces an accurate result.
  - FRE 902(13)–(14) allow self-authentication of records generated by an electronic process, with a qualified-person certification.
  — [Evid. Code 1552, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EVID&sectionNum=1552) [bg]; [FRE 901, Cornell LII](https://www.law.cornell.edu/rules/fre/rule_901) [bg]; [FRE 902, Cornell LII](https://www.law.cornell.edu/rules/fre/rule_902) [bg]
- **People v. Goldsmith (2014) 59 Cal.4th 258.** Machine-generated data (red-light camera images) are not hearsay because no human "statement" is involved. Authentication still requires foundation evidence. — [Justia, 59 Cal.4th 258](https://law.justia.com/cases/california/supreme-court/2014/s201443.html) [bg]

### Inferences
- **Two kinds of data.** Raw GPS/geofence timestamps generated by the phone are machine output and likely not hearsay. Worker-added notes ("supervisor told me to keep working through lunch") are the worker's statements. They are usable as the worker's testimony or as past recollection recorded, but are open to attack.
- **Tamper evidence.** Keep immutable raw logs separate from user annotations. Hash-chain entries and timestamp them on a server. Record device and OS metadata and edit history. Provide an export package with a methods declaration supporting FRE 901(b)(9) or Evid. Code §1552.
- **Proof value.** App logs are most useful when they (i) contradict employer records, (ii) fill gaps where employer records are missing (the *Hernandez* scenario), or (iii) support *Donohue*-style meal and rest claims.
- **Weaknesses.** Presence at a location is not the same as working, and employers will argue off-the-clock personal time. Consider letting users mark clock-in, clock-out, and breaks alongside passive location data.
- **Request templates.** The app can help workers request the employer's own records: Labor Code §226(b) for wage statements, §1198.5 for personnel files, and §432 for signed documents. Comparing employer records with app logs is a strong use case.

### Gaps
- I found no reported California wage-and-hour decision specifically admitting or excluding a worker's own phone-app GPS timesheet. Admissibility is inferred from general evidence rules.
- I did not research Labor Commissioner (Berman hearing) evidentiary practice. Hearings there are informal and the strict rules of evidence are relaxed, which helps self-kept records, but that is unverified this session.

---

## 6. Retaliation protections: Labor Code 98.6, 1102.5, SB 497, immigration threats (244, 1019), FLSA 215(a)(3)

### Takeaway
California's protections are strong. SB 497 (effective Jan. 1, 2024) creates a rebuttable presumption of retaliation for adverse action within 90 days of protected activity and raises civil penalties to up to $10,000 per employee per violation. Immigration-related threats are separately unlawful. The app should present these protections plainly, alongside the reality that retaliation still happens, and help users document protected activity with dates, since the 90-day window makes timestamps valuable.

### Cited Findings
- **SB 497.** It amends Labor Code §§98.6, 1102.5, and 1197.5 to create a rebuttable presumption of retaliation when an employer takes adverse action within 90 days of protected activity. The employer must then show a legitimate, non-retaliatory reason. It raised the §98.6 civil penalty from a maximum of $10K total to up to $10K per employee per violation, payable to the employee. Signed Oct. 8, 2023; effective Jan. 1, 2024. — [SB 497 chaptered text, LegiScan](https://legiscan.com/CA/text/SB497/2023); [Crowell](https://www.crowell.com/en/insights/client-alerts/amendments-to-californias-retaliation-law-lighten-the-burden-for-employees); [NatLawReview](https://natlawreview.com/article/navigating-sb-497-californias-90-day-rebuttable-presumption-workplace-retaliation); [Justia, Lab. Code 98.6](https://law.justia.com/codes/california/code-lab/division-1/chapter-4/section-98-6)
- **Immigration-related retaliation.** Labor Code §244(b) treats reporting or threatening to report immigration status as an adverse action. §§1019 and 1019.1 prohibit "unfair immigration-related practices," such as threatening to contact immigration authorities in retaliation for exercising Labor Code rights. — [Lab. Code 244](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=244) [bg]; [Lab. Code 1019](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1019) [bg]
- **Federal.** FLSA §215(a)(3) prohibits discharging or discriminating against an employee for filing a complaint. *Kasten v. Saint-Gobain* (2011) held that oral complaints can qualify. — [29 U.S.C. 215, Cornell LII](https://www.law.cornell.edu/uscode/text/29/215) [bg]
- **Wage disclosure.** Labor Code §232 bars employers from requiring nondisclosure of wages or penalizing employees who disclose or discuss them. — [Lab. Code 232](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=232) [bg]

### Inferences
- **How to present the protections.**
  - Use a plain-language "Your protections" card.
  - Include a timestamped log of protected activity (complaint sent, claim filed) so the user can show the 90-day presumption window.
  - Add a "what to do if you're retaliated against" flow: file a retaliation complaint with the Labor Commissioner (generally within one year under §98.7) and consult counsel.
  - Avoid promising safety. Say the law prohibits retaliation and provides remedies, not that retaliation won't happen.
- **Immigrant workers.** Wage protections apply regardless of immigration status. Collect immigration status nowhere, and disclose that the app does not collect it.
- **Collective action.** When several coworkers use the app together, NLRA §7 protection for concerted activity may also apply.

### Gaps
- I did not verify the exact deadlines under §98.7 or any 2025–2026 amendments, such as reported 2025 "know your rights" notice legislation.

---

## 7. Arbitration agreements and class waivers: Viking River, Adolph, PAGA 2024 reform, and effect on referral value

### Takeaway
Many California workers have signed arbitration agreements with class waivers, which federal law enforces. That cuts the value of class-action referrals. Under *Viking River* and *Adolph*, individual PAGA claims can be sent to arbitration while the worker keeps standing for representative PAGA claims in court. The 2024 PAGA reform tightened standing and capped penalties for employers who take "reasonable steps" or cure. As a result, many workers' cases are worth more as individual claims (Labor Commissioner or individual arbitration) than as class actions. That affects referral economics and should shape how the app frames options.

### Cited Findings
- **Viking River Cruises v. Moriana (U.S. June 15, 2022).** The FAA preempts California's rule barring the division of PAGA actions into individual and non-individual claims, so individual PAGA claims can be compelled to arbitration. — [Opinion, 596 U.S. 639](https://www.supremecourt.gov/opinions/21pdf/20-1573_8n59.pdf) [bg]
- **Adolph v. Uber Technologies (Cal. July 17, 2023).** A plaintiff compelled to arbitrate individual PAGA claims keeps standing to pursue non-individual PAGA claims in court. — [Cal. Supreme Court opinion S274671](https://courts.ca.gov/opinions/archive/S274671.PDF) [bg]
- **PAGA reform (AB 2288 / SB 92), signed July 1, 2024.**
  - It applies to notices and actions filed on or after June 19, 2024.
  - The plaintiff must personally have suffered each alleged violation within one year before the LWDA notice.
  - Penalties are capped at 15% for employers that took "all reasonable steps" to comply before notice, and at 30% for those that take them within 60 days after notice.
  - Employers that cure without having taken reasonable steps pay up to $15 per employee per pay period.
  - Small- and large-employer cure procedures took effect Oct. 1, 2024.
  - Courts may depart from the caps when an award would be unjust, arbitrary and oppressive, or confiscatory.
  - The deal took the PAGA repeal initiative off the November 2024 ballot.
  — [Cooley](https://www.cooley.com/news/insight/2024/2024-07-09-california-enacts-sweeping-changes-to-paga); [Haynes Boone](https://www.haynesboone.com/news/alerts/californias-paga-reform-what-employers-need-to-know.pdf); [Jones Day](https://www.jonesday.com/en/insights/2024/06/california-enacts-first-significant-reforms-to-paga); [DWT](https://www.dwt.com/blogs/employment-labor-and-benefits/2024/06/california-paga-reform-update-for-employers)
- **Class waivers.** *Epic Systems v. Lewis* (2018) held that class and collective waivers in employment arbitration agreements are enforceable under the FAA, notwithstanding the NLRA. — [Justia, 584 U.S. 497](https://supreme.justia.com/cases/federal/us/584/16-285/) [bg]
- **DoNotPay's own arbitration clause.** It waived consumer class actions with a 30-day opt-out, and a court compelled arbitration under it in *Lee*. This bears on Paycheck Guard's own user terms. — [Frankfurt Kurnit](https://technologylaw.fkks.com/post/102j901/donotpay-cases-underscore-hurdles-for-ai-fueled-legal-help)

### Inferences
- **Arbitration-agreement intake.** The app could ask whether the user signed an arbitration agreement or scan the uploaded onboarding docs. It should present this as information, not advice on enforceability, which is unconscionability analysis and therefore legal advice.
- **Referral value.** Plaintiff firms may value (i) PAGA representative claims, which survive arbitration, (ii) mass individual arbitrations, where the employer pays arbitration fees, and (iii) high-value individual claims. Pure class-action lead value is lower. The 2024 caps and cure options lower the expected value of PAGA, especially against compliant employers.
- **Labor Commissioner claims.** Berman claims can sometimes be pushed into arbitration under a valid agreement, which affects the pre-fill flow (*Sonic-Calabasas A v. Moreno*, 2013; *OTO v. Kho*, 2019, which found the agreement unconscionable on its facts). The app should not promise that a DLSE claim avoids arbitration. Counsel review.
- **The app's own terms.** Including an arbitration clause and class waiver in Paycheck Guard's terms is common but invites backlash with a worker-advocacy audience. Weigh brand risk.

### Gaps
- I did not verify post-2024 appellate rulings interpreting the PAGA "reasonable steps" caps or the cure procedures, or any 2025–2026 PAGA amendments.
- I did not fetch the *Sonic* or *OTO* citations this session.

---

## 8. Workers' rights to record or collect evidence at work: Penal Code 632, employer phone policies, tracking one's own phone

### Takeaway
A worker logging their own phone's location is lawful. California's eavesdropping and tracking statutes target recording *others'* confidential communications and tracking *other people*. Penal Code §632 requires all-party consent for recording confidential conversations, so the app should not record audio. Employer no-phone policies can restrict on-duty phone *use*, but passive background location generally needs no interaction. The main risks are employment-policy discipline and installing the app on employer-owned devices.

### Cited Findings
- **Audio recording.** Penal Code §632 prohibits intentionally recording a "confidential communication" without the consent of all parties, with criminal penalties and civil damages under §637.2. — [Pen. Code 632, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=PEN&sectionNum=632) [bg]
- **Tracking devices.** Penal Code §637.7 prohibits using an electronic tracking device to determine *another person's* location or movement. It exempts the registered owner, lessor, or lessee of the vehicle who consents. — [Pen. Code 637.7, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=PEN&sectionNum=637.7) [bg]

### Inferences
- **Self-tracking.** Tracking one's own personal phone falls outside §637.7. Do not support tracking coworkers, company vehicles, or employer-owned phones, which could implicate §637.7, computer-access laws, or employer property rights.
- **Audio.** Disable audio capture and warn users that recording conversations without everyone's consent is illegal in California. Photos of posted notices or the worker's own paystubs are fine. Warn against photographing confidential employer documents, customer data, or trade secrets.
- **Phone policies.** Explain that employers may limit phone use during work time, that background logging generally requires no interaction, and that users should follow lawful workplace policies.

### Gaps
- I found no California case on an employee's passive self-location logging at work being challenged by an employer.

---

## 9. Employer pushback: could employers sue the app (tortious interference, defamation in drafted notes, other)?

### Takeaway
I found no precedent of an employer suing a worker-side wage-calculation app. Main theoretical claims are defamation or trade libel over drafted correction notes or public "violation" labels, intentional interference, and UPL- or UCL-based suits like those against DoNotPay. California's litigation privilege (Civ. Code §47(b)) and anti-SLAPP statute (CCP §425.16) protect good-faith pre-litigation communications and petitioning to the Labor Commissioner. Risk is lowest when the worker sends the notes in the worker's own name, the tone is factual, and the app publishes nothing about employers.

### Cited Findings
- **Litigation privilege.** Civ. Code §47(b) privileges publications in judicial or other official proceedings, which California courts extend to pre-litigation communications made in good faith contemplation of litigation. — [Civ. Code 47, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=47) [bg]
- **Anti-SLAPP.** CCP §425.16 allows early dismissal, with fee-shifting, of claims arising from petitioning activity, including statements made before an official proceeding or in connection with an issue under consideration by one. — [CCP 425.16, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=425.16) [bg]
- **Interference.** Under *Korea Supply Co. v. Lockheed Martin* (2003) 29 Cal.4th 1134 and *Della Penna v. Toyota* (1995) 11 Cal.4th 376, a claim for interference with prospective economic advantage requires an independently wrongful act. — [Justia, Korea Supply](https://law.justia.com/cases/california/supreme-court/4th/29/1134.html) [bg]
- **Competitor standing.** In *MillerKing v. DoNotPay*, a competitor's UPL suit was dismissed for lack of standing, which suggests indirect commercial plaintiffs face standing hurdles. — [LawNext](https://www.lawnext.com/2023/11/in-case-of-real-lawyers-against-a-robot-lawyer-federal-court-dismisses-law-firms-suit-against-donotpay-for-unauthorized-law-practice.html)

### Inferences
- **Drafted notes.** Make notes worker-authored and editable, factual ("my records show X hours; my paystub shows Y"), and free of accusatory legal conclusions ("you stole wages," "you broke the law"). The worker sends them, not the app. This keeps the app from being the "publisher" and fits within §47(b).
- **No public naming.** Do not publish employer "violation scores" or names. That would create defamation exposure and lose the litigation privilege. Aggregate, anonymized statistics are lower risk.
- **Likely employer moves.** More likely responses include (i) policies banning the app on employer devices or networks, (ii) subpoenas for app data in litigation, so the app needs a subpoena-response policy and user notice, and (iii) complaints to the State Bar or district attorneys alleging UPL or capping. The last is a real enforcement vector given §§6126 and 6153.
- **Payroll scraping.** If the app logs into payroll portals with user credentials, payroll platforms, though not usually employers, could assert terms-of-service or computer-access claims. Prefer official APIs or permissioned aggregators.

### Gaps
- I found no reported case of an employer or payroll provider suing a worker-side wage app. This is an evidence gap, not proof of safety.

---

## 10. Consumer protection: "you're owed $X" claims, FTC Act §5, California UCL/FAL, accuracy disclaimers

### Takeaway
Telling users "you're owed $X" is an objective claim that needs substantiation. The FTC's DoNotPay order shows the agency will pursue AI legal-tool capability claims that lack testing. California's UCL (B&P §17200) and False Advertising Law (§17500) allow private suits and public enforcement, and *Faridian* was a UCL case. Estimates should be framed as ranges with assumptions shown, the model should be validated against real outcomes, and marketing should avoid guarantees.

### Cited Findings
- **FTC on DoNotPay.** The FTC charged DoNotPay with claims it could not substantiate because it never tested its AI's output against human lawyers. The order bars claims that the service performs like a lawyer without sufficient evidence. — [FTC DoNotPay order](https://ftc.gov/system/files/ftc_gov/pdf/2323042_donotpay_decision_and_order_0.pdf); [Digital Policy Alert summary](https://digitalpolicyalert.org/event/45668-federal-trade-commission-issued-final-order-requiring-donotpay-to-cease-making-unsubstantiated-claims-about-the-capabilities-of-its-ai-chatbot)
- **UCL theory.** *Faridian* used California's UCL to attack both UPL and misleading "lawyer" claims, and it settled in 2024. — [ABA Journal](https://www.abajournal.com/news/article/robot-lawyer-donotpay-reaches-settlement-in-suit-alleging-it-is-neither-a-robot-nor-a-lawyer)
- **UCL and FAL statutes.** B&P §17200 prohibits unlawful, unfair, or fraudulent business practices, and §17500 prohibits untrue or misleading advertising. — [B&P 17500, leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17500) [bg]
- **Lawyer advertising.** Separate rules apply to ads by participating law firms: Rule 7.1 and B&P §§6157–6159.2, which restrict guarantees and misleading statements in lawyer advertising. — [State Bar Rules, Chapter 7](https://www.calbar.ca.gov/legal-professionals/rules/rules-professional-conduct/current-rules-professional-conduct/chapter-7-information-about-legal-services)

### Inferences
- **Framing results.** Use "Based on the hours you logged and the pay shown, there may be a gap of about $A–$B under [rule]." Show assumptions (minimum wage rate, overtime rules applied, wage order). Avoid "you are owed," "guaranteed," and "lawyer-quality."
- **Marketing.** Do not advertise aggregate "$X recovered" figures unless verified and typical. Do not imply that the app or partner lawyers will win.
- **Substantiation.** Keep a testing file: accuracy benchmarks against attorney-reviewed scenarios and error rates by claim type. That is the evidence the FTC said DoNotPay lacked.
- **Disclaimers.** They should be prominent and placed next to the number, not buried in the terms of service. A disclaimer cannot cure a net misleading impression under FTC deception doctrine.

### Gaps
- I did not research FTC or California AG actions specifically about wage-recovery or "unclaimed money" estimate apps.
