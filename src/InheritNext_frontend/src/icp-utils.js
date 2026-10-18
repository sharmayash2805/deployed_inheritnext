import { HttpAgent } from "@icp-sdk/core/agent";
import { createActor } from "./icp-declarations/InheritNext_backend/InheritNext_backend";
import { applyScenarioToStorage } from "./auth-config";

const STORAGE_KEY_PROFILE = "inheritnext_mock_profile";
const STORAGE_KEY_VAULT = "inheritnext_mock_vault";
const STORAGE_KEY_ASSETS = "inheritnext_mock_assets";
const STORAGE_KEY_HEIRS = "inheritnext_mock_heirs";
const STORAGE_KEY_AUDIT = "inheritnext_mock_audit_log";

function logMockEvent(type, details) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUDIT);
    const logs = raw ? JSON.parse(raw) : [];
    logs.unshift({
      id: Date.now().toString(),
      type,
      details,
      timestamp: Date.now(),
    });
    // Keep max 50 events
    localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(logs.slice(0, 50)));
  } catch (err) {
    console.warn("Could not log mock event", err);
  }
}

const NANOS_PER_DAY = 86_400_000_000_000n;
const DEFAULT_HEARTBEAT_INTERVAL = 30n * NANOS_PER_DAY;
const DEFAULT_GRACE_PERIOD = 7n * NANOS_PER_DAY;

function getStoredProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      first_name: parsed.first_name,
      last_name: parsed.last_name,
      created_at: BigInt(parsed.created_at || Date.now() * 1000000),
    };
  } catch {
    return null;
  }
}

function getStoredVault() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VAULT);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      owner: { toText: () => "mock-principal" },
      created_at: BigInt(parsed.created_at),
      status: parsed.status || "Active",
      dms: {
        last_heartbeat: BigInt(parsed.dms.last_heartbeat),
        heartbeat_interval: BigInt(parsed.dms.heartbeat_interval),
        grace_period: BigInt(parsed.dms.grace_period),
        pending_since: parsed.dms.pending_since
          ? BigInt(parsed.dms.pending_since)
          : undefined,
      },
      recovery_config: parsed.recovery_config,
      next_asset_id: BigInt(parsed.next_asset_id || 0),
    };
  } catch {
    return null;
  }
}

function saveStoredVault(vault) {
  if (!vault) {
    localStorage.removeItem(STORAGE_KEY_VAULT);
    return;
  }
  const serialized = {
    ...vault,
    owner: "mock-principal",
    created_at: vault.created_at.toString(),
    status: typeof vault.status === "string" ? vault.status : "Active",
    dms: {
      last_heartbeat: vault.dms.last_heartbeat.toString(),
      heartbeat_interval: vault.dms.heartbeat_interval.toString(),
      grace_period: vault.dms.grace_period.toString(),
      pending_since: vault.dms.pending_since
        ? vault.dms.pending_since.toString()
        : null,
    },
    next_asset_id: vault.next_asset_id.toString(),
  };
  localStorage.setItem(STORAGE_KEY_VAULT, JSON.stringify(serialized));
}

export class MockBackendActor {
  async is_registered() {
    return getStoredProfile() !== null;
  }

  async get_profile() {
    const profile = getStoredProfile();
    if (!profile) return { Err: "User not registered" };
    return { Ok: profile };
  }

