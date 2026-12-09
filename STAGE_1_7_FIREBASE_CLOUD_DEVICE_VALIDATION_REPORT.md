# STAGE 1.7 — VASTUVEDA AI FIREBASE, CLOUD SYNC, COMPASS & DEVICE VALIDATION REPORT

**Repository:** `c:\Users\base\Desktop\vedic`  
**Target Brand:** **VastuVeda AI — Vedic Wisdom** (`https://vedic-wisdom-coral.vercel.app` / `https://www.vedicwisdom.world`)  
**Date:** 2026-12-09  
**Classification:** **Local Release Candidate**

---

## A. Environment Readiness

| Component | Verified Status / Version | Source / Location |
|---|---|---|
| **Node.js & npm** | `node v22.14.0` (`C:\Users\base\nodejs\node.exe`), `npm` (`npm.ps1`) | Host PATH |
| **Firebase Web SDK** | `firebase: ^13.1.0` | [package.json](file:///c:/Users/base/Desktop/vedic/package.json#L25) |
| **Firebase Project Config** | `projectId: "geminiastro-b043e"`, `authDomain: "geminiastro-b043e.firebaseapp.com"` | [src/services/firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L32-L40) |
| **Firestore Security Rules** | Updated schema rules in local repo (`289` lines); **NOT deployed** to production | [firestore.rules](file:///c:/Users/base/Desktop/vedic/firestore.rules#L1-L289) |
| **Firebase Authentication Setup** | `GoogleAuthProvider` (`prompt: 'select_account'`) using `signInWithPopup` with mobile fallback to `signInWithRedirect` + `checkGoogleRedirectResult`, plus `onAuthStateChanged` session listener and local `AuthContext` WhatsApp/Email profile fallback (`auth.currentUser == null`) | [src/services/firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L82-L137), [src/context/AuthContext.tsx](file:///c:/Users/base/Desktop/vedic/src/context/AuthContext.tsx#L149-L245) |
| **Existing Automated Test Scripts** | Local Stage 1.5–1.7 verification scripts in scratch evidence folder (`audit_verify.mts`, `stage1_6_e2e.mjs`, `stage1_7_compass_sync_test.mjs`, repeatable `firestore_rules_suite.test.mjs`) | Scratch directory |

---

## B. Firebase Emulator Setup Status

- **Can local Firestore Emulator run without system-level installation?** **No.**
  - While `@firebase/rules-unit-testing` and `firebase-tools` can be installed as project-local npm `devDependencies`, the Firebase Firestore Emulator executes on a **JVM (`java`) binary**. Neither Java JRE nor `firebase` CLI nor Docker is installed on this Windows host, and machine-level installations are prohibited without explicit approval.
- **Exact Host Blockers Observed:**
  - `java`: **MISSING**
  - `firebase`: **MISSING**
  - `docker`: **MISSING**
  - `firebase.json` / `.firebaserc`: **MISSING** from repository root
  - `@firebase/rules-unit-testing`: **NOT INSTALLED** in `package.json`
- **Minimum Required Software to Unlock Live Emulator Execution:**
  1. System-level **Java JRE 11+ (recommended Java 17 or 21 LTS)**.
  2. Project-local `devDependencies`: `firebase-tools` (`^13+`) and `@firebase/rules-unit-testing` (`^3+` or version compatible with `firebase@^13.1.0`).
  3. Root `firebase.json` configuring `{ "firestore": { "rules": "firestore.rules" }, "emulators": { "firestore": { "port": 8080 } } }`.
- **Execution Command Once Prerequisites Are Approved & Installed:**
  - Repeatable 11-scenario test suite prepared at:
    `C:\Users\base\.gemini\antigravity\brain\bfd92838-ab4c-4fea-8b47-159a8b1df1ba\scratch\firestore_rules_suite.test.mjs`
  - Run via: `npx firebase emulators:exec --only firestore "node firestore_rules_suite.test.mjs"`
- Production `firestore.rules` were **NOT** deployed or modified.

---

## C. Firestore Rules Test Matrix

Live execution against Firestore Emulator is **NOT EXECUTED** due to the missing Java/Firebase CLI prerequisites in Section B. Static alignment against [firestore.rules](file:///c:/Users/base/Desktop/vedic/firestore.rules) is cross-referenced below:

| # | Scenario | Live Emulator Result | Rule Clause Inspected |
|---|---|---|---|
| 1 | User A can create their own report | **NOT EXECUTED** | `allow create: if isOwner(userId) && isValidReport(request.resource.data);` ([L265](file:///c:/Users/base/Desktop/vedic/firestore.rules#L265)) |
| 2 | User A can read their own report | **NOT EXECUTED** | `allow read: if isOwner(userId);` ([L264](file:///c:/Users/base/Desktop/vedic/firestore.rules#L264)) |
| 3 | User A can update their own report | **NOT EXECUTED** | `allow update: if isOwner(userId) && isValidReport(...) && areImmutableFieldsUnchanged(['reportId', 'createdAt']);` ([L266-L268](file:///c:/Users/base/Desktop/vedic/firestore.rules#L266-L268)) *(Note: `flushPendingReports`/`saveVastuReportToFirestore` pass `createdAt: serverTimestamp()` on `setDoc`; existing same-ID docs would need update-safe merge to preserve `createdAt`.)* |
| 4 | User A cannot read User B's report | **NOT EXECUTED** | `isOwner(userId)` requires `request.auth.uid == userId` ([L70-L72](file:///c:/Users/base/Desktop/vedic/firestore.rules#L70-L72)) |
| 5 | User A cannot update User B's report | **NOT EXECUTED** | `isOwner(userId)` blocks cross-UID writes ([L266](file:///c:/Users/base/Desktop/vedic/firestore.rules#L266)) |
| 6 | Unauthenticated users cannot access private reports | **NOT EXECUTED** | `isAuthenticated()` checks `request.auth != null`; root match denies all else ([L65-L67](file:///c:/Users/base/Desktop/vedic/firestore.rules#L65-L67), [L285-L287](file:///c:/Users/base/Desktop/vedic/firestore.rules#L285-L287)) |
| 7 | Invalid report fields are rejected | **NOT EXECUTED** | `hasOnlyAllowedFields([...])`, `overallScore` `0..100` ([L147-L179](file:///c:/Users/base/Desktop/vedic/firestore.rules#L147-L179)) |
| 8 | Oversized payloads are rejected | **NOT EXECUTED** | `floorPlanImageUrl <= 500000`, `summaryEn/Hi <= 5000`, `balanced/attention/defectItems <= 200` ([L182-L195](file:///c:/Users/base/Desktop/vedic/firestore.rules#L182-L195)) + client `480,000` char image strip ([firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L162-L164)) |
| 9 | All 7 newly added report fields validated | **NOT EXECUTED** | `clientName (<=140)`, `entranceEvaluations (list<=50)`, `plotGeometry (map<=30)`, `zone16Breakdown (list<=16)`, `panchtatvaBalance (list<=10)`, `topTakeawaysEn (list<=10)`, `topTakeawaysHi (list<=10)` ([L149-L193](file:///c:/Users/base/Desktop/vedic/firestore.rules#L149-L193)) |
| 10 | Existing valid report structures remain compatible | **NOT EXECUTED** | Only `reportId`, `overallScore`, `mode` are required; all other fields use optional guards ([L146](file:///c:/Users/base/Desktop/vedic/firestore.rules#L146)) |
| 11 | User deletion follows intended ownership rules | **NOT EXECUTED** | `allow delete: if isOwner(userId);` ([L269](file:///c:/Users/base/Desktop/vedic/firestore.rules#L269)) |

---

## D. Authentication Test Matrix

| Auth Flow | Code Review Findings | Execution Result | Notes |
|---|---|---|---|
| **Google Sign-In (`loginWithFirebaseGoogle`)** | Uses fresh `GoogleAuthProvider` (`prompt: 'select_account'`), attempts `signInWithPopup`, automatically falls back to `signInWithRedirect` on mobile popup blocks/errors, and consumes result on boot via `checkGoogleRedirectResult` + `onAuthStateChanged`. | **NOT EXECUTED** (interactive OAuth test credentials unavailable) | Source verified in [firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L82-L123) and [AuthContext.tsx](file:///c:/Users/base/Desktop/vedic/src/context/AuthContext.tsx#L149-L222). |
| **User Profile Creation (`applyFirebaseUser`)** | Maps `fbUser.uid`, `displayName`, `email`, `photoURL` into `UserProfile` (`VW-GGL-...`), stored in `sessionStorage` (`vedic_wisdom_session_user`) and `localStorage` (`vedic_wisdom_remembered_user`). | **NOT EXECUTED** (no live Firebase user session) | Fallback `loginWithGoogle` / `completePhoneVerification` in [AuthContext.tsx](file:///c:/Users/base/Desktop/vedic/src/context/AuthContext.tsx#L225-L336) creates local-only profiles where `auth.currentUser` remains `null`. |
| **Logout & Session / Inactivity Handling** | Tab close purges `sessionStorage`; `useAutoLogout` clears session after inactivity; `logoutFromFirebase()` signs out Firebase Auth SDK; `Delete All My Data` calls `deleteAllUserData` + `signOut(auth)`. | **PASS (local purge in UI E2E)** / Firebase live sign-out **NOT EXECUTED** | `stage1_6_e2e.mjs` confirmed `0` keys remain in `localStorage` and `sessionStorage` after Delete All Data. |
| **User A vs User B Auth Isolation** | Enforced by Firestore security rules (`isOwner(userId)`), keyed in localStorage by `vw_saved_reports_${uid}`. | **NOT EXECUTED** (requires two authenticated Firebase sessions / Emulator) | — |

---

## E. Cloud Persistence, Offline Sync & Compass Accuracy Results

### 1. Cloud Persistence & Offline-to-Online Synchronization
- **Anonymous / Unauthenticated Offline Generation (`stage1_6_e2e.mjs`):** **PASS** — With `context.setOffline(true)`, tagging `8` Home zones and generating both on-screen report and real PDFs succeeded cleanly without error.
- **Session Reload Persistence (`stage1_6_e2e.mjs`):** **PASS** — Draft `clientName`, `plotShape`, `doorWidthMode`, and step state (`vw_audit_draft_state` in `sessionStorage`) survived full `page.reload()`.
- **Live Cloud Firestore Write / Retrieval / Update / Delete / Offline Queue Flush (`6-step sync`):** **NOT EXECUTED** (requires authenticated Firebase session + Firestore access/Emulator).
- **Static Sync Review Observations ([src/services/firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L171-L293) & [SimplifiedVastuChecker.tsx](file:///c:/Users/base/Desktop/vedic/src/components/home/SimplifiedVastuChecker.tsx#L413-L420)):**
  - `saveVastuReportToFirestore(uid, report)` safely checks `auth.currentUser?.uid === uid`, recursively strips `undefined`, omits `floorPlanImageUrl > 480_000` chars, uses exponential backoff (`400ms`, `1200ms`, `2800ms`), and writes deterministically to `/users/{uid}/reports/{reportId}` via `setDoc(...)` so offline queue flushes do not duplicate new reports by ID.
  - Both on mount and via `window.addEventListener('online', ...)` in `SimplifiedVastuChecker`, `flushPendingReports(user.id)` flushes queued `vw_pending_sync_reports`.
  - **Gap identified (static):** Writing an *updated* report over an existing `reportId` via `setDoc(..., { createdAt: serverTimestamp() })` would collide with `areImmutableFieldsUnchanged(['reportId', 'createdAt'])` in `firestore.rules` (safe for fresh reports because each report gets a fresh `VW-...` ID). Also note `window.addEventListener('online')` inside `firebase.ts` drains IndexedDB `'leads'`, while report pending queue flush is mounted inside `SimplifiedVastuChecker`.

### 2. Compass Accuracy Audit & Fixes Applied (`compass accuration bhi dekhna`)
During detailed inspection of [SimplifiedVastuChecker.tsx](file:///c:/Users/base/Desktop/vedic/src/components/home/SimplifiedVastuChecker.tsx#L440-L636), **three reproducible compass accuracy defects** were discovered and fixed (plus one mode UI note documented):

1. **Defect Fixed — Unseeded Circular Filter Lag & `180°` Opposite-Vector Cancellation:**
   - *Before:* `sinSmoothRef` & `cosSmoothRef` initialized to `(0, 1)` (`0° North`) with `alpha = 0.03` smoothing. Facing **South (`180°`)** caused initial opposite-vector cancellation and `>1.5s` delay sitting near `0°` before converging.
   - *Fix:* Added `hasSeededFilterRef` so the first valid sample immediately seeds `sinSmoothRef`, `cosSmoothRef`, `displayedHeadingRef`, and `liveHeading` before `alpha = 0.03` oil damping takes over.
   - *Verified (`stage1_7_compass_sync_test.mjs`):* **PASS** — Simulated `deviceorientationabsolute` (`alpha = 180`) snapped immediately to **`180° South`** cleanly; simulated `webkitCompassHeading` **`359° ↔ 1°`** wraparound averaged to **`358°`** (`2°` from North, zero `180°` inversion).
2. **Defect Fixed — Orientation Listener Teardown Mid-2-Second Lock Capture:**
   - *Before:* `isCapturingLock` sat inside the compass listener `useEffect` dependency array (`[isSensorActive, isFrozen, isCapturingLock]`), tearing down & re-attaching `deviceorientationabsolute` / `deviceorientation` and restarting the `1100ms` interval at the exact moment the user tapped `"Lock Direction"`.
   - *Fix:* Replaced dependency with `isCapturingLockRef`, keeping sensor streams uninterrupted during 2-second circular averaging.
   - *Verified (`stage1_7_compass_sync_test.mjs`):* **PASS** — 2-second `"Lock Direction"` completed cleanly (`LOCKED` at `235°` SW under simulated movement).
3. **Defect Fixed — Silent Relative Gyroscope (`e.absolute === false`) Treating Arbitrary Yaw as Magnetic North:**
   - *Before:* When non-absolute `deviceorientation` fired without `webkitCompassHeading` or `e.absolute === true`, the filter converted raw `alpha` as if `0°` equaled Magnetic North with no warning.
   - *Fix:* Tracked `hasAbsoluteSensorRef` and added `isRelativeSensorOnly` state: if only non-absolute `deviceorientation` events fire for `1.5s` without an absolute sensor event, an explicit bilingual warning appears prompting use of the Manual Dial / verified reference.
   - *Verified (`stage1_7_compass_sync_test.mjs`):* **PASS** — Simulated relative-only event displayed `"Warning: Relative motion sensor only (not North-referenced)..."` after `1.5s`.
4. **Honest Mode Observation (Unchanged per Feature Freeze):** `step1-lock` UI currently provides **Slow Compass** (`1100ms` sensor / 3.5s stall watchdog -> **Manual Dial** slider) and `"Mode B: Upload Map / Floor Plan"` (with manual North rotation). Hero/Manual copy mentioning separate `Quick Facing` and `Satellite Rooftop View` tabs remains a UI parity gap for future stages (no UI redesign added in Stage 1.7 per rules). Mode B center-bearing formula (`Math.atan2(dx, -dy) - northAngle`) in [FloorPlanVastuAnalyzer.tsx](file:///c:/Users/base/Desktop/vedic/src/components/home/FloorPlanVastuAnalyzer.tsx#L169-L170) was inspected and confirmed mathematically sound (`0°` top, clockwise `+90°` right).

*Disclaimer: All compass checks in Stage 1.7 were **simulated `DeviceOrientationEvent` tests** in desktop Chromium/Edge; **zero physical Android/iPhone hardware tests** have been run.*

---

## F. Physical Mobile Device Validation Checklist (Owner Manual Protocol)

*Status of Physical Hardware Tests: **NOT EXECUTED** (requires physical Android phone and physical iPhone).*  
Execute each step physically on a real handheld device before Controlled Pilot launch:

| # | Device / Scenario | Exact Step for Owner | Expected Pass Criteria | Status |
|---|---|---|---|---|
| 1 | **iPhone Safari — Permission Prompt** | Open `https://...` in Safari over HTTPS -> tap `Start Free Vastu Check` -> respond to Motion & Orientation popup (`Allow`). | `DeviceOrientationEvent.requestPermission()` resolves `'granted'`; tapping `Deny` falls back cleanly to Manual Dial with error message. | **NOT EXECUTED** |
| 2 | **iPhone Safari — `webkitCompassHeading` vs Physical Reference** | Stand outdoors facing true known East (`90°`) with iPhone held upright in portrait -> compare app `°` against Apple Compass / calibrated physical compass. | App reads `90° ± 8°` steadily with `1100ms` damped updates and `4°` dead-band (no erratic needle jitter). | **NOT EXECUTED** |
| 3 | **Android Chrome — `deviceorientationabsolute`** | Stand outdoors facing true known South (`180°`) and North (`0°`/`359°`) -> verify `(360 - e.alpha)` + `1100ms` damping. | App snaps cleanly to `~180°` (no stuck `0°`) and crosses `359° ↔ 1°` smoothly via NNE/NNW without swinging through `180°`. | **NOT EXECUTED** |
| 4 | **Android & iOS — Screen Orientation Check** | Rotate phone `90°` landscape while holding screen top pointed at the same wall (`screen.orientation.angle`). Verify if reading stays consistent or shifts `90°` (especially on iOS `webkitCompassHeading` where OS versions vary). | Heading matches physical pointing edge of the phone screen (`±10°`). Report any iOS landscape `90°` offset immediately. | **NOT EXECUTED** |
| 5 | **Relative-Only Device Behavior** | Test on a budget device lacking a magnetometer or with compass sensor blocked. | Either `3.5s` watchdog switches to Manual Dial OR `Relative motion sensor only` warning appears within `1.5s`. | **NOT EXECUTED** |
| 6 | **Magnetic Interference Recovery** | Hold phone near laptop speaker/MagSafe magnet, observe deflection -> move `1.5m` away in clear air & perform figure-8 motion. | Needle recovers after figure-8 recalibration; True North vs Magnetic North disclaimer remains clearly visible below Step 1 CTA. | **NOT EXECUTED** |
| 7 | **Manual Calibration Slider** | Toggle `Manual Dial`, drag slider to `42°` -> lock. | Dial, sticky header degree pill, and Step 2 tags record exact `42° NE`. | **NOT EXECUTED** |
| 8 | **GPS / Location Clarification** | Check browser permission prompts during audit. | App uses **zero** GPS/Geolocation calls (`navigator.geolocation` not used); Satellite Rooftop View telemetry check stays Manual/Compass-driven unless map SDK added later. | **VERIFIED IN CODE** |
| 9 | **`Lock Center & Start Walk` + `2s Lock Direction`** | In Step 1 tap `Lock Center & Start Walk` -> in Step 2 stand at Main Entrance -> tap `Lock Direction` and hold steady `2s`. | Button shows `0% -> 100%` -> emerald `LOCKED` badge; tapping `Entrance` records the averaged degree cleanly across Step 3 `32-Pada` card. | **NOT EXECUTED (Physical)** |

---

## G. Legacy API Security Matrix

| Endpoint | Used by VastuVeda AI? | Publicly Reachable? | Auth Required? | Exposes Sensitive Data? | Legacy Astro / Consult Copy? | Rate Limiting? | CORS Restrictions? | Safe to Retain? | Recommended Future Action |
|---|---|---|---|---|---|---|---|---|---|
| `/api/vastu/evaluate` ([evaluate.ts](file:///c:/Users/base/Desktop/vedic/api/vastu/evaluate.ts)) | **Yes** (called optionally in [SimplifiedVastuChecker](file:///c:/Users/base/Desktop/vedic/src/components/home/SimplifiedVastuChecker.tsx#L725)) | Yes (`POST`) | No | No (stateless math + HMAC digest; uses fallback salt if `VASTU_HMAC_SECRET` unset) | No | **Yes** (`60 req/min/IP` in-memory + `64KB` limit) | None (`no wildcard *`) | **Yes** (set `VASTU_HMAC_SECRET` in Vercel env) | Enforce `VASTU_HMAC_SECRET` in prod; consider Firebase Auth token check for SaaS tier. |
| `/api/health` ([health.ts](file:///c:/Users/base/Desktop/vedic/api/health.ts)) | Yes (heartbeat monitor) | Yes (`GET/HEAD`) | No | Low (returns `Vedic Wisdom – AI Vastu Pro` & check status) | Minimal (`AI Vastu Pro` branding string) | No | None | **Yes** | Align service string to `VastuVeda AI — Vedic Wisdom`. |
| `/api/daily-vastu-tip` ([daily-vastu-tip.ts](file:///c:/Users/base/Desktop/vedic/api/daily-vastu-tip.ts)) | Referenced in Daily Tip component | Yes (`GET`) | No | No (static weekly tip array) | Minimal (remedy phrases) | No | None | **Yes** | Safe read-only endpoint; align wording with pure Vastu Samagri policy if retained. |
| `/api/create-order` ([create-order.ts](file:///c:/Users/base/Desktop/vedic/api/create-order.ts)) | **No** (`src/services/razorpay.ts` unused in active Pure Vastu build) | Yes (`POST`) | **No** | No secrets (fails closed `503` without Razorpay env) | No | No | **Wildcard `*`** (`Access-Control-Allow-Origin: *`) | **No (Legacy Payment)** | **Quarantine/delete** if payments unused; if kept for SaaS, require Firebase ID token & restrict CORS. |
| `/api/verify-payment` ([verify-payment.ts](file:///c:/Users/base/Desktop/vedic/api/verify-payment.ts)) | **No** (legacy checkout helper) | Yes (`POST`) | **No** | No secrets (fails closed `503` without secret; uses `timingSafeEqual`) | No | No | **Wildcard `*`** | **No (Legacy Payment)** | **Quarantine/delete** if payments unused; bind verified payments to authenticated `uid` if kept. |
| `/api/auth/verify-otp` ([verify-otp.ts](file:///c:/Users/base/Desktop/vedic/api/auth/verify-otp.ts)) | **No** (mock stub) | Yes (`POST`) | **NO — accepts ANY 6-digit OTP** (`inputCode.length === 6`) and returns `Enterprise VIP` profile | High auth bypass mock risk | Legacy membership fields (`@vedicwisdom.org`) | No | **Wildcard `*`** | **NO (CRITICAL)** | **Immediate delete/quarantine upon owner approval.** |
| `/api/auth/send-otp` ([send-otp.ts](file:///c:/Users/base/Desktop/vedic/api/auth/send-otp.ts)) | **No** | Yes (`POST`) | No | Masks phone/email stub | No | No | **Wildcard `*`** | **NO** | **Delete/quarantine upon owner approval.** |
| `/api/auth/google` ([google.ts](file:///c:/Users/base/Desktop/vedic/api/auth/google.ts)) | **No** (active app uses Firebase Auth SDK) | Yes (`POST`) | **Flawed — falls back to client-submitted `profile` if `tokeninfo` check fails** | High token-spoofing risk | Minimal | No | **Wildcard `*`** | **NO (CRITICAL)** | **Immediate delete/quarantine upon owner approval.** |
| `/api/copilot/chat` ([chat.ts](file:///c:/Users/base/Desktop/vedic/api/copilot/chat.ts)) | **No** (active `App.tsx` omits `AstroCopilot` & `GeminiPromptSection`) | Yes (`POST`) | **No** (exposes server `GEMINI_API_KEY` quota) | Personal names (`Sandeep K. Tripathi`, `Ravindra Pathak`) | **Yes** (Astro-Vastu, KP Astrology, Consultation) | No | **Wildcard `*`** | **NO (HIGH)** | **Delete/quarantine upon owner approval** (quota abuse + off-brand content). |
| `/api/reports/generate` ([generate.ts](file:///c:/Users/base/Desktop/vedic/api/reports/generate.ts)) | **No** (`ReportForm.tsx` unused in `App.tsx`) | Yes (`POST`) | **No** (exposes `GEMINI_API_KEY` quota) | Personal names | **Yes** (Kundli, KP Astrology) | No | **Wildcard `*`** | **NO (HIGH)** | **Delete/quarantine upon owner approval.** |
| `/api/intake/layout-review` ([layout-review.ts](file:///c:/Users/base/Desktop/vedic/api/intake/layout-review.ts)) | **No** (`FloorPlanUploadWizard` unused) | Yes | No | Low | Consult intake | No | **Wildcard `*`** | **No (Legacy)** | **Delete/quarantine upon owner approval.** |
| `/api/geo/search` ([geo/search.ts](file:///c:/Users/base/Desktop/vedic/api/geo/search.ts)) | **No** (birthplace search) | Yes (`GET`) | No | Proxies Nominatim OSM | Legacy Kundli birthplace lookup | No | **Wildcard `*`** | **No (Legacy)** | **Delete/quarantine upon owner approval.** |

---

## H. Public Asset Exposure Inventory & Quarantine Plan

| Public Path | Current Exposure & Contents | Brand / Security Risk | Quarantine Action Recommended (Awaiting Owner Approval) |
|---|---|---|---|
| `/astrovastu.html` (`public/astrovastu.html`) | Publicly reachable HTML page (`AstroVastu AI Pro \| Enterprise AI Vedic Astrology & Energy Vastu Suite`, KP Sub-Lord copy) | **Medium** — Violates Pure Vastu / zero-Astrology branding rule | Delete or return `410 Gone` redirect to `/` |
| `/ai-catalog.json` (`public/ai-catalog.json`) | Public JSON exposing `founders: ["Ravindra Pathak", "Sandeep K. Tripathi"]`, `+91 90094 48601`, `ask.vedicwisdom@gmail.com`, Kundli/Panchang catalog, old domain `vedic-wisdom-ant.vercel.app` | **Medium–High** — Violates no-personal-names & `+91 9039757766` branding rules | Replace with VastuVeda AI schema or quarantine/remove |
| `/llms.txt` & `/llms-full.txt` (`public/llms*.txt`) | Public LLM crawler guides naming `Sandeep K. Tripathi`, `Ravindra Pathak`, `KP Astrology`, `consultations`, `+91 90094 48601` | **Medium–High** — Leaks excluded names/phone/consultation copy to AI indexers | Rewrite strictly for VastuVeda AI (`+91 9039757766`) or remove |
| Legacy Consultant Photos (`public/assets/ravi-kumar-nigam.jpg`, `ravindra-pathak.jpg`, `sandeep-tripathi-consultant.png`, `sandeep-tripathi.jpg`, `public/images/sandeep-tripathi.jpg`) | Publicly fetchable binary image assets under `/assets/` and `/images/` | **Medium** — Personal portrait exposure & filename contains `consultant` / personal names | Quarantine out of `public/` & remove unused JSX imports in unmounted legacy components |
| `/manifest.json`, `/sw.js`, `/robots.txt`, `/sitemap.xml` | Active PWA manifest (`VastuVeda AI`), service worker (`vedic-wisdom-v2`), crawlers (`vedicwisdom.world`) | **Low** | Retain; ensure consistent domain metadata (`vedic-wisdom-coral.vercel.app` vs `vedicwisdom.world`) |

*All files above remain untouched in Stage 1.7 per strict owner approval rules.*

---

## I. Customer Data Privacy Review

| Storage / Channel | What Is Stored | Exposure Risk Assessment | Action / Finding |
|---|---|---|---|
| **Firestore (`/users/{uid}/reports/{reportId}`)** | Complete report payload (`clientName`, `entranceEvaluations`, `plotGeometry`, optional `floorPlanImageUrl`, zone diagnostics) | Strictly scoped to `request.auth.uid == userId` in updated [firestore.rules](file:///c:/Users/base/Desktop/vedic/firestore.rules); unauthenticated reads/writes blocked (`allow read, write: if false`). | **Pending:** Deploy `firestore.rules` and run Emulator suite after approval. |
| **Firestore (`/leads/{leadId}` & `/daily_vastu_subscribers/{id}`)** | Client WhatsApp number, `fullName`, `reportId`, `uid` (`/leads`); phone + language (`/daily_vastu_subscribers`) | Read/update/delete denied publicly (`allow read, update, delete: if false`); only authenticated create matching `request.auth.uid == data.uid` allowed for `/leads`. | Low external exposure; verify console rules deployment. |
| **`sessionStorage`** | `vedic_wisdom_session_user` (user session profile), `vw_audit_draft_state` (Client Name, plot dimensions, shape, door width, tagged angles, energy readings) | Tab-scoped; wiped automatically on tab close AND by `Delete All My Data` (`0` keys verified). | **Safe.** |
| **`localStorage`** | `vw_saved_reports_${uid}`, `vw_pending_sync_reports`, `vw_local_leads`, `vw_theme`, `vw_lang`, `vw_cookie_consent_v1`, plus **`vedic_wisdom_remembered_user`** & `vedic_recent_gmail_user` (`AuthContext.tsx` lines 108–112) | Device-local only; `Delete All My Data` calls `localStorage.clear()` (`0` keys verified). **Observation:** `AuthContext` still attaches legacy placeholder birth defaults (`dob`, `tob`, `pob`: `'Bhopal, MP, India'`) onto `UserProfile` saved to `vedic_wisdom_remembered_user` / `sessionStorage`. | Recommend trimming unused birth/kundli fields from `UserProfile` in future Stage 2 cleanup. |
| **IndexedDB (`vw_resilient_sync_db`)** | `pending_ops` queued offline WhatsApp leads ([resilientSyncAgent.ts](file:///c:/Users/base/Desktop/vedic/src/utils/resilientSyncAgent.ts)) | Drained on `'online'` and deleted by `deleteAllUserData`. | **Safe.** |
| **Floor-Plan Images** | Mode B canvas composited JPEG (`max 1000px` wide) in memory & report payload | Client-side only unless user is Firebase-authenticated; payloads `> 480,000` chars are automatically stripped before Firestore write ([firebase.ts](file:///c:/Users/base/Desktop/vedic/src/services/firebase.ts#L162-L164)); PDF embeds locally without uploading image to any 3rd-party URL. | **Safe (no public URL leak).** |
| **PDF Client Details & QR Reference** | `Prepared For: [Client Name]` inside downloaded PDF; Page 1 QR encodes `?report=${reportId}&score=${score}&mode=${mode}` | Zero PII (`clientName`, address, rooms, floor plan URL, auth tokens) inside QR URL; QR caption cleanly states `REPORT REFERENCE`. | **Safe.** |

---

## J. Post-Edit Regression Test Results

All checks below were re-executed **after** applying the Stage 1.7 compass accuracy fixes in [SimplifiedVastuChecker.tsx](file:///c:/Users/base/Desktop/vedic/src/components/home/SimplifiedVastuChecker.tsx):

| Check / Suite | Command | Outcome | Observed Metrics |
|---|---|---|---|
| **TypeScript Type Check** | `npm run lint` (`tsc --noEmit`) | **PASS** (exit `0`) | `0` errors |
| **Production Bundle** | `npm run build` (`vite build`) | **PASS** (exit `0`) | `1955` modules compiled (`11.64s`) |
| **Unit, Math, 12-Category & API Fail-Closed Audit** | `npx tsx audit_verify.mts` | **PASS** (`9 passed, 0 failed`) | Verified plot geometry, `360/0` Pada wrap + 8ft gate, all 12 categories + `sal_reception`, 0/1 room safety, SVG XML validity, `/api/vastu/evaluate` (`405/200/400`), Razorpay `503`. |
| **Simulated Compass Accuracy Suite** | `node stage1_7_compass_sync_test.mjs` | **PASS** (`4 passed, 0 failed`) | First-sample `180° S` seeding; `359° ↔ 1°` `webkitCompassHeading` wraparound -> `358°`; `2s Lock Direction` stability -> `235°`; relative-only non-absolute warning displayed at `1.5s`. |
| **Full Playwright E2E + PDF Regression** | `node stage1_6_e2e.mjs` (against `vite preview` `:4173`) | **PASS** (`20 passed, 0 failed`) | Responsive (`320–1440px`, `waOverlapsNav=false`), reload persistence, `0`-room guard, `1`-room (`15p`, `313,965 B`), all `12` UI categories (EN & HI), offline `8`-room, `8`-room EN PDF (`16p`, `314,686 B`), `8`-room HI PDF (`18p`, `3,773,961 B`), `25+` rooms (`19p`, `336,319 B`), Mode B Floor Plan EN (`16p`, `387,096 B`) & HI (`16p`, `3,332,950 B`), `Delete All Data` (`0` local/session keys), zero `pageErrors`. |
| **Firestore Emulator Rules Suite (11 Cases)** | `firestore_rules_suite.test.mjs` | **NOT EXECUTED** | Blocked (`java`, `firebase` CLI, `docker`, `firebase.json` absent). |

---

## K. Modified Files (Stage 1.7 + Uncommitted Release Candidate Summary)

### Stage 1.7 Code Modification
- **`src/components/home/SimplifiedVastuChecker.tsx`**: Fixed 3 reproducible compass accuracy defects discovered during compass audit:
  1. Added `hasSeededFilterRef` to seed `sinSmoothRef` / `cosSmoothRef` / `liveHeading` immediately on the first valid sensor sample (eliminates `0°`-origin drag & `180°` opposite-vector cancellation).
  2. Added `isCapturingLockRef` to remove `isCapturingLock` from listener `useEffect` dependencies (stops tearing down orientation listeners mid-2-second Lock capture).
  3. Added `isRelativeSensorOnly` state & UI notice alerting users when a browser provides only non-absolute `deviceorientation` (`e.absolute !== true` and no `webkitCompassHeading`) for `1.5s`.

*(Preserved all 12 prior uncommitted Stage 1 / 1.5 / 1.6 stabilization files cleanly: `api/create-order.ts`, `api/vastu/evaluate.ts`, `api/verify-payment.ts`, `firestore.rules`, `src/services/firebase.ts`, `src/data/vastuCatalog12.ts`, `src/data/comprehensiveVastuEngine.ts`, `src/utils/vastuChartSvgStrings.ts`, `src/components/legal/UserManualModal.tsx`, `src/components/common/FloatingWhatsAppButton.tsx`, `src/components/Header.tsx`, `src/utils/generateComprehensivePdf.ts`.)*

---

## L. Remaining Blockers Requiring Owner Approval

1. **Firebase Emulator & Live Cloud Auth/Sync Execution:** Approval to install/use Java JRE 17+, `firebase-tools`, and `@firebase/rules-unit-testing` (plus test Firebase account credentials) to execute the 11-scenario `firestore_rules_suite.test.mjs`, verify live Google Sign-In + cross-user isolation + offline-to-online Firestore sync, and deploy `firestore.rules`.
2. **Legacy API Endpoints & Public Assets Quarantine/Deletion:** Explicit approval to delete or disable legacy mock auth (`api/auth/verify-otp.ts`, `api/auth/send-otp.ts`, `api/auth/google.ts`), unauthenticated Astro LLM endpoints (`api/copilot/chat.ts`, `api/reports/generate.ts`), unused intake/geo/payment stubs, and off-brand public assets (`public/astrovastu.html`, `public/ai-catalog.json`, `public/llms*.txt`, personal photos).
3. **Physical Mobile Hardware Compass Verification:** Owner execution of Section F checklist on real Android Chrome and iPhone Safari hardware (particularly landscape screen-orientation checks on iOS `webkitCompassHeading`).
4. **Hero / Manual Mode Copy Parity:** Decision on whether Stage 2 should implement dedicated `Quick Facing` and `Satellite Rooftop` map tabs inside `step1-lock` or update marketing copy to match the active `Slow Compass + Manual Dial + Floor Plan` workflow.

---

## M. Final Release Classification

**Classification:** **Local Release Candidate**

**Justification:** Client-side engine calculations, compass signal processing (simulated), responsive UI (`320–1440px`), optimized bilingual EN/HI PDF generation (with Floor-Plan embedding & 25+ room pagination), local offline report generation, and local data deletion are all verified cleanly (`npm run lint`, `npm run build`, `9/9` unit/API audit checks, `4/4` simulated compass checks, `20/20` Playwright E2E checks). However, **Firestore Emulator rule verification, live authenticated Firebase cloud persistence/sync, legacy high-risk `/api/*` endpoint removal, and physical iOS/Android hardware compass tests remain UNEXECUTED / UNDEPLOYED**, preventing promotion to *Firebase Verified Candidate*, *Controlled Pilot Ready*, or *Commercial Launch Ready*.

**Execution paused cleanly awaiting explicit owner approval.**
