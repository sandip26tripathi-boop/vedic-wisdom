# STAGE 1.6 — VASTUVEDA AI FINAL BLOCKER RESOLUTION & RELEASE CANDIDATE REPORT

**Repository:** `c:\Users\base\Desktop\vedic`  
**Brand Target:** **VastuVeda AI — Vedic Wisdom** (`https://vedic-wisdom-coral.vercel.app` / `https://www.vedicwisdom.world`)  
**Date:** 2026-12-09  
**Classification:** **Local Release Candidate**

---

## A. Executive Summary

All Stage 1.6 blocker resolution tasks have been executed locally without deploying to Vercel or Firebase, pushing to GitHub, deleting legacy files, introducing new features, or altering any Vastu calculation formulas:

1. **Mobile Responsive Defects Resolved (Task 1):** Repositioned `FloatingWhatsAppButton` above the fixed mobile bottom navigation bar with safe-area clearance (`bottom-[calc(4.75rem+env(safe-area-inset-bottom))]`), added safe-area padding on the bottom mobile bar, and tightened mobile `<Header>` spacing and responsive sizing so **Logo, Manual shortcut, Language toggle (`EN`/`हिन्दी`), Theme toggle, and Hamburger Menu trigger** all render cleanly with `0px` horizontal overflow and zero element overlap across `320×568`, `360×740`, `390×844`, `430×932`, and `1440×900`.
2. **English & Hindi PDF Watermark & File-Size Optimization (Task 2):** Replaced the duplicated `560×560` raster PNG watermark stream (`watermarkPng` stamped separately per page before opaque backgrounds) with a pure-vector `jsPDF` **Vastu Purusha Mandala overlay** (`drawMandalaWatermarkOverlay`) drawn at subtle `7.5%` fill and stroke alpha (`opacity: 0.075, 'stroke-opacity': 0.075`) over every page in both English and Hindi PDFs, plus enabled PDF stream compression (`compress: true`) and image compression (`'FAST'`), plus aspect-ratio-safe Mode B floor-plan rendering (`doc.getImageProperties`).
   - **8-Room English PDF size:** reduced **97.1%** from **`11,014,206 bytes` (`10.50 MB`)** to **`314,710 bytes` (`307 KB`, 16 pages)**.
   - **8-Room Hindi PDF size:** reduced **25.9%** from **`5,092,635 bytes` (`4.86 MB`)** to **`3,773,958 bytes` (`3.60 MB`, 18 pages)** while restoring the Mandala watermark on all Hindi pages and preserving crisp `2x` Devanagari rendering.
3. **Firebase Security Verification (Task 3):** Verified host environment (`node` & `npm` present; `java`, `firebase`, `docker`, `firebase.json`, `.firebaserc`, and `@firebase/rules-unit-testing` **MISSING**). Per policy (no system-level software installation and no rule deployment), local Emulator execution is reported honestly as **NOT EXECUTED**.
4. **12-Category, Mode B Floor Plan & Pagination Stress Regression (Tasks 4 & 7):** Executed end-to-end Chromium/Edge Playwright regression against the production `vite build` served by `vite preview`. All **12 property categories** (`home` through `farmhouse`), **0-room UI guard**, **1-room (`15 pages`)**, **8-room offline (`16 EN / 18 HI pages`)**, **25+ room pagination stress test (`34` rooms tagged across Home Part 1 & Part 2 -> `19 pages`, `336,324 bytes`)**, **Mode B Floor-Plan PNG upload -> pin -> real EN (`16 pages`) & HI (`16 pages`) PDF embedding**, **session reload persistence**, and **Delete All My Data** storage purge passed (`20 passed, 0 failed`).
5. **QR Safety & Security Assessment (Tasks 5 & 6):** Fixed a false online-verification label (`"SCAN TO VERIFY"` -> `"REPORT REFERENCE"`) below the Page 1 QR code in English PDFs, confirmed the QR payload contains zero client PII, and documented the complete API/asset security inventory without deleting legacy endpoints or creating `/api/vastu/verify`.

---

## B. Defects Found & Resolutions