  async register_user(firstName, lastName) {
    if (!firstName?.trim() || !lastName?.trim()) {
      return { Err: "Name fields cannot be empty" };
    }
    const profile = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      created_at: (Date.now() * 1000000).toString(),
    };
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    return { Ok: null };
  }

  async create_vault() {
    const existing = getStoredVault();
    if (existing) {
      return { Err: "Vault Already Exists" };
    }
    const curTime = BigInt(Date.now()) * 1000000n;
    const newVault = {
      owner: { toText: () => "mock-principal" },
      created_at: curTime,
      status: "Active",
      dms: {
        last_heartbeat: curTime,
        heartbeat_interval: DEFAULT_HEARTBEAT_INTERVAL,
        grace_period: DEFAULT_GRACE_PERIOD,
        pending_since: undefined,
      },
      recovery_config: null,
      next_asset_id: 0n,
    };
    saveStoredVault(newVault);
    return { Ok: null };
  }

  async get_my_vault() {
    const vault = getStoredVault();
    if (!vault) return { Err: "No vault found" };
    return { Ok: vault };
  }

  async heartbeat() {
    const vault = getStoredVault();
    if (!vault) return { Err: "No vault found" };
    const curTime = BigInt(Date.now()) * 1000000n;
    vault.dms.last_heartbeat = curTime;
    vault.dms.pending_since = undefined;
    vault.status = "Active";
    saveStoredVault(vault);
    return { Ok: null };
  }

  async configure_dms(interval_d, grace_d) {
    const vault = getStoredVault();
    if (!vault) return { Err: "No vault found" };
    vault.dms.heartbeat_interval = BigInt(interval_d) * NANOS_PER_DAY;
    vault.dms.grace_period = BigInt(grace_d) * NANOS_PER_DAY;
    saveStoredVault(vault);
    return { Ok: null };
  }

  async list_my_assets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ASSETS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  async add_asset(name, description, asset_type, heir_assignment = []) {
    const vault = getStoredVault();
    if (!vault) return { Err: "Vault not found" };
    if (vault.status === "Released") {
      return { Err: "Cannot add assets to released vault" };
    }
    const assets = await this.list_my_assets();
    const id = vault.next_asset_id;
    vault.next_asset_id = id + 1n;
    saveStoredVault(vault);

    assets.push({
      id: Number(id),
      name,
      description,
      asset_type,
      heir_assignment: heir_assignment || [],
      created_at: Date.now(),
    });
    localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(assets));
    logMockEvent("AssetCreated", `Created asset: ${name}`);
    return { Ok: id };
  }

  async get_asset_by_id(id) {
    const assets = await this.list_my_assets();
    const asset = assets.find((a) => BigInt(a.id) === BigInt(id));
    if (!asset) return { Err: "Asset not found" };
    return { Ok: asset };
  }

  async remove_asset_by_id(id) {
    const vault = getStoredVault();
    if (vault && vault.status === "Released") {
      return { Err: "Cannot remove assets from released vault" };
    }
    let assets = await this.list_my_assets();
    const target = assets.find((a) => BigInt(a.id) === BigInt(id));
    assets = assets.filter((a) => BigInt(a.id) !== BigInt(id));
    localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(assets));
    if (target) {
      logMockEvent("AssetDeleted", `Deleted asset: ${target.name}`);
    }
    return { Ok: null };
  }

  async get_my_heirs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HEIRS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  async add_heir(heir_prin, name, alloc_percentage) {
    const vault = getStoredVault();
    if (!vault) return { Err: "Vault not found" };
    if (vault.status === "Released") {
      return { Err: "Cannot modify heirs of released vault" };
    }
    if (!name?.trim()) return { Err: "Heir name cannot be empty" };
    const prinStr = typeof heir_prin === "string" ? heir_prin.trim() : heir_prin?.toText?.() || "";
    if (!prinStr) return { Err: "Invalid heir principal" };
    const pct = Number(alloc_percentage);
    if (isNaN(pct) || pct <= 0 || pct > 100) {
      return { Err: "Allocation must be between 1 and 100" };
    }

    const heirs = await this.get_my_heirs();
    if (heirs.some((h) => (h.heir_prin?.toText ? h.heir_prin.toText() : h.heir_prin) === prinStr)) {
      return { Err: "Heir already exists" };
    }

    const currentTotal = heirs.reduce((acc, h) => acc + Number(h.allocation_percentage), 0);
    if (currentTotal + pct > 100) {
      return {
        Err: `Total allocation would exceed 100%. Current: ${currentTotal}%, Attempting to add: ${pct}%`,
      };
    }

    heirs.push({
      heir_prin: { toText: () => prinStr, toString: () => prinStr },
      name: name.trim(),
      allocation_percentage: pct,
    });
    localStorage.setItem(STORAGE_KEY_HEIRS, JSON.stringify(heirs));
    logMockEvent("HeirAdded", `Added heir: ${name} (${pct}%)`);
    return { Ok: null };
  }

  async remove_heir(heir_prin) {
    const vault = getStoredVault();
    if (vault && vault.status === "Released") {
      return { Err: "Cannot modify heirs of released vault" };
    }
    const prinStr = typeof heir_prin === "string" ? heir_prin : heir_prin?.toText?.() || "";
    let heirs = await this.get_my_heirs();
    const removed = heirs.find(
      (h) => (h.heir_prin?.toText ? h.heir_prin.toText() : h.heir_prin) === prinStr,
    );
    heirs = heirs.filter(
      (h) => (h.heir_prin?.toText ? h.heir_prin.toText() : h.heir_prin) !== prinStr,
    );
    localStorage.setItem(STORAGE_KEY_HEIRS, JSON.stringify(heirs));
    if (removed) {
      logMockEvent("HeirRemoved", `Removed heir: ${removed.name}`);
    }
    return { Ok: null };
  }

  async update_heir(heir_prin, name, alloc_percentage) {
    const vault = getStoredVault();
    if (vault && vault.status === "Released") {
      return { Err: "Cannot modify heirs of released vault" };
    }
    const prinStr = typeof heir_prin === "string" ? heir_prin : heir_prin?.toText?.() || "";
    const heirs = await this.get_my_heirs();
    const idx = heirs.findIndex(
      (h) => (h.heir_prin?.toText ? h.heir_prin.toText() : h.heir_prin) === prinStr,
    );
    if (idx === -1) return { Err: "Heir not found" };

    if (alloc_percentage !== null && alloc_percentage !== undefined) {
      const pct = Number(alloc_percentage);
      if (isNaN(pct) || pct <= 0 || pct > 100) {
        return { Err: "Allocation must be between 1 and 100" };
      }
      const others = heirs
        .filter((_, i) => i !== idx)
        .reduce((acc, h) => acc + Number(h.allocation_percentage), 0);
      if (others + pct > 100) {
        return {
          Err: `Total allocation would exceed 100%. Other heirs: ${others}%, Attempting: ${pct}%`,
        };
      }
      heirs[idx].allocation_percentage = pct;
    }

    if (name) {
      heirs[idx].name = name.trim();
    }

    localStorage.setItem(STORAGE_KEY_HEIRS, JSON.stringify(heirs));
    logMockEvent(
      "HeirUpdated",
      `Updated heir: ${heirs[idx].name} (${heirs[idx].allocation_percentage}%)`,
    );
    return { Ok: null };
  }

  async get_audit_logs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUDIT);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export const createBackendActor = async (identity) => {
  const canisterId =
    (typeof process !== "undefined" && process.env?.CANISTER_ID_INHERITNEXT_BACKEND) ||
    (typeof import.meta !== "undefined" && import.meta.env?.CANISTER_ID_INHERITNEXT_BACKEND) ||
    undefined;

  // If canister ID is not configured (e.g. running without dfx replica), use mock actor
  if (!canisterId) {
    console.info(
      "[InheritNext] CANISTER_ID_INHERITNEXT_BACKEND not set - using mock canister actor",
    );
    return new MockBackendActor();
  }

  try {
    const network =
      (typeof process !== "undefined" && process.env?.DFX_NETWORK) ||
      (typeof import.meta !== "undefined" && import.meta.env?.DFX_NETWORK) ||
      "local";
    const isLocal = network !== "ic";

    let host;
    if (isLocal) {
      const isServedFromReplica =
        window.location.port === "4943" || window.location.port === "8000";
      host = isServedFromReplica ? undefined : "http://127.0.0.1:4943";
    } else {
      host = "https://icp-api.io";
    }

    const agent = await HttpAgent.create({
      identity,
      host,
    });

    if (isLocal) {
      try {
        await agent.fetchRootKey();
      } catch (err) {
        console.warn(
          'Unable to fetch root key from dfx. Check to ensure "dfx start" is running. Falling back to mock actor.',
          err,
        );
        return new MockBackendActor();
      }
    }

    return createActor(canisterId, {
      agent,
    });
  } catch (err) {
    console.warn("Failed to create real canister actor, using mock actor:", err);
    return new MockBackendActor();
  }
};

