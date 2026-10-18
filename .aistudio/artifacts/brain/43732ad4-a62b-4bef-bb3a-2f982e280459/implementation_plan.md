# Dual-Role Authentication & Interviewer Admin Suite

A dedicated authentication and evaluation architecture providing a pre-seeded live simulation for recruiters with automatic session reset upon logout, strict credential enforcement, and a private Admin/Interview control panel with canister overrides.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following requirements have been confirmed based on your answers:
> 
> - **Recruiter Experience**: One-click quick-fill button on the login screen with pre-filled Recruiter credentials (`recruiter@inheritnext.io` / `DemoRecruiter2026!`). All other unrecognized credentials will be rejected with a directive to use the demo credentials.
> - **Session Reset on Logout**: When the recruiter logs out, the vault and heir states automatically reset to the pristine defined scenario (2 heirs, ckBTC/ICP assets, healthy Dead Man's Switch).
> - **Private Admin Access**: Admin credentials (`admin@inheritnext.io` / `InheritNext#Admin987!`) are reserved exclusively for you during interviews, unlocking a dedicated **Admin Toolbar** with real-time state overrides, canister network inspection, and live-to-mock toggles.

---

## 1. Overview & Core Concept

InheritNext needs to cater to two distinct audiences:
1. **Recruiters & Evaluators**: Need immediate, friction-free access to evaluate the decentralized inheritance protocol with realistic, pre-populated data (2 beneficiaries, multi-token estate, active dead man's switch timer) without setting up an Internet Computer identity or funding canisters with cycles. Any alterations they make during the session automatically revert on logout.
2. **You (The Engineer / Candidate in Interviews)**: Need an authoritative Admin mode with exclusive credentials that reveals the full architectural overview, allows live switching between simulated local state and mainnet canister bindings, and provides manual state overrides to demonstrate the complete lifecycle to interviewers.

---

## 2. User Experience & Visual Design

### A. Authentication View (`LandingPage.jsx`)
- **Top Notice Card**: Welcoming recruiters and reviewers with a clean, branded badge and an instant **"Load Recruiter Demo Credentials"** quick-fill button.
- **Credential Form**:
  - Email / Username input
  - Password input (with show/hide toggle)
  - **"Sign In as Recruiter"** primary CTA button
  - **"Interviewer / Admin Key Access"** subtle link that reveals the private Admin sign-in modal.
- **Strict Validation Feedback**: If an unregistered email/password combination is submitted, an inline error banner appears: *"Access restricted for demo evaluation. Please use the pre-built Recruiter credentials or click 'Quick-Fill Demo'."*

### B. Recruiter Session & Pre-Seeded Scenario
When logging in as Recruiter:
- **Pre-Seeded Scenario**:
  - **Owner Profile**: `"Alex Mercer"` (Tech Executive & Digital Asset Holder)
  - **Vault Status**: `Active` (Timer set to 30 days, 24 days remaining, healthy state)
  - **Assets Pre-Configured**:
    1. `ckBTC Sovereign Reserve`: 25,000,000 Satoshis (0.25 ckBTC) on Canister `mxzaz-hqaaa-aaaar-qaada-cai`
    2. `ICP Ecosystem Treasury`: 500 ICP on Canister `ryjl3-hexac-ancestor-cai`
    3. `Protocol Multi-Sig Custody Key`: Cryptographic recovery share
  - **Beneficiaries Pre-Configured**:
    1. `Sophia Vance`: 60% estate allocation (Principal `5v2mx-3qaaa-aaaap-qbfpa-cai`)
    2. `Marcus Vance`: 40% estate allocation (Principal `7ka2y-xaaaa-aaaap-qbgfa-cai`)
- **Automated Logout Reset**: Clicking "Sign Out" cleans up temporary localStorage modifications and re-primes the pre-seeded scenario so subsequent evaluations always start from the exact same state.

### C. Admin / Interviewer Mode (`AdminToolbar.jsx`)
When logging in with your private Admin credentials:
- **Floating Top Admin Bar**: A sleek, dark slate floating command strip pinned above the dashboard:
  - **Role View Switcher**: Instant toggle between `Admin Console`, `Owner View`, and `Beneficiary View`.
  - **Switch State Override**: 1-click trigger between `Active (Nominal)`, `Grace Period (Pending Warning)`, and `Released (Executed Transfer)`.
  - **Canister Mode**: Live toggle between `Local/Mock Evaluation Engine` and `IC Mainnet Canister RPC`.
  - **Estate Data Injector**: Add sample assets or reset seed data on demand.
  - **System Architecture Sheet**: Slide-out drawer with canister memory layout, BTreeMap structures, and inter-canister call flow diagrams for interview presentations.

---

## 3. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Authentication Gateway                          │
│                                                                        │
│   ┌───────────────────────────┐      ┌─────────────────────────────┐   │
│   │   Recruiter Quick-Fill    │      │    Private Admin Sign-In    │   │
│   │  recruiter@inheritnext.io │      │    admin@inheritnext.io     │   │
│   │    DemoRecruiter2026!     │      │   InheritNext#Admin987!     │   │
│   └─────────────┬─────────────┘      └──────────────┬──────────────┘   │
└─────────────────┼───────────────────────────────────┼──────────────────┘
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌──────────────────────────────────┐
│     Recruiter Sandbox Session     │ │      Admin / Candidate Mode      │
│                                   │ │                                  │
│ - Pre-seeded Estate (ckBTC, ICP)  │ │ - Full Overview & Admin Toolbar  │
│ - Pre-seeded Heirs (Sophia, Marcus│ │ - Instant State Overrides        │
│ - Dead Man's Switch Active        │ │ - Live / Mock Canister Switcher  │
│ - Auto-Reset on Logout            │ │ - Technical Interview Drawer     │
└───────────────────────────────────┘ └──────────────────────────────────┘
```

### Key Modules & State Governance
1. `src/auth-config.js`:
   - Contains credential definitions, pre-seeded scenario templates, and role validators.
   - Enforces strict matching: only `recruiter@inheritnext.io` (or `recruiter`) and `admin@inheritnext.io` (or `admin`) are permitted.
2. `src/icp-utils.js`:
   - Enhanced with `initRecruiterScenario()` and `resetRecruiterScenario()`.
   - Admin state override functions allowing instant fast-forwarding of heartbeat timers and canister states.
3. `src/components/AdminToolbar.jsx`:
   - Interactive control strip rendered exclusively when logged in as Admin.
4. `src/components/LandingPage.jsx`:
   - Updated with credential cards, one-click quick-fill, and error validation dialogs.