| # | Defect Identified | Severity | Root Cause | Resolution Implemented | Verification Evidence |
|---|---|---|---|---|---|
| 1 | Floating WhatsApp button overlapped the fixed bottom mobile quick navigation on mobile screens (`< 640px`). | High | `FloatingWhatsAppButton` used `bottom-4` (`16px`) while the mobile bottom nav occupied `bottom-0` (`~67px` tall). | Updated `FloatingWhatsAppButton.tsx` to `bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:bottom-6` + `print:hidden`; added `pb-[max(0.5rem,env(safe-area-inset-bottom))]` + `print:hidden` to mobile bottom nav in `SimplifiedVastuChecker.tsx`. | Edge E2E `mobile_390_report.png`: `waBottom=763`, `navTop=777`, `waOverlapsNav=false` across all mobile widths (`320–430px`). |
| 2 | Mobile `<Header>` crowded/clipped right controls (`Manual`, `EN/हिन्दी`, `Theme`, `Menu`) near `320px–390px` viewports and allowed the Manual button to touch brand text at `320px`. | High | Fixed `px-3`, `w-8 h-8` icon box, `text-base` title (`182px` logo block), and uncompact `p-2` right controls totaled `~398px` on a `320px` viewport. | Refined responsive spacing/sizing in `Header.tsx` (`px-1.5 min-[360px]:px-2.5`, `text-[11.5px] min-[360px]:text-sm`, compact mobile padding on right controls, and responsive guard on duplicate Manual icon only if signed in `<380px`). | Visually verified `vp_mobile_320.png` & DOM bounds at `320/360/390/430/1440px`: `scrollWidth === innerWidth`, `controlsOverlap=false`, `menuVisibleAndInBounds=true`. |
| 3 | Mandala watermark was invisible behind opaque `#FAF6F0` `html2canvas` JPEG pages (Hindi) and solid cards/charts (English); `jsPDF` vector strokes rendered at `100%` opacity when only `opacity` was set in `GState`. | Medium | (a) `stampPageDecorations` stamped watermark *before* opaque card fills/JPEGs; (b) `jsPDF` `GState` separates `opacity` (`ca` fill) from `'stroke-opacity'` (`CA` stroke). | Removed raster PNG watermark pre-pass; implemented pure-vector `drawMandalaWatermarkOverlay(doc)` in `stampFooterAndPageNumbers` using `new GState({ opacity: 0.075, 'stroke-opacity': 0.075 })`. | Visually inspected `pdf_EN_8room_p1.png`, `p2.png`, `p8.png`, `p16.png` and `pdf_HI_8room_p1.png`, `p2.png`, `p9.png`, `p18.png`: subtle antique-gold Mandala centered on every EN & HI page without obscuring text/charts. |
| 4 | English PDFs were `11.0 MB` (`8` rooms) and `7.8 MB` (`1` room) due to duplicated `560×560` raster PNG watermark streams and uncompressed `doc.addImage` / PDF streams. | High | Repeated `doc.addImage(watermarkPng, 'PNG', ...)` without alias on every page plus uncompressed RGBA PNG chart streams. | Replaced raster watermark with pure vectors, added `compress: true` on `new jsPDF(...)`, and added `'FAST'` compression on chart/QR/JPEG `doc.addImage` calls in `generateComprehensivePdf.ts`. | `8-room EN PDF`: `11,014,206 bytes` -> `314,710 bytes` (**-97.1%**); `8-room HI PDF`: `5,092,635 bytes` -> `3,773,958 bytes` (**-25.9%**). |
| 5 | English Mode B Floor-Plan PDF page hardcoded fixed `165mm` height regardless of image aspect ratio. | Low | `doc.addImage(report.floorPlanImageUrl, ..., contentWidth, 165)` ignored source width/height ratio. | Used `doc.getImageProperties(report.floorPlanImageUrl)` to scale proportionally inside `contentWidth × 225mm` centered horizontally. | Mode B EN (`Page 13 of 16`) and HI (`Page 13 of 16`) floor plan renders inspected visually (`pdf_EN_fp_exact_p13.png`, `pdf_HI_floorplan_p13.png`): crisp, unstretched `4:3` overlay. |
| 6 | English PDF Page 1 QR caption claimed `"SCAN TO VERIFY"` even though no online verification endpoint exists. | Medium | Legacy caption wording overstated QR capability; URL only passes `?report=...&score=...&mode=...` query parameters. | Updated caption in `generateComprehensivePdf.ts` from `'SCAN TO VERIFY'` to factual `'REPORT REFERENCE'`. | `pdfjs-dist` text extraction on `en_8room.pdf` confirmed `'SCAN TO VERIFY'` absent and `'REPORT REFERENCE'` present. |