export const calculateDmsStatus = (vault) => {
  if (!vault || !vault.dms) return null;

  try {
    const last = Number(BigInt(vault.dms.last_heartbeat) / 1000000n);
    const interval = Number(BigInt(vault.dms.heartbeat_interval) / 1000000n);
    const nextDue = last + interval;
    const now = Date.now();
    const diff = nextDue - now;
    const daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));

    return {
      nextDueDate: new Date(nextDue).toLocaleDateString(),
      daysRemaining,
      isOverdue: diff < 0,
    };
  } catch (err) {
    console.error("Error calculating DMS status:", err);
    return null;
  }
};

export const simulateOverdueVault = () => {
  try {
    const raw = localStorage.getItem("inheritnext_mock_vault");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    // Set last_heartbeat to 35 days ago (interval is 30 days, so it becomes overdue)
    const thirtyFiveDaysAgoNanos =
      BigInt(Date.now() - 35 * 24 * 60 * 60 * 1000) * 1000000n;
    parsed.dms.last_heartbeat = thirtyFiveDaysAgoNanos.toString();
    parsed.status = "Pending";
    localStorage.setItem("inheritnext_mock_vault", JSON.stringify(parsed));
    return true;
  } catch (err) {
    console.error("Error simulating overdue vault:", err);
    return false;
  }
};

