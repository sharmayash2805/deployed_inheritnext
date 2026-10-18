export const USER_CREDENTIALS = {
  id: "user@inheritnext.io",
  alternateId: "user",
  password: "DemoUser2026!",
  role: "user",
  displayName: "Alex Mercer",
  title: "Standard User Sandbox",
};

// Backwards-compatibility alias
export const RECRUITER_CREDENTIALS = USER_CREDENTIALS;

export const ADMIN_CREDENTIALS = {
  id: "yashrgp@gmail.com",
  alternateId: "admin",
  password: "yash.admin@inheritnext",
  role: "admin",
  displayName: "Yash Sharma",
  title: "Protocol Administrator & Master Console",
};

export const STORAGE_KEY_AUTH_ROLE = "inheritnext_current_role";
export const STORAGE_KEY_AUTH_USER = "inheritnext_current_user";

const NANOS_PER_DAY = 86_400_000_000_000n;

export const getPreseededScenario = (role = "user") => {
  const nowMs = Date.now();
  // 6 days ago so exactly 24 days remaining out of 30 days interval
  const sixDaysAgoNanos = BigInt(nowMs - 6 * 24 * 60 * 60 * 1000) * 1000000n;
  const thirtyDaysNanos = 30n * NANOS_PER_DAY;
  const sevenDaysNanos = 7n * NANOS_PER_DAY;

  const isUser = role === "user" || role === "recruiter";

  const profile = {
    first_name: isUser ? "Alex" : "Yash",
    last_name: isUser ? "Mercer" : "Sharma",
    created_at: (nowMs * 1000000).toString(),
  };

  const vault = {
    owner: { toText: () => (isUser ? "2vxsx-fae-alex-mercer" : "4h7yt-admin-yash-sharma-sovereign-root") },
    created_at: (nowMs * 1000000).toString(),
    status: "Active",
    dms: {
      last_heartbeat: sixDaysAgoNanos.toString(),
      heartbeat_interval: thirtyDaysNanos.toString(),
      grace_period: sevenDaysNanos.toString(),
      pending_since: null,
    },
    recovery_config: null,
    next_asset_id: "4",
  };

  const assets = [
    {
      id: 1,
      name: "ckBTC Sovereign Reserve",
      description: "Mainnet Chain-Key Bitcoin sovereign treasury held under programmable inheritance trust.",
      asset_type: {
        ICRC2Token: {
          ledger_canister: {
            toText: () => "mxzaz-hqaaa-aaaar-qaada-cai",
            toString: () => "mxzaz-hqaaa-aaaar-qaada-cai",
          },
          amount: 25000000n, // 0.25 ckBTC (Satoshis)
        },
      },
      heir_assignment: [
        {
          heir_principal: {
            toText: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
            toString: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
          },
          percentage: 60,
        },
        {
          heir_principal: {
            toText: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
            toString: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
          },
          percentage: 40,
        },
      ],
      created_at: nowMs - 12 * 24 * 60 * 60 * 1000,
    },
    {
      id: 2,
      name: "ICP Ecosystem Treasury",
      description: "Internet Computer utility reserve for smart contract compute cycles, governance, and staking.",
      asset_type: {
        ICRC2Token: {
          ledger_canister: {
            toText: () => "ryjl3-hexac-ancestor-cai",
            toString: () => "ryjl3-hexac-ancestor-cai",
          },
          amount: 500n, // 500 ICP
        },
      },
      heir_assignment: [
        {
          heir_principal: {
            toText: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
            toString: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
          },
          percentage: 50,
        },
        {
          heir_principal: {
            toText: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
            toString: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
          },
          percentage: 50,
        },
      ],
      created_at: nowMs - 8 * 24 * 60 * 60 * 1000,
    },
    {
      id: 3,
      name: "Hardware Enclave Custody Key",
      description: "Sharded threshold cryptographic private key securing hardware enclave multisig accounts.",
      asset_type: {
        ICRC2Token: {
          ledger_canister: {
            toText: () => "ryjl3-hexac-ancestor-cai",
            toString: () => "ryjl3-hexac-ancestor-cai",
          },
          amount: 1n,
        },
      },
      heir_assignment: [
        {
          heir_principal: {
            toText: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
            toString: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
          },
          percentage: 100,
        },
      ],
      created_at: nowMs - 5 * 24 * 60 * 60 * 1000,
    },
  ];

  const heirs = [
    {
      name: "Sophia Vance",
      heir_prin: {
        toText: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
        toString: () => "5v2mx-3qaaa-aaaap-qbfpa-cai",
      },
      allocation_percentage: 60,
    },
    {
      name: "Marcus Vance",
      heir_prin: {
        toText: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
        toString: () => "7ka2y-xaaaa-aaaap-qbgfa-cai",
      },
      allocation_percentage: 40,
    },
  ];

  const auditLogs = [
    {
      id: "1",
      type: "Heartbeat",
      details: "Automated proof-of-life heartbeat confirmed on Internet Computer canister.",
      timestamp: nowMs - 6 * 24 * 60 * 60 * 1000,
    },
    {
      id: "2",
      type: "HeirAdded",
      details: "Designated Marcus Vance with 40% estate allocation.",
      timestamp: nowMs - 8 * 24 * 60 * 60 * 1000,
    },
    {
      id: "3",
      type: "HeirAdded",
      details: "Designated Sophia Vance with 60% estate allocation.",
      timestamp: nowMs - 8 * 24 * 60 * 60 * 1000,
    },
    {
      id: "4",
      type: "AssetCreated",
      details: "Deposited 500 ICP into Ecosystem Treasury.",
      timestamp: nowMs - 8 * 24 * 60 * 60 * 1000,
    },
    {
      id: "5",
      type: "AssetCreated",
      details: "Deposited 25,000,000 Satoshis into ckBTC Sovereign Reserve.",
      timestamp: nowMs - 12 * 24 * 60 * 60 * 1000,
    },
    {
      id: "6",
      type: "VaultCreated",
      details: "Smart contract inheritance vault initialized with 30-day heartbeat schedule.",
      timestamp: nowMs - 14 * 24 * 60 * 60 * 1000,
    },
  ];

  return { profile, vault, assets, heirs, auditLogs };
};