---

## C. Mobile & Desktop Responsive Test Matrix

Measured against `npm run build` (`vite preview --port 4173`) in headless Microsoft Edge via Playwright:

| Viewport | `innerWidth` / `scrollWidth` | Overflow | Header Controls Overlap | Hamburger Menu Visible & In-Bounds | WhatsApp Overlaps Bottom Nav | Wa Bottom / Nav Top | Visual Inspection |
|---|---|---|---|---|---|---|---|
| Mobile `320×568` | `320 / 320 px` | `false` | `false` | `true` (`28×28`, right `314`) | `false` | `487 / 501 px` | `vp_mobile_320.png` — clean gap between logo and Manual button; all header icons aligned inside border. |
| Mobile `360×740` | `360 / 360 px` | `false` | `false` | `true` (`32×32`, right `349`) | `false` | `659 / 673 px` | `vp_mobile_360.png` — balanced spacing; Manual, Language, Theme, Menu drawer & WhatsApp verified. |
| Mobile `390×844` (Landing & Report) | `390 / 390 px` | `false` | `false` | `true` (`32×32`, right `379`) | `false` | `763 / 777 px` | `vp_mobile_390.png` & `mobile_390_report.png` — zero overlap on landing and report views; EN↔HI & Theme toggles pass. |
| Mobile `430×932` | `430 / 430 px` | `false` | `false` | `true` (`32×32`, right `419`) | `false` | `851 / 865 px` | Zero overflow; crisp spacing. |
| Desktop `1440×900` | `1440 / 1440 px` | `false` | `false` | N/A (`lg:hidden` drawer, desktop `<nav>` visible) | `false` (no bottom bar) | `875 / N/A` | Full single-row desktop header (`86px` tall); WhatsApp button anchored at bottom-right. |

*Interactive Drawer/Modal Checks:* Opened Mobile Navigation Drawer across mobile viewports and verified clean close; opened **User Manual Modal** via mobile header button at `360px` and closed; tested `EN`↔`हिन्दी` switch and Bright Ivory / Warm Parchment theme switch at `390px`.

---

## D. English and Hindi PDF Verification & Metrics

