# Paycheck Guard: Data Sources and Technical Feasibility

Research date: 2026-12-14. Scope: US workers, V1 in California, web stack on the latest Next.js, plus automatic hour logging on phones, paystub ingestion, and reading schedule screenshots. Vendor coverage figures below are the vendors' own claims and have not been independently verified. Many are dated 2021–2023 and are flagged where that matters.

---

## 1. Consumer-permissioned payroll APIs (Argyle, Pinwheel, Truv, Atomic, Plaid, Finch): coverage, fields, pricing, fit, FCRA

### Takeaway
Argyle, Truv, Pinwheel and Plaid can all return paystub data, sometimes including hours and rates, and Argyle and Pinwheel also expose a "shifts" object. None of the consumer-permissioned vendors (Argyle, Pinwheel, Truv, Atomic, Plaid) publishes pricing. Their pricing and products are built around lenders, verifiers and neobanks (per-verification or one-time fees), so a consumer app will need a sales conversation and may not get workable unit economics for continuous monitoring. Finch is the exception on pricing: it publishes $65 per connection per month, but it is employer-permissioned, so it doesn't fit a worker-side app.

### Cited Findings

**Argyle**
- Argyle claims about 90% coverage of the US workforce, including W-2 employees, self-employed people, federal workers and gig workers. This is company-reported. — [Argyle blog: The Work Number vs Argyle](https://www.argyle.com/blog/compare-the-work-number-argyle); [YesPress profile](https://yespress.io/argyle) calls the figures "approximate, company-reported"
- The shifts endpoint launched in May 2023 and returns shift start and end, breaks, and total hours worked, with webhooks for shifts. — [Argyle changelog 2023-05-09](https://changelog.argyle.com/2023-05-09/); [Argyle docs: list all shifts](https://docs.argyle.com/api-reference/shifts/list-all-shifts)
- In a shift object, `hours` is a string giving duration after breaks, to up to 4 decimals. An `all_datetimes` object holds start, end and break times, and there are `timezone` and `location` fields. — [Argyle docs: retrieve a shift](https://docs.argyle.com/api-reference/shifts/retrieve-a-shift); [apis.io mirror of Argyle Shifts API](https://apis.io/apis/argyle/argyle-shifts-api/)
- `GET /v2/paystubs` is paginated (default 10, max 200) and can be filtered by employment. Earnings lines carry `hours`, `hours_ytd`, `rate_implied` and `rate_implied_ytd`, but these were **null in the sample response**, so they depend on the employer. — [Argyle docs: list all paystubs](https://docs.argyle.com/api-reference/paystubs/list-all-paystubs)
- Argyle does not calculate YTD values. YTD is returned as printed on the paystub (legacy payouts docs). — [Argyle legacy payouts docs](https://docs.argyle.com/legacy/api-reference/payouts)
- Pricing is not public. Listings describe variable per-verification pricing customized by volume, and G2 says the vendor hasn't provided pricing. — [G2 Argyle pricing](https://www.g2.com/products/argyle/pricing); [API Evangelist Argyle profile](https://providers.apievangelist.com/providers/argyle-financial/)
- On FCRA, Argyle's 2023 comment to the CDIA/CFPB argued that consumer-permissioned data services are not consumer reporting agencies (CRAs), because they don't "assemble or evaluate" data when they move it at the consumer's direction. — [Argyle Systems comment (CDIA)](https://www.cdiaonline.org/wp-content/uploads/2023/11/Argyle-Systems-Inc.pdf)

**Pinwheel**
- Pinwheel claims coverage of more than 80% of US workers. A Visa partner listing says its data includes identity, employment, income, paystubs and shifts. — [Visa partner directory: Pinwheel](https://partner.visa.com/site/partner-directory/pinwheel.html); [Pinwheel vs Atomic vs Argyle (Pinwheel blog)](https://www.pinwheelapi.com/blog-post/pinwheel-vs-atomic-vs-argyle)
- Pinwheel announced "Time and attendance coverage" in a product release (exact year not confirmed). This suggests shift and timesheet data from T&A systems. — [Pinwheel blog: March product release, time and attendance coverage](https://pinwheelapi.com/blog-post/time-and-attendance)
- Pinwheel says "86% of all users we observed report paystubs data based on hourly earnings". This describes its user base, not coverage. — [Pinwheel data talks](https://pinwheelapi.com/blog-post/data-talks-fortune-1000)
- A 2025 Paychex partnership expanded Pinwheel's PreMatch deposit-switching coverage to 45M Americans. This shows Pinwheel's main market is deposit switching for banks. — summarized via search of Pinwheel materials; see [Sacra on Pinwheel's strategy](https://sacra.com/q/how-does-pinwheel-differentiate-from-competitors-like-argyle-atomic-and-plaid-and-whats-the-strategy-for-winning-in-the-payroll-api-space/)
- Pricing is usage-based and opaque without talking to sales. A SourceForge "$125/month" figure is unverified and unreliable. — [dev-tools directory: Pinwheel](https://dev-tools-portal.pages.dev/tools/pinwheel/); [SourceForge Pinwheel vs Truto](https://sourceforge.net/software/compare/Pinwheel-vs-Truto)
- On FCRA, in 2023 comments Pinwheel described itself as **both a CRA and a furnisher**, depending on the permissions involved, and said it offers consumers a way to dispute inaccurate data. — [Pinwheel comment (CDIA)](https://www.cdiaonline.org/wp-content/uploads/2023/11/Pinwheel.pdf)

**Truv**
- Truv's docs claim 93+ payroll providers covering 220M+ Americans, or "96% of the US labor force". Another page in the same docs says 85%+, and a 2022 press release also said more than 85%, so the figures are inconsistent. — [Truv docs: payroll coverage](https://docs.truv.com/developers/coverage-payroll); [Truv docs: income & employment](https://docs.truv.com/government/products/income-employment); [BusinessWire 2022](https://www.businesswire.com/news/home/20221012005805/en)
- The pay statement object includes an `hours` field (total hours in the pay period), plus `pay_rate` (income product only) and `basis_of_pay` (salary, hourly, daily, weekly or monthly). There is a Pay Statements API, a Links API for ongoing connections, and a Data Providers API for coverage and success rates. — [Truv docs: statements object](https://docs.truv.com/api-reference/statements/object); [Truv data scoping](https://docs.truv.com/docs/data-scoping-income-and-employment)
- Pricing is not public. A third-party summary says it is per successful verification or completed connection, with volume commitments. — [apis.io Truv plans](https://apis.io/plans/truv/truv-plans-pricing/)
- Truv's products are aimed at lenders: LexisNexis resells "Income Verification powered by Truv". A HousingWire headline reports that Checkr acquired Truv's mortgage and government income-verification business. I didn't read the article, so the date and details are unverified. — [LexisNexis](https://risk.lexisnexis.com/products/lexisnexis-income-verification-powered-by-truv); [HousingWire](https://www.housingwire.com/articles/checkr-acquires-truv-mortgage-government-income-verification/)

**Atomic**
- Atomic says its APIs are "accessed by over 125 million employees, encompassing approximately 75% of the U.S. workforce" (Visa listing). A CB Insights comparison page says 85%. — [Visa partner directory: Atomic](https://partner.visa.com/site/partner-directory/atomic-fi.html); [CB Insights Argyle vs Atomic](https://www.cbinsights.com/compare/argyle-systems-vs-atomic-fi)
- Atomic positions its payroll APIs as infrastructure for financial institutions, and has added "EmployerLink" products. I found no pricing. — [Visa listing](https://partner.visa.com/site/partner-directory/atomic-fi.html); [FinTech Futures press release](https://www.fintechfutures.com/press-releases/payroll-connectivity-leader-atomic-adds-employerlink-solutions-and-expands-coverage-to-broader-employer-and-human-resource-systems)

**Plaid (Income: Payroll Income and Document Income)**
- Payroll Income is billed as a **one-time fee**, and Payroll Income Refresh is billed **per request**. Exact prices appear only after applying for Production access or contacting sales. — [Plaid billing docs](https://plaid.com/docs/account/billing/)
- Plaid claims "~80%" coverage of the US workforce through payroll providers (undated blog post). Payroll Income is US-only, can't share a Link session with other Plaid products except Document Income, and Document Income (pay stubs and W-2s) is the fallback when a payroll provider isn't supported. — [Plaid docs: Payroll Income](https://plaid.com/docs/income/payroll-income/); [Plaid blog: introducing Plaid Income](https://plaid.com/blog/introducing-plaid-income/)

**Finch (employer-side)**
- Finch publishes pricing: $65 per connection per month, with up to 15 connections on the Starter plan. — [Finch pricing](https://tryfinch.com/pricing)
- Sacra analyst pieces contrast "consumer-permissioned vs employer payroll APIs". Finch is in the employer-permissioned group: the employer or its HR admin authorizes the connection. — [Sacra: consumer permissioned vs employer payroll APIs](https://sacra.com/chat/h/76599c69-2099-4049-b87f-bf8b89366073/)

**Regulatory context**
- The CFPB's December 2024 proposed rule (Regulation V, "data broker practices") would codify the definitions of consumer report and CRA and interpret "assembling or evaluating". The proposal outline said data brokers that facilitate consumer-authorized sharing are covered by the FCRA where they otherwise meet the CRA definition. — [Federal Register 2024-28690](https://www.federalregister.gov/documents/2024/12/13/2024-28690/protecting-americans-from-harmful-data-broker-practices-regulation-v); [CFPB SBREFA outline](https://files.consumerfinance.gov/f/documents/cfpb_consumer-reporting-rule-sbrefa_outline-of-proposals.pdf)
- The CFPB's 2024 Circular 2024-06 took the view that background dossiers and algorithmic scores about workers used for employment decisions can be consumer reports. — [CFPB Circular 2024-06](https://www.consumerfinance.gov/compliance/circulars/consumer-financial-protection-circular-2024-06-background-dossiers-and-algorithmic-scores-for-hiring-promotion-and-other-employment-decisions/)

### Inferences
- **Which providers offer shift or time-clock data:** Argyle's `/v2/shifts` is the clearest documented one. Pinwheel also claims shifts and time-and-attendance coverage. Truv and Plaid document paystub hours but no shift-level data. Shift data is mostly populated from gig platforms (Uber, DoorDash and similar) and T&A systems. Coverage for W-2 hourly retail and restaurant workers on systems such as UKG/Kronos, ADP and Dayforce has not been confirmed.
- **Hours and rate fields are not guaranteed.** Argyle's own sample has `hours: null`, so the app must treat payroll-API data as supplementary and fall back to OCR of the paystub PDF. Several providers also return the original paystub PDF, which helps.
- **Business fit:** every consumer-permissioned vendor positions itself for lenders, verifiers, banks or deposit switching, with per-verification or one-time pricing. A worker-side monitoring app needs ongoing refresh each pay period, which means per-refresh fees (Plaid) or a per-active-user deal. With no public prices, assume a sales-led contract, possible minimums, and use-case review. For an 8–10-week V1, payroll APIs are best treated as a V2 or optional "connect your payroll" feature, with **paystub upload plus OCR as the primary V1 path**.
- **FCRA:** if Paycheck Guard only shows workers their own data and doesn't furnish reports to third parties for eligibility decisions, it is unlikely to be a CRA itself. The vendors' own CRA status is contested (Pinwheel says it may be one, Argyle says it isn't). Vendors may impose FCRA-style permissible-purpose terms on customers. This needs legal review; it is not legal advice.
- **Coverage claims** (75–96%) measure "reachable via some connector", not successful connection rates. Truv's Data Providers API, which reports success rates, is the right way to evaluate this.

### Gaps
- I found no public or reported per-connection or per-active-user price for Argyle, Pinwheel, Truv, Atomic or Plaid Income. Minimum contracts are also unknown.
- I found no confirmation of which named payroll systems (ADP, Workday, Paychex, Gusto, UKG/Kronos, Dayforce) each vendor covers for paystub **line-item hours and overtime**. Vendor coverage pages list providers but not field completeness.
- I didn't check whether these vendors will contract with a consumer worker-advocacy app at all. That needs sales outreach.
- I didn't establish whether the CFPB's Section 1033 rule and FCRA data-broker rule have been finalized, withdrawn or changed as of December 2026 (the sources are 2023–2024).

---

## 2. Paystub OCR: options, costs, accuracy, pitfalls

### Takeaway
Pay-per-use OCR is cheap: Google's pay-slip parser costs $0.30 per document, AWS Textract Analyze Lending about $0.07 per page, and Claude vision roughly $0.001–$0.05 per page depending on model (my estimate). A vision LLM with a strict JSON schema is the most flexible for the wide variety of paystub layouts. Ocrolus and Veryfi are sales-led.

### Cited Findings
- **Google Document AI pay slip parser:** $0.30 per classified document. The W-2 parser is the same price. Form Parser is $30 per 1,000 pages (first 1M). — [Google Document AI pricing](https://cloud.google.com/document-ai/pricing)
- **AWS Textract Analyze Lending:** AWS's pricing example uses $0.07 per page (up to 1M pages, US West Oregon), charges only pages of supported document types, and includes 2,000 free pages per month. A third-party calculator instead shows $0.035 classification plus $0.035 splitting per page, applied to all pages. — [AWS Textract pricing](https://aws.amazon.com/textract/pricing/); contrast with [FactualMinds Textract calculator](https://www.factualminds.com/tools/amazon-textract-pricing-calculator/)
- **Veryfi:** charges per document (up to 15 pages per document) and lists 100+ document types priced on request. No public paystub price. — [Veryfi pricing](https://www.veryfi.com/pricing/)
- **Claude vision pricing:** Opus 5.5 is $4/$20 per million input/output tokens, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (Haiku 5.5 rises to $0.50/$2.50 for prompts over 100K tokens). — [Claude pricing](https://claude.com/pricing) (figures from Anthropic's model table cached 2026-11-03; check before budgeting)
- **Claude image token cost:** each 28×28-pixel patch is one visual token, so an image costs ⌈w/28⌉×⌈h/28⌉ tokens. Claude 4.7 and later models use a high-resolution tier (2,576 px long edge, 4,784 tokens max); other models use 1,568 px and 1,568 tokens. A 1000×1000 image is 1,296 tokens. Anthropic's example: on Opus 5.5 the 1000×1000 image is about $5.18 per 1,000 images and a 4K image about $19.14 per 1,000 (input only). Up to 600 images per request; max 10 MB per image on the API. — [Claude docs: Vision](https://platform.claude.com/docs/en/build-with-claude/vision)
- **Image quality:** Anthropic warns that heavy JPEG compression and downscaling can make text illegible. — [Claude docs: Vision](https://platform.claude.com/docs/en/build-with-claude/vision)

### Inferences
- **Per-page cost estimate for a vision LLM** (my arithmetic, not a vendor figure): a phone photo of a paystub at up to 4,784 visual tokens plus about 1,500 output tokens of JSON comes to about $0.05 on Opus 5.5, $0.025 on Sonnet 5.5, and about $0.001 on Haiku 5.5. Running a cheaper model first and escalating to a stronger model on low-confidence extractions keeps costs well under $0.10 per paystub.
- **Pitfalls of paystub variety:** layouts differ by payroll vendor (ADP, Paychex, Gusto, UKG and others). Typical problems:
  - Multiple earnings lines (regular, OT, double-time, shift differential, tips, meal and rest-period premiums, which are relevant in California).
  - Retro adjustments.
  - YTD columns being confused with current-period columns.
  - Hours shown as decimals vs hh:mm.
  - Multi-page stubs.
  - Photos taken at an angle.
  - Password-protected PDFs from payroll portals.

  Mitigations: a strict schema, arithmetic cross-checks (hours × rate ≈ amount, sum of lines ≈ gross, gross − deductions ≈ net), and asking the user to confirm low-confidence fields. These are general engineering practice, not sourced.
- Google's $0.30 per-document parser and Textract Lending are pre-trained mainly on US lending documents. They may return fewer fields (for example, individual OT lines) than a schema-driven LLM. Benchmark on 50–100 real stubs.

### Gaps
- I found no independent accuracy benchmark for paystub extraction across Google, AWS, Veryfi, Ocrolus or LLMs.
- I found no Ocrolus pricing; it is sales-led and lender-focused.
- I didn't confirm from AWS docs that paystubs are a supported type for Textract Analyze Lending (it is widely described that way, but this pass didn't verify it).

---

## 3. Background location and geofencing on iOS, Android, and the web

### Takeaway
Native iOS and Android support battery-friendly geofencing (iOS: 20 regions per app; Android: 100 geofences per app). It is coarse (100 m+ radius, delays of minutes) and fragile when the app is killed. Both stores require strong justification for background location: Google Play needs a declaration form, a demo video and a prominent in-app disclosure, and Apple has rejected employee-tracking apps. A PWA or Next.js web app cannot do background geofencing, so automatic hour logging requires a native or hybrid mobile app.

### Cited Findings

**iOS**
- Core Location limits each app to 20 simultaneously monitored regions, and regions are a shared system resource. — [Apple Developer Forums](https://developer.apple.com/forums/thread/744308); [Apple docs: startMonitoring](https://developer.apple.com/documentation/corelocation/cllocationmanager/startmonitoring(for:desiredaccuracy:).md)
- If the app is terminated by the system after monitoring starts, iOS relaunches it into the background when a region boundary is crossed. — [Apple Developer Forums: region monitoring when killed](https://developer.apple.com/forums/thread/818908); [Apple forum thread 79465](https://developer.apple.com/forums/thread/79465)
- **Force-quit:** older Apple forum guidance says a force-quit app isn't relaunched until the user opens it. A 2026 thread reports that relaunch behavior changed on iOS 26 (significant-location-change and region monitoring "no longer relaunching terminated apps" vs iOS 18). The reports are inconsistent and Apple hasn't confirmed either way. — [Apple forum 701377](https://developer.apple.com/forums/thread/701377); [Apple forum 826964: iOS 26](https://developer.apple.com/forums/thread/826964)
- Region monitoring relies on Wi-Fi and cell signals, so accuracy and usable radius depend on signal availability. A region a few hundred meters across may fail when accuracy is about 1,400 m. — [Apple forum 848531: geofencing for automatic attendance](https://developer.apple.com/forums/thread/848531); [Apple forum 26598](https://developer.apple.com/forums/thread/26598)
- With the newer CLMonitor API (iOS 17+), developers report missing entry events and fewer events than the legacy CLCircularRegion API. — [Apple forum 812111](https://developer.apple.com/forums/thread/812111); [Apple forum 806783](https://developer.apple.com/forums/thread/806783)
- **App Review:** 5.1.5 rejections typically cite location used for features that don't need it. Background location is often handled under 2.5.4, which requires a reason directly tied to core functionality. One developer's **employee-tracking app was rejected under 2.5.4 as "not appropriate on the App Store"**. Reviewers are reported to be inconsistent. — [Apple forum 757532](https://developer.apple.com/forums/thread/757532); [Apple forum 810096](https://developer.apple.com/forums/thread/810096); [react-native-background-location App Store compliance guide](https://gabriel-sisjr.github.io/react-native-background-location/docs/production/app-store-compliance); [App Review Guidelines PDF](https://developer.apple.com/support/downloads/terms/app-review-guidelines/App-Review-Guidelines-English-UK.pdf)

**Android**
- The limit is 100 geofences per app (per device user). Google recommends a minimum radius of 100 m. `INITIAL_TRIGGER_DWELL` fires only after the user stays for a defined time, which reduces false alarms. — [Android docs: create and monitor geofences](https://developer.android.com/develop/sensors-and-location/location/geofencing)
- On Android 8.0+ with the app in the background, geofence events are processed "every few minutes", with updates batched several times per hour. This is a third-party summary. — [Mapp docs: geofencing limitations](https://docs.mapp.com/limitations)
- Geofencing is built on the fused location provider and optimized for battery. — [Android docs: optimize location for battery](https://developer.android.com/guide/topics/location/battery)
- **Play policy:** background location requires approval through the Play Console permission declaration, with a declaration form, a video demonstration and a prominent in-app disclosure. Without approval, updates can be blocked or the app removed. Geofencing apps must show background access is core functionality with clear user benefit. — [Google Play help 9799150](https://support.google.com/googleplay/android-developer/answer/9799150?hl=en); [Android docs: access location in background](https://developer.android.com/training/location/background)
- In an April 2026 preview, Google said it is removing geofencing as an approved foreground-service use case, effective August 26, 2026; developers should use the Geofence API instead. — [Google Play help 16965181](https://support.google.com/googleplay/android-developer/answer/16965181?hl=en)

### Inferences
- **Accuracy and latency planning:** use workplace geofences of 150–200 m and expect entry and exit times to be off by several minutes. That isn't good enough to reconstruct exact minutes worked (for example, a 7-minute rounding dispute). Use geofence events as **prompts and corroborating evidence**, with one-tap clock-in and clock-out confirmation. On Android a GPS fix can be taken on the event, but that isn't guaranteed. This affects wage-claim usefulness: logs supported by GPS are corroboration, not timeclock-grade records.
- **Store review risk:** frame the feature as worker-controlled, opt-in, about the user's *own* records, and visible in the UI. Never use language suggesting an employer monitors workers. This should reduce the 2.5.4 "employee tracking" rejection risk, though that isn't guaranteed.
- **PWA / Next.js alone:** the W3C Geolocation API (`watchPosition`) runs only while the page is open and in the foreground, and there is no web geofencing or background location API. So **Next.js alone does not support automatic hour logging**. The web app can still provide manual clock-in and clock-out, a dashboard, paystub upload and analysis. This is general platform knowledge; I didn't find a specific citation in this pass.

### Gaps
- I found no authoritative measurements of entry and exit latency (in minutes) on iOS, or of battery drain.
- I didn't verify Apple's official stance on iOS 26 relaunch of force-quit apps for region monitoring.
- I didn't fetch the exact current text of Apple guidelines 5.1.5 and 2.5.4 (I relied on summaries and forum threads).
- iOS "Always" permission flow details (provisional Always, periodic reminder prompts) weren't researched in this pass.

---

## 4. Hybrid options (Expo/React Native, Capacitor + Transistorsoft) and pairing with Next.js

### Takeaway
Expo's `expo-location` with `expo-task-manager` provides free geofencing that works for a V1. It handles iOS terminated-app relaunch, but on **Android a terminated app does not restart for geofence events**. Transistorsoft's commercial plugin (React Native, Capacitor, Flutter) is more robust and needs a paid per-app license for release builds, reportedly about $500. The best fit for an 8–10-week V1 is probably a TypeScript monorepo: a Next.js web dashboard and API plus an Expo mobile app, sharing a pure-TS rule engine.

### Cited Findings
- **expo-location:** on Android a terminated app **will not** automatically restart on location or geofencing events "due to platform limitations". On iOS the system restarts the terminated app on a new geofence event. Background location stops if the user terminates the app. Android allows up to 100 active geofences. iOS geofencing needs "Always" permission. Background location needs a development build, not Expo Go. — [Expo docs: Location (latest)](https://docs.expo.dev/versions/latest/sdk/location/)
- Community reports describe Expo geofencing not firing on Android when the app is killed. — [Lightrun: expo geofencing when killed](https://lightrun.com/answers/expo-expo-geofencing-isnt-working-when-the-app-is-killedclosed-not-in-the-background); [Expo forums](https://forums.expo.dev/t/locationupdates-geofencing-not-running-in-background/17960/23)
- **Transistorsoft:** since v9 a paid license key is required for **release** builds on Android and iOS, priced per app identifier. Debug builds are free for evaluation, and add-ons such as polygon geofencing are encoded in the same key. — [Capgo: Transistorsoft alternative](https://capgo.app/blog/transistorsoft-background-geolocation-alternative/)
- A competitor's article references a "$500 license fee" for the Transistorsoft plugin. This is third-party, not Transistorsoft's own price. — [Medium: Tracelet vs flutter_background_geolocation](https://medium.com/@kiranbjm/tracelet-the-free-open-source-alternative-to-flutter-background-geolocation-for-flutter-6b74b5a8bc1c)
- A Capacitor version of Transistorsoft's plugin exists (`@transistorsoft/capacitor-background-geolocation`), along with Cordova and RN versions. — [npm: cordova-background-geolocation-lt](https://www.npmjs.com/package/cordova-background-geolocation-lt); [Yarn: capacitor-background-geolocation](https://classic.yarnpkg.com/en/package/@transistorsoft/capacitor-background-geolocation)
- Capawesome sells a commercial alternative to Transistorsoft for Capacitor. — [Capawesome blog](https://capawesome.io/blog/alternative-to-transistorsoft-background-geolocation/)

### Inferences
- **Recommended architecture (V1):**
  - **apps/web**: Next.js (latest) for the marketing site, web dashboard, paystub upload, results and API routes. Its AGENTS.md warns its APIs differ from older versions, so follow the bundled docs.
  - **apps/mobile**: Expo (React Native) for geofence prompts, one-tap clock-in and clock-out, a local log queue, and camera capture of paystubs and schedules.
  - **packages/rules**: a pure TypeScript California wage-rule engine (OT and double-time, meal and rest premiums, split shift, reporting-time pay) with shared Zod schemas, shared by web, mobile and server.
  - **packages/api-client**: typed client code shared by web and mobile.

  Turborepo or pnpm workspaces are the usual tools. The pattern is standard; the specific layout is my recommendation.
- **Capacitor (wrapping the Next.js UI)** reuses web code but works best with a static export, so it loses server components in the shell. Reliable background location still needs a native plugin, typically paid Transistorsoft. Expo gives a more native UX and free geofencing; Transistorsoft for React Native can be added later if Android terminated-state reliability matters. Budget roughly $500 per app ID per platform (unverified) if it does.
- **Fully native (Swift/Kotlin)** gives the most control over CLMonitor and Geofence APIs but means two codebases. That is not realistic for a small team in 8–10 weeks alongside a web app.
- Because of the Android terminated-app limit, design the UX so missed geofence events are recoverable: a daily "confirm your hours" notification, schedule-based reminders, and manual edits that are kept in the audit trail (section 5).

### Gaps
- I didn't confirm Transistorsoft's official current price (its shop page wasn't fetched).
- I didn't measure the reliability of `expo-location` geofencing on iOS 26 and Android 15/16.

---

## 5. Evidence integrity: tamper-evident logs for wage claims

### Takeaway
Use an append-only event log with per-record hash chaining. Keep originals plus every edit as new events, never overwriting. Anchor the log externally with server-received timestamps, and periodically anchor chain heads with an RFC 3161 Time-Stamp Authority. A hash chain alone proves internal consistency but not when records were created.

### Cited Findings
- RFC 3161 defines a Time-Stamp Authority that "establishes evidence that a datum existed before a particular time". The TSA receives only a hash of the data, not the data itself. It can be a trusted third party or an internal service. The RFC is a Proposed Standard (2001), updated by RFC 5816. — [RFC 3161](https://rfc-editor.org/rfc/rfc3161.html); [IETF datatracker](https://datatracker.ietf.org/doc/rfc3161/)
- A hash chain shows internal consistency, but an operator could regenerate the whole chain. Committing the chain head to an external timestamp authority prevents backdating, and swapping a token breaks later links. This is a practitioner blog post (opinion). — [DEV: your tamper-evident log can still be backdated](https://dev.to/sahiee-dev/your-tamper-evident-log-can-still-be-backdated-heres-what-closes-that-5ddo)
- Patent literature describes linked timestamping and periodically committing chain heads to a time server, so an attacker can't recompute all the hashes. ANSI X9.95 extends RFC 3161. — [Wikipedia: Trusted timestamping](https://en.wikipedia.org/wiki/Trusted_timestamping); [USPTO 11032065: verifiable redactable audit log](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11032065)

### Inferences
- **Practical V1 design:**
  - Each clock event (device timestamp, server-received timestamp, geofence or GPS fix with accuracy, source = auto/manual/edit, and `prev_hash`) is written to an append-only table. Database permissions should prevent UPDATE and DELETE.
  - Edits are new events that reference the original.
  - Original paystub files and screenshots are stored unchanged with their SHA-256 hash.
  - A nightly job timestamps the day's chain head with an RFC 3161 TSA (free and commercial TSAs exist) or a similar external anchor.
  - Export a "wage-claim packet" (PDF plus CSV plus hashes) with a verification page.
- These measures support credibility. They don't guarantee admissibility, which wasn't researched. California Labor Commissioner claims often accept worker-kept records; that belongs to the legal research track.

### Gaps
- I didn't research legal admissibility, or how the California Labor Commissioner treats electronic, worker-kept time records.
- I didn't research TSA vendor pricing or availability.

---

## 6. Reading schedule screenshots (When I Work, Homebase, Deputy, 7shifts) and employee-side exports

### Takeaway
Reading schedule screenshots with a vision LLM is technically feasible and cheap (a screenshot costs roughly 1,300–4,800 visual tokens), but layouts vary and need user confirmation. A better path for three of the four apps is the **employee-side iCal calendar sync feed**, which When I Work, 7shifts and Deputy all offer. Ingesting the ICS URL gives structured scheduled shifts without OCR. I found no employee-facing APIs.

### Cited Findings
- **When I Work:** employees can sync their own schedule (and open shifts, or the whole workplace schedule) to calendars through an iCalendar feed. The link is under "Calendar Sync" on My Schedule. Published shifts sync up to 1 year ahead; older shifts are available via export. Refresh timing depends on the calendar app. — [When I Work help: syncing your schedule](https://help.wheniwork.com/articles/syncing-your-schedule-to-a-calendar-app-computer); [When I Work: iPhone/iPad calendar sync](https://help.wheniwork.com/articles/calendar-sync-iphoneipad)
- **7shifts:** users can sync schedules and custom events to Google or Apple Calendar using a unique personal link. Access to a shared link can't be revoked. — [7shifts KB](https://kb.7shifts.com/hc/en-us/articles/4861793532691)
- **Deputy:** the calendar URL is copied from the web app. **Admins can turn calendar sync on or off** in Business settings. An `.ics` download is a one-off export, not an ongoing sync. — [Deputy help](https://help.deputy.com/hc/en-au/articles/4688796818703)
- **Homebase:** one third-party comparison claims a one-way iCal subscription, but the page is garbled. Unverified. — [soon.works comparison](https://soon.works/compare/shift-schedulers-with-google-calendar-outlook-sync)
- **Vision token costs** for a screenshot (for example, 1170×2532 px from an iPhone) follow ⌈w/28⌉×⌈h/28⌉ with downscaling; capped at 4,784 tokens on Claude 4.7+ models. — [Claude docs: Vision](https://platform.claude.com/docs/en/build-with-claude/vision)

### Inferences
- **V1 recommendation:** offer "paste your calendar sync link" for When I Work, 7shifts and Deputy, poll the ICS server-side, and store snapshots so later schedule changes are kept as evidence, which is relevant to California reporting-time pay. Offer screenshot or photo upload with vision-LLM extraction as a universal fallback (Homebase, posted paper schedules, Deputy where admins disabled sync). The extraction prompt should output a strict schema (date, start, end, role, location, break) and the user confirms.
- Tall phone screenshots are downscaled (long edge capped at 2,576 px on high-res models), so small text can blur. Advise cropping to one week, or have the app split long screenshots into tiles. This is engineering practice, not sourced.
- ICS feeds give **scheduled** shifts, not punches. Actual punched hours are only on paystubs, timesheets inside the scheduling apps (screenshots), or the payroll APIs above.

### Gaps
- I found no employee-side API or CSV export for 7shifts, Deputy or Homebase. Homebase's own documentation wasn't found.
- I didn't verify vision-LLM accuracy on these specific apps' screenshots; a pilot with real samples is needed.
- I didn't check whether these vendors' terms of service restrict third-party ingestion of employee calendar feeds.

---

## 7. Security and compliance basics for storing paystubs and location

### Takeaway
I found little specific sourced material in this pass. Payroll-API vendors will almost certainly run security reviews of customers, but I couldn't source their exact requirements (for example, whether a SOC 2 report is required). The standard baseline (encryption in transit and at rest, field-level encryption for SSNs and bank numbers, data minimization, short retention of raw location, CCPA/CPRA obligations in California) should be planned from day one.

### Cited Findings
- Google Play requires a prominent in-app disclosure before requesting background location, and a declaration explaining its use. — [Google Play help 9799150](https://support.google.com/googleplay/android-developer/answer/9799150?hl=en)
- 7shifts notes that personal calendar-sync links can't be revoked once shared. If Paycheck Guard stores ICS URLs, they should be treated as credentials. — [7shifts KB](https://kb.7shifts.com/hc/en-us/articles/4861793532691)
- The CFPB has flagged worker surveillance and data-broker practices as an FCRA concern (2024). This is regulatory sensitivity around worker data, though it targets employer-side tools. — [CFPB newsroom: curbing unchecked worker surveillance](https://www.consumerfinance.gov/about-us/newsroom/cfpb-takes-action-to-curb-unchecked-worker-surveillance)

### Inferences
- Paystubs hold SSN fragments, addresses, bank account fragments and wage data. Redact or skip SSN and bank fields at extraction time, and encrypt stored originals (per-user keys or KMS envelope encryption).
- Location is CPRA "sensitive personal information" (precise geolocation). Store only geofence events and nearby fixes, not continuous tracks, and offer deletion and export. This is general compliance knowledge, not sourced in this pass.
- Expect payroll-API vendors to require a security questionnaire and possibly SOC 2 Type II before production access. For V1, avoid that dependency by using paystub upload.
- If using Claude for OCR, check data-retention settings. Anthropic's skill reference notes that some features, such as message threads, are not eligible for zero data retention. Plain Messages API extraction is the simplest to keep under ZDR if contracted.

### Gaps
- I didn't find documented SOC 2 or security-review requirements that Argyle, Plaid, Truv, Pinwheel or Atomic impose on customers.
- I didn't research CCPA/CPRA thresholds, or whether a small startup would be covered at launch.
- I didn't research whether Claude, Google Document AI or Textract offer zero-retention terms for consumer financial documents.