export const validateCredentials = (inputUser, inputPassword) => {
  const cleanUser = (inputUser || "").trim().toLowerCase();
  const cleanPass = (inputPassword || "").trim();

  // 1. Standard User Check
  if (
    (cleanUser === USER_CREDENTIALS.id.toLowerCase() ||
      cleanUser === USER_CREDENTIALS.alternateId.toLowerCase() ||
      cleanUser === "recruiter@inheritnext.io" ||
      cleanUser === "recruiter") &&
    (cleanPass === USER_CREDENTIALS.password || cleanPass === "DemoRecruiter2026!")
  ) {
    return {
      valid: true,
      role: "user",
      credentials: USER_CREDENTIALS,
    };
  }

  // 2. Admin Check
  if (
    (cleanUser === ADMIN_CREDENTIALS.id.toLowerCase() ||
      cleanUser === ADMIN_CREDENTIALS.alternateId.toLowerCase() ||
      cleanUser === "admin@inheritnext.io") &&
    (cleanPass === ADMIN_CREDENTIALS.password || cleanPass === "yash.admin@inheritnext")
  ) {
    return {
      valid: true,
      role: "admin",
      credentials: ADMIN_CREDENTIALS,
    };
  }

  // 3. Reject all other credentials
  return {
    valid: false,
    error:
      "Access Restricted: Only authorized pre-built User credentials or private Admin key can access this platform. Please use the quick-fill button below.",
  };
};

export const applyScenarioToStorage = (role = "user") => {
  const scenario = getPreseededScenario(role);

  // Profile
  localStorage.setItem("inheritnext_mock_profile", JSON.stringify(scenario.profile));

  // Vault
  const serializedVault = {
    ...scenario.vault,
    owner: role === "admin" ? "4h7yt-admin-yash-sharma-sovereign-root" : "2vxsx-fae-alex-mercer",
    created_at: scenario.vault.created_at,
    status: scenario.vault.status,
    dms: scenario.vault.dms,
    next_asset_id: scenario.vault.next_asset_id,
  };
  localStorage.setItem("inheritnext_mock_vault", JSON.stringify(serializedVault));

  // Assets (convert BigInt amounts for JSON serialization)
  const serializedAssets = scenario.assets.map((a) => ({
    ...a,
    asset_type: {
      ICRC2Token: {
        ledger_canister: a.asset_type.ICRC2Token.ledger_canister.toText(),
        amount: a.asset_type.ICRC2Token.amount.toString(),
      },
    },
    heir_assignment: a.heir_assignment.map((h) => ({
      heir_principal: h.heir_principal.toText(),
      percentage: h.percentage,
    })),
  }));
  localStorage.setItem("inheritnext_mock_assets", JSON.stringify(serializedAssets));

  // Heirs
  const serializedHeirs = scenario.heirs.map((h) => ({
    name: h.name,
    heir_prin: h.heir_prin.toText(),
    allocation_percentage: h.allocation_percentage,
  }));
  localStorage.setItem("inheritnext_mock_heirs", JSON.stringify(serializedHeirs));

  // Audit Logs
  localStorage.setItem("inheritnext_mock_audit_log", JSON.stringify(scenario.auditLogs));

  // Current session tracking
  localStorage.setItem(STORAGE_KEY_AUTH_ROLE, role);
  localStorage.setItem(
    STORAGE_KEY_AUTH_USER,
    JSON.stringify(role === "admin" ? ADMIN_CREDENTIALS : USER_CREDENTIALS)
  );

  return scenario;
};