| PDF Scenario | Before Optimization (Stage 1.5) | After Optimization (Stage 1.6) | Delta | Page Count | Visual Inspection & Structural Checks |
|---|---|---|---|---|---|
| **1-Room English PDF** (`en_1room.pdf`) | N/A (`7,838,570` B pre-compression) | **`313,973 bytes` (`306.6 KB`)** | **-96.0%** (vs uncompressed) | **15 pages** | Client name banner, Gauge `96/100`, QR `"REPORT REFERENCE"`, Page 1 executive summary fits cleanly; zero cuts. |
| **8-Room English PDF** (`en_8room.pdf`) | `11,014,206 bytes` (`10.50 MB`) | **`314,710 bytes` (`307.3 KB`)** | **-97.1%** | **16 pages** | Inspected `p1`, `p2`, `p3`, `p8`, `p16`: subtle Mandala watermark on every page, all 3 SVG charts sharp, 16-zone cards unbroken, Page 16 Important Advisory Note + clickable WhatsApp CTA. |
| **8-Room Hindi PDF** (`hi_8room.pdf`) | `5,092,635 bytes` (`4.86 MB`) | **`3,773,958 bytes` (`3.60 MB`)** | **-25.9%** | **18 pages** | Inspected `p1`, `p2`, `p9`, `p18`: Devanagari conjuncts crisp (`मुख्य द्वार 32-पद आर्क`, `पंचतत्व`, `दक्षिण-दक्षिण-पश्चिम`), Mandala watermark visible over `#FAF6F0`, Page 18 Hindi+English Advisory Note + `WhatsApp विशेषज्ञ डेस्क: +91 9039757766`. |
| **25+ Rooms English Stress Test** (`en_26plus_rooms.pdf` — 34 tagged Home rooms Part 1+2) | N/A | **`336,324 bytes` (`328.4 KB`)** | — | **19 pages** | Inspected `p17`, `p18`, `p19`: clean pagination overflow to 19 pages with zero mid-card slicing or orphan headings. |
| **Mode B Floor-Plan English PDF** (`en_floorplan.pdf`) | Not tested in Stage 1.5 | **`387,118 bytes` (`378.0 KB`)** | — | **16 pages** (`Floor Plan` on **Page 13**) | Inspected `pdf_EN_fp_exact_p13.png`: uploaded `sample_floorplan.png` + 16-zone Vastu Chakra + color-coded `Home Entrance (NE)` & `Kitchen (SE)` pins rendered crisp with true aspect ratio. |
| **Mode B Floor-Plan Hindi PDF** (`hi_floorplan.pdf`) | Not tested in Stage 1.5 | **`3,333,170 bytes` (`3.18 MB`)** | — | **16 pages** (`Floor Plan` on **Page 13**) | Inspected `pdf_HI_floorplan_p13.png`, `p14.png`, `p16.png`: `"पिन किया गया 16-ज़ोन फ्लोर प्लान"` renders full diagram + pins cleanly on Page 13 without cropping. |

*Note on Zero-Room PDF:* UI intentionally disables `Generate My Vastu Report` when `taggedCountForMode === 0` (`Zero-Room UI Guard: PASS`), while engine unit test (`audit_verify.mts`) confirms 0-room reports still generate safely if called programmatically.

---

## E. Firebase Security & Emulator Results

### Host Environment Check
- `node`: `C:\Users\base\nodejs\node.exe` (`v22.14.0`)
- `npm`: `C:\Users\base\nodejs\npm.ps1`
- `java`: **MISSING**
- `firebase`: **MISSING** (`firebase-tools` CLI not installed)
- `docker`: **MISSING**
- `firebase.json` / `.firebaserc`: **MISSING** from repository root
- `@firebase/rules-unit-testing`: **NOT INSTALLED** in `package.json`

### Test Execution Status
- **Firestore Emulator live rule execution (Scenarios 1–10):** **NOT EXECUTED** (Blocked on host missing Java JRE, Firebase CLI, Docker, `firebase.json`, and rules-unit-testing dependencies; machine-level software installation is prohibited in Stage 1.6).
- **Static Rules & Persistence Regression Checks Completed:**
  - Verified `firestore.rules` schema validation (`isValidReport`) enforces owner path (`request.auth.uid == userId`), `240 KB` document ceiling (`request.resource.sizeBytes() <= 245760`), and type/size constraints on `clientName`, `entranceEvaluations`, `plotGeometry`, `zone16Breakdown`, `panchtatvaBalance`, `topTakeawaysEn`, and `topTakeawaysHi`.
  - Verified `src/services/firebase.ts`: `sanitizeFirestoreReportPayload` strips `undefined` recursively and omits `floorPlanImageUrl > 480,000` chars; `flushPendingReports` uses idempotent `setDoc(doc(db, 'users', uid, 'reports', reportId))` with retry/dedup; `deleteAllUserData` deletes `/users/{uid}/reports/*`, clears IndexedDB offline queue, calls `localStorage.clear()` & `sessionStorage.clear()`, and calls `signOut(auth)`.
  - Rules remain **undeployed** locally awaiting owner authorization & Firebase Emulator verification.

---

## F. All 12 Property Category Regression Matrix

Verified via **both** deterministic unit/engine/API test (`audit_verify.mts`) and **real Chromium UI end-to-end flows** (`stage1_6_e2e.mjs`) with all 12 categories unlocked locally:

| Category | Engine Item Count | Entrance ID Verified | 32-Pada Cards Rendered (UI) | Score Output (`Audit`) | English & Hindi UI Report | `/api/vastu/evaluate` POST | Persistence (`sessionStorage` / Cloud Path) |
|---|---|---|---|---|---|---|---|
| `home` (Home Vastu) | 34 (`20` Part 1 + `14` Part 2) | `entrance` | `4` Padas (8ft Main Gate test) | `59/100` (engine); `36–96` (UI) | PASS (EN + HI + 4 PDFs) | `200 OK` | `sessionStorage` reload verified; cloud auth skipped (no test creds) |
| `office` (Office Vastu) | 19 (`11` Part 1 + `8` Part 2) | `office_entrance` | `4` Padas | `55/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `shop` (Shop / Showroom) | 10 | `shop_entrance` | `4` Padas | `45/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `plot` (Open Plot) | 8 | `plot_gate` | `4` Padas | `62/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `hospital` (Hospital / Clinic) | 14 | `hosp_entrance` | `4` Padas | `49/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `restaurant` (Restaurant / Cafe) | 11 | `rest_entrance` | `4` Padas | `47/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `factory` (Factory / Industrial) | 12 | `fac_gate` | `4` Padas | `44/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `hotel` (Hotel / Resort) | 12 | `hot_entrance` | `4` Padas | `49/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `school` (School / Institute) | 10 | `sch_gate` | `4` Padas | `48/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `warehouse` (Warehouse / Godown) | 9 | `war_gate` | `4` Padas | `56/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `salon` (Salon / Spa / Gym) | 8 | `sal_reception` | `4` Padas | `66/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |
| `farmhouse` (Farmhouse / Villa) | 8 | `farm_gate` | `4` Padas | `62/100` | PASS (EN + HI UI) | `200 OK` | UI state verified |

---

## G. QR Security Assessment

- **Current QR URL Pattern (EN & HI PDF Page 1):**
  `https://vedic-wisdom-coral.vercel.app/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`
- **PII & Data Exposure Check:**
  - Contains **ONLY** opaque generated `report.reportId` (e.g., `VW-HOM-215087`), `score`, and `mode`.
  - Contains **NO** `clientName`, address, phone/email, coordinates, individual room statuses, or `floorPlanImageUrl`.
- **Verification Claim Check:**
  - Fixed English PDF caption from `'SCAN TO VERIFY'` -> `'REPORT REFERENCE'` so the document makes no false claim of online verification. Hindi PDF Page 1 displays only the compact QR square without misleading verification claims.
- **Architectural Recommendation:**
  - Keep QR as a lightweight **document reference** for the local Release Candidate & Controlled Pilot, OR if cryptographic authenticity becomes a commercial requirement later, store SHA-256 summary digests under owner-protected verification records and serve `/api/vastu/verify` using a dedicated server-side `VASTU_HMAC_SECRET` env var (never exposing full report payloads or PII publicly).

---

## H. API & Data Security Inventory

All serverless handlers in `api/` and static assets in `public/` were inspected read-only (no legacy routes or public assets were deleted):