export const resetHealthyVault = () => {
  try {
    const raw = localStorage.getItem("inheritnext_mock_vault");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const nowNanos = BigInt(Date.now()) * 1000000n;
    parsed.dms.last_heartbeat = nowNanos.toString();
    parsed.status = "Active";
    localStorage.setItem("inheritnext_mock_vault", JSON.stringify(parsed));
    logMockEvent("Heartbeat", "Heartbeat received. Vault timer reset to healthy Active state.");
    return true;
  } catch (err) {
    console.error("Error resetting healthy vault:", err);
    return false;
  }
};

export const simulateReleasedVault = () => {
  try {
    const raw = localStorage.getItem("inheritnext_mock_vault");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    // 45 days ago: exceeds 30d interval + 7d grace period = 37d, triggering release
    const fortyFiveDaysAgoNanos =
      BigInt(Date.now() - 45 * 24 * 60 * 60 * 1000) * 1000000n;
    parsed.dms.last_heartbeat = fortyFiveDaysAgoNanos.toString();
    parsed.status = "Released";
    localStorage.setItem("inheritnext_mock_vault", JSON.stringify(parsed));
    logMockEvent(
      "VaultReleased",
      "Dead Man's Switch triggered! Grace period elapsed. Digital assets released to designated heirs.",
    );
    return true;
  } catch (err) {
    console.error("Error simulating released vault:", err);
    return false;
  }
};

export const overrideVaultStatus = (targetStatus) => {
  try {
    const raw = localStorage.getItem("inheritnext_mock_vault");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    parsed.status = targetStatus;

    if (targetStatus === "Active") {
      const nowNanos = BigInt(Date.now()) * 1000000n;
      parsed.dms.last_heartbeat = nowNanos.toString();
      parsed.dms.pending_since = null;
      logMockEvent("Heartbeat", "Admin override: Status set to Active (Nominal).");
    } else if (targetStatus === "Pending") {
      const thirtyFiveDaysAgoNanos =
        BigInt(Date.now() - 35 * 24 * 60 * 60 * 1000) * 1000000n;
      parsed.dms.last_heartbeat = thirtyFiveDaysAgoNanos.toString();
      parsed.dms.pending_since = (Date.now() * 1000000).toString();
      logMockEvent("SwitchPending", "Admin override: Status set to Pending (Grace Period).");
    } else if (targetStatus === "Released") {
      const fortyFiveDaysAgoNanos =
        BigInt(Date.now() - 45 * 24 * 60 * 60 * 1000) * 1000000n;
      parsed.dms.last_heartbeat = fortyFiveDaysAgoNanos.toString();
      logMockEvent("VaultReleased", "Admin override: Status set to Released (Assets Transferred).");
    }

    localStorage.setItem("inheritnext_mock_vault", JSON.stringify(parsed));
    return true;
  } catch (err) {
    console.error("Error overriding vault status:", err);
    return false;
  }
};

export const getCurrentUserRole = () => {
  try {
    const role = localStorage.getItem("inheritnext_current_role");
    if (role === "admin") return "admin";
    return "user";
  } catch {
    return "user";
  }
};