| Endpoint / Asset Path | Current Purpose | Authentication Requirement | Public Exposure / CORS | Risk | Recommended Future Action |
|---|---|---|---|---|---|
| `api/vastu/evaluate.ts` | Active Vastu calculation API (`POST`) | None (public calculator); IP rate-limited (`60 req/min`, `64 KB` body cap) | Public; no wildcard CORS header; `X-Content-Type-Options: nosniff` | **Low** (uses fallback HMAC salt `'vedic-wisdom-integrity-v1'` if env unset) | Require `process.env.VASTU_HMAC_SECRET` in production; keep payload limits strict. |
| `api/health.ts` | Service heartbeat (`GET`/`HEAD`) | None | Public JSON status (`200`) | **Low** | Restrict origin/detail if internal checks expand. |
| `api/daily-vastu-tip.ts` | Bilingual daily Vastu tip (`GET`) | None | Public read-only data | **Low** | Keep or migrate static JSON into frontend bundle. |
| `api/create-order.ts` | Legacy Razorpay order creation (`POST`) | None on handler (relys on caller) | `Access-Control-Allow-Origin: *`; **fails closed (`503`)** without env creds (Stage 1 fixed) | **Medium** | Quarantine/remove if unused in pure Vastu mode, or add Firebase ID token verification & restrict CORS origins. |
| `api/verify-payment.ts` | Legacy Razorpay HMAC payment signature verifier (`POST`) | None on handler | `Access-Control-Allow-Origin: *`; **fails closed (`503`)** without env secret (Stage 1 fixed) | **Medium** | Quarantine/remove if unused, or bind verified orders to authenticated UID & restrict CORS origins. |
| `api/auth/verify-otp.ts` | Legacy OTP verification mock (`POST`) | None — **accepts any 6-digit string** (`otp.length === 6`) and mints client object | Public (`Access-Control-Allow-Origin: *`) | **High** (if called by any client code) | **Quarantine & delete after owner approval** once confirmed unreferenced by active Firebase Auth flow. |
| `api/auth/send-otp.ts` | Legacy OTP sender stub (`POST`) | None | Public (`Access-Control-Allow-Origin: *`) | **Medium** | **Quarantine & remove** alongside `verify-otp.ts`. |
| `api/auth/google.ts` | Legacy Google token check (`POST`) | Verifies Google ID token, **but falls back to trusting unverified client `profile` on error** | Public (`Access-Control-Allow-Origin: *`) | **High** | **Quarantine & remove** (app uses Firebase Auth SDK directly). |
| `api/copilot/chat.ts` | Legacy AI Astro-Vastu copilot (`POST`) | None (server `GEMINI_API_KEY` bill exposure if enabled) | Public (`Access-Control-Allow-Origin: *`), contains personal names & Astro-Vastu copy | **High** | **Quarantine & remove** (off-brand Astro-Vastu & unauthenticated LLM endpoint). |
| `api/reports/generate.ts` | Legacy KP Astrology / Birth report (`POST`) | None (server `GEMINI_API_KEY` exposure) | Public (`Access-Control-Allow-Origin: *`), contains personal/Astrology copy | **High** | **Quarantine & remove** (off-brand Astrology endpoint). |
| `api/intake/layout-review.ts` | Legacy intake validation endpoint | None | Public (`Access-Control-Allow-Origin: *`) | **Low–Medium** | **Quarantine & remove** if unused. |
| `api/geo/search.ts` | Legacy OSM Nominatim geocoder (`GET`) | None | Public (`Access-Control-Allow-Origin: *`) | **Low** | Restrict CORS or remove if unused. |
| `public/astrovastu.html`, `public/ai-catalog.json`, `public/assets/*.jpg\|png`, `public/images/sandeep-tripathi.jpg` | Legacy Astro-Vastu HTML, catalog JSON mentioning `founders`, and consultant photos | Public static files (`/` paths) | Publicly fetchable via HTTPS | **Medium** (Brand/Privacy conflict with strict no-personal-names & no-Astrology rule) | **Quarantine/delete after owner approval** prior to commercial launch. |
| `src/services/firebase.ts` & `firestore.rules` | Active Firestore cloud persistence + offline sync + local purge | Firebase Auth `request.auth.uid == userId` + `240 KB` size/schema rules (`firestore.rules` NOT yet deployed) | Owner-only under `firestore.rules` | **Medium** (until rules deployed & Emulator-tested) | Run Emulator suite & deploy `firestore.rules` after owner sign-off. |

*Client Data Deletion Verification:* Verified `DeleteDataModal` -> `deleteAllUserData` executes `localStorage.clear()` + `sessionStorage.clear()` + IndexedDB offline queue drain + `signOut(auth)` + Firestore `users/{uid}/reports/*` deletion, leaving `0` keys in both storages in Edge E2E.

---

## I. Complete Uncommitted Modified Files (Stages 1, 1.5, & 1.6)

| File Path | Stage Modified | Exact Reason |
|---|---|---|
| `api/create-order.ts` | Stage 1 | Removed hardcoded Razorpay test key/secret fallbacks; return `503` when credentials missing. |
| `api/verify-payment.ts` | Stage 1 | Removed hardcoded Razorpay secret fallback; return `503` when secret missing. |
| `api/vastu/evaluate.ts` | Stage 1.5 | Added `sal_reception` entrance evaluation alignment across API handler. |
| `firestore.rules` | Stage 1 | Added validation rules for `clientName`, `entranceEvaluations`, `plotGeometry`, `zone16Breakdown`, `panchtatvaBalance`, `topTakeawaysEn`, `topTakeawaysHi` (`240 KB` doc cap). *(Not deployed.)* |
| `src/services/firebase.ts` | Stage 1 | Added `sanitizeFirestoreReportPayload` (`undefined` removal, `floorPlanImageUrl > 480k` guard) and idempotent `setDoc` flush in `flushPendingReports`. |
| `src/data/vastuCatalog12.ts` | Stage 1.5 | Added `isEntrance: true` metadata on Salon `sal_reception`. |
| `src/data/comprehensiveVastuEngine.ts` | Stage 1.5 | Included `sal_reception` in entrance evaluation detection across all 12 modes. |
| `src/utils/vastuChartSvgStrings.ts` | Stage 1.5 | Escaped `<55` in 16-Zone SVG legend (`esc(...)`) preventing XML SVG rasterization crash. |
| `src/components/legal/UserManualModal.tsx` | Stage 1 | Reconciled compass settling copy to `1100ms` and clarified magnetic vs. geographic True North scope. |
| `src/components/home/SimplifiedVastuChecker.tsx` | Stages 1, 1.5, 1.6 | Added `skipFirstDraftSaveRef` mount guard (`sessionStorage` overwrite fix), reconciled `1100ms` copy & North disclaimer, unlocked all 12 categories locally, added bottom safe-area inset + `print:hidden` on mobile quick bar. |
| `src/components/common/FloatingWhatsAppButton.tsx` | Stage 1.6 | Elevated mobile fixed position (`bottom-[calc(4.75rem+env(safe-area-inset-bottom))]`) + `print:hidden` to eliminate bottom-nav overlap. |
| `src/components/Header.tsx` | Stage 1.6 | Tightened mobile header breakpoints/paddings (`320px–430px`) so Logo, Manual, EN/हिन्दी, Theme, and Hamburger Menu align with zero overflow or clipping. |
| `src/utils/generateComprehensivePdf.ts` | Stages 1.5, 1.6 | Added `.catch(() => '')` SVG guards; replaced raster watermark with subtle vector `drawMandalaWatermarkOverlay` (`opacity: 0.075`, `'stroke-opacity': 0.075`) on EN & HI pages; added `compress: true` & `'FAST'` image compression; fixed Floor-Plan aspect ratio via `getImageProperties`; replaced `'SCAN TO VERIFY'` with `'REPORT REFERENCE'`. |

---

## J. Commands Executed & Verified Outputs (After Final Code Edit)