export const getCurrentAuthUser = () => {
  try {
    const raw = localStorage.getItem("inheritnext_current_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const logoutAndRefreshScenario = () => {
  try {
    const role = getCurrentUserRole();
    // Clear demo flags and tokens
    localStorage.removeItem("inheritnext_auth_demo");
    localStorage.removeItem("inheritnext_current_role");
    localStorage.removeItem("inheritnext_current_user");

    // Cleanly re-seed scenario so the next session starts fresh and defined
    applyScenarioToStorage(role || "user");
  } catch (e) {
    console.warn("Could not cleanly reset scenario on logout", e);
  }
};

export const INHERITNEXT_BRANCHES = [
  {
    name: "master",
    category: "Core Engine",
    color: "blue",
    badge: "Primary Branch",
    description:
      "The unified production branch integrating the backend smart contract canister and modern Vite/React frontend.",
    highlights: [
      "Rust canister architecture with stable BTree storage",
      "Vite + React + Chakra UI dashboard and legacy vault state machine",
      "Full Candid IDL bindings for ICP canister deployment",
    ],
    files: [
      "src/InheritNext_backend/src/lib.rs",
      "src/InheritNext_backend/src/vault.rs",
      "src/InheritNext_frontend/src/App.jsx",
      "dfx.json",
    ],
  },
  {
    name: "Assets-Addition",
    category: "Vault Storage",
    color: "purple",
    badge: "Feature Branch",
    description:
      "Core vault capability allowing users to securely deposit, register, and distribute digital assets, including ICRC-2 token approvals.",
    highlights: [
      "ICRC-2 token allowance verification via inter-canister calls",
      "Multi-asset registry with persistent IDs, names, and descriptions",
      "Asset-level heir percentage assignment configuration",
    ],
    files: [
      "src/InheritNext_backend/src/vault.rs (verify_icrc2_allowance)",
      "src/InheritNext_backend/src/lib.rs (add_asset, list_my_assets, remove_asset)",
      "TestScripts/initial_to_asset_flow.sh",
    ],
  },
  {
    name: "Heir-Addition",
    category: "Beneficiary System",
    color: "teal",
    badge: "Feature Branch",
    description:
      "The beneficiary management subsystem allowing vault owners to assign legal/programmatic heirs with specific percentage allocations.",
    highlights: [
      "Heir assignment with Principal ID and Name validation",
      "Strict total allocation cap checking (sum <= 100%)",
      "Safe heir update, removal, and query methods",
    ],
    files: [
      "src/InheritNext_backend/src/storage.rs (HEIRS table, get_heirs, insert_heirs)",
      "src/InheritNext_backend/src/lib.rs (add_heir, remove_heir, update_heir, get_my_heirs)",
      "src/InheritNext_backend/src/types.rs (Heir, HeirsList)",
    ],
  },
  {
    name: "Heartbeat-feature-implemented",
    category: "Dead Man's Switch",
    color: "red",
    badge: "Automation Branch",
    description:
      "Automated inactivity monitoring using ICP heartbeat triggers to check owner responsiveness and trigger asset transfer upon inactivity.",
    highlights: [
      "Configurable heartbeat check-in intervals and grace periods",
      "Three-tier lifecycle state machine: Active -> Pending -> Released",
      "One-click heartbeat ping to reset inactivity countdown",
    ],
    files: [
      "src/InheritNext_backend/src/vault.rs (send_heartbeat, configure_switch)",
      "src/InheritNext_frontend/src/icp-utils.js (calculateDmsStatus, heartbeat)",
      "src/InheritNext_frontend/src/components/Dashboard.jsx",
    ],
  },
  {
    name: "signIn",
    category: "Auth & Identity",
    color: "green",
    badge: "Frontend Identity",
    description:
      "Decentralized authentication and onboarding flow guiding users through Internet Identity connection and user profile initialization.",
    highlights: [
      "Internet Identity integration with local dev & demo fallback session",
      "Onboarding wizard for First Name & Last Name profile creation",
      "Secure principal-bound authorization across queries and updates",
    ],
    files: [
      "src/InheritNext_frontend/src/components/LandingPage.jsx",
      "src/InheritNext_frontend/src/components/Onboarding.jsx",
      "src/InheritNext_frontend/src/App.jsx",
    ],
  },
  {
    name: "scripts",
    category: "DevOps & Testing",
    color: "orange",
    badge: "Automation Scripts",
    description:
      "Bash automation toolchain for spinning up local ICP replica, deploying canisters, and executing end-to-end asset and heir inheritance flows.",
    highlights: [
      "setup.sh for zero-to-one canister provisioning and build",
      "startDev.sh for one-command concurrent backend + frontend startup",
      "initial_to_asset_flow.sh for programmatic end-to-end test validation",
    ],
    files: [
      "TestScripts/setup.sh",
      "TestScripts/startDev.sh",
      "TestScripts/initial_to_asset_flow.sh",
    ],
  },
];