| Command | Outcome | Key Observed Output |
|---|---|---|
| `npm run lint` (`tsc --noEmit`) | **PASS** (exit `0`) | Zero TypeScript errors across all modules. |
| `npm run build` (`vite build`) | **PASS** (exit `0`) | Built `1955` modules cleanly into `dist/` in `1.52s`. |
| `npx tsx audit_verify.mts` | **PASS** (`9 passed, 0 failed`, exit `0`) | Verified Plot Geometry, 32-Pada `360/0` wrap & 8ft gate, all 12 property categories + entrances + API `200`, `0`/`1`-room safety, pure SVG XML validity, API `/api/vastu/evaluate` `405/200/400`, Razorpay fail-closed `503`. |
| `npx vite preview --port 4173 --host 127.0.0.1` + `node stage1_6_e2e.mjs` | **PASS** (`20 passed, 0 failed`, exit `0`) | Verified `320/360/390/430/1440` responsive layout, Menu/Manual/Theme/EN-HI toggles, Session Reload, `0`-room guard, `1`-room (`15p`), all `12` UI categories (EN & HI), Offline `8`-room (`waOverlapsNav=false`), `8`-room EN PDF (`314,710 B`, `16p`), `8`-room HI PDF (`3,773,958 B`, `18p`), `25+`-room stress (`336,324 B`, `19p`), Mode B Floor-Plan EN PDF (`387,118 B`, `16p`, Floor Plan Page 13) & HI PDF (`3,333,170 B`, `16p`), Delete All Data purge, zero `pageErrors`. (`consoleErrors` showed only `/api/daily-vastu-tip` `404` on static preview & intentional offline `ERR_INTERNET_DISCONNECTED` test.) |
| Visual Inspection via `read_file` | **PASS** | Visually reviewed `vp_mobile_320.png`, `vp_mobile_360.png`, `vp_mobile_390.png`, `mobile_390_report.png`, `pdf_EN_1room_p1.png`, `pdf_EN_8room_p1.png`, `p2.png`, `p8.png`, `p16.png`, `pdf_HI_8room_p1.png`, `p2.png`, `p9.png`, `p18.png`, `pdf_EN_fp_exact_p13.png`, `pdf_HI_floorplan_p13.png`, `pdf_EN_26rooms_p19.png`. |
| Environment Check (`java`, `firebase`, `docker`) | **NOT EXECUTED** | `java: MISSING`, `firebase: MISSING`, `docker: MISSING`, `firebase.json: MISSING` — Emulator tests blocked without host software changes. |

*Evidence Location (outside git repo, uncommitted):* `C:\Users\base\.gemini\antigravity\brain\bfd92838-ab4c-4fea-8b47-159a8b1df1ba\scratch\stage_1_6_evidence\`

---

## K. Remaining Blockers Requiring Owner Approval / Infrastructure Access

1. **Firebase Emulator & Cloud Rule Deployment Blocker (Critical before Paid/Controlled Pilot):** Live Firestore Rules execution (`@firebase/rules-unit-testing`), Google Sign-In persistence testing across real Firebase project credentials, and deploying updated `firestore.rules` could not run on this local host (`java`, `firebase-cli`, and `firebase.json` absent).
2. **Legacy Endpoints & Public Static Assets Quarantine/Removal (Medium–High Brand/Security Risk):** Legacy unauthenticated routes (`api/auth/verify-otp.ts`, `api/auth/google.ts`, `api/copilot/chat.ts`, `api/reports/generate.ts`, etc.) and `public/` assets (`astrovastu.html`, `ai-catalog.json`, consultant photos) still remain in the repo per Stage 1.6 freeze rules and require owner approval before quarantine/removal.
3. **Physical Mobile Device Sensor Check (Low–Medium):** Hardware compass (`deviceorientationabsolute` / `webkitCompassHeading`) was tested via simulated events in desktop Chromium; real physical iOS Safari & Android Chrome magnetic compass calibration remains unverified on physical hardware.
4. **Courses Curriculum Scope & Production Secrets (Owner Decision):** Current repo preserves the 5-tier Vedic Vastu curriculum wording in `VedicVastuCoursesPanel.tsx`; QR cryptographic verification (`/api/vastu/verify`) and production `VASTU_HMAC_SECRET` remain intentionally unimplemented awaiting owner sign-off.

---

## L. Final Release Classification

**Classification:** **Local Release Candidate**

**Justification:** All code, responsive UI defects (`320px–1440px`), PDF watermark layering, EN PDF file-size bloat (`11.0 MB -> 307 KB`), Devanagari HI PDF consistency (`3.60 MB`), all 12 property category flows, Mode B Floor-Plan PNG->PDF embedding, 34-room multi-page pagination stress testing, offline report generation, and local/session storage deletion are **verified locally with zero failing automated or visual checks**. However, because **live Firestore Emulator security rule tests, authenticated Firebase cloud write/read verification, and legacy route/asset cleanup have not been executed or deployed**, the build is NOT classified as Controlled Pilot Ready or Commercial Launch Ready yet.

**Next action paused awaiting explicit owner approval.**
