import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 10000;
const DATA_FILE = path.join(__dirname, "data.json");

// Middleware
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());

// Initialize Persistent Data Store
const defaultState = {
  profile: {
    first_name: "Yash",
    last_name: "Admin",
    email: "yashrgp@gmail.com",
    role: "admin",
    created_at: Date.now() * 1000000,
  },
  vault: {
    owner: "admin-principal-88219",
    created_at: Date.now() * 1000000,
    status: "Active", // "Active", "Pending", "Released"
    dms: {
      last_heartbeat: Date.now() * 1000000,
      heartbeat_interval: 30 * 86400 * 1000000000, // 30 days in nanos
      grace_period: 7 * 86400 * 1000000000, // 7 days in nanos
      pending_since: null,
    },
    recovery_config: null,
    next_asset_id: 3,
  },
  assets: [
    {
      id: 1,
      name: "Cold Storage Bitcoin Wallet Key",
      description: "Encrypted seed phrase backup stored in cold enclave",
      asset_type: "Crypto Wallet",
      heir_assignment: [{ heir_prin: "heir-pri-123", allocation: 60 }],
      created_at: Date.now() - 1000 * 60 * 60 * 24 * 10,
    },
    {
      id: 2,
      name: "Family Trust Deeds & Real Estate Records",
      description: "Deeds and title registry for primary residence",
      asset_type: "Legal Document",
      heir_assignment: [{ heir_prin: "heir-pri-456", allocation: 40 }],
      created_at: Date.now() - 1000 * 60 * 60 * 24 * 5,
    },
  ],
  heirs: [
    {
      heir_prin: "heir-pri-123",
      name: "Aarav Sharma",
      allocation_percentage: 60,
    },
    {
      heir_prin: "heir-pri-456",
      name: "Priya Sharma",
      allocation_percentage: 40,
    },
  ],
  audit_logs: [
    {
      id: "log-1",
      type: "SystemInit",
      details: "InheritNext Protocol backend node initialized on Render.",
      timestamp: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      id: "log-2",
      type: "HeartbeatPing",
      details: "Heartbeat ping received from owner vault. Timer extended.",
      timestamp: Date.now() - 1000 * 60 * 60 * 2,
    },
  ],
  circuit_breaker_active: false,
};

function readDb() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultState, null, 2));
      return defaultState;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, resetting to default:", err);
    return defaultState;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error saving database file:", err);
  }
}

function addLog(db, type, details) {
  db.audit_logs = db.audit_logs || [];
  db.audit_logs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type,
    details,
    timestamp: Date.now(),
  });
  if (db.audit_logs.length > 100) {
    db.audit_logs = db.audit_logs.slice(0, 100);
  }
}

// Check Circuit Breaker Middleware
const checkCircuitBreaker = (req, res, next) => {
  const db = readDb();
  if (db.circuit_breaker_active && !req.path.startsWith("/api/admin")) {
    return res.status(503).json({
      error: "Protocol operations temporarily suspended by Root Admin Emergency Switch.",
    });
  }
  next();
};

app.use(checkCircuitBreaker);

// ==========================================
// ROUTES & ENDPOINTS
// ==========================================

// 1. Healthcheck
app.get("/api/health", (req, res) => {
  const db = readDb();
  res.json({
    status: "ok",
    service: "InheritNext Backend Node",
    environment: process.env.NODE_ENV || "production",
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    circuit_breaker: db.circuit_breaker_active ? "Triggered" : "Normal",
    vault_status: db.vault?.status || "Active",
  });
});

// 2. Auth Endpoints
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = readDb();

  // Root Admin verification
  if (email === "yashrgp@gmail.com" && password === "yash.admin@inheritnext") {
    addLog(db, "AdminLogin", "Root Admin yashrgp@gmail.com authenticated.");
    writeDb(db);
    return res.json({
      success: true,
      role: "admin",
      user: {
        email: "yashrgp@gmail.com",
        name: "Yash Admin",
        principal: "admin-principal-88219",
      },
      token: "render-jwt-admin-token-yashrgp",
    });
  }

  // Standard User verification
  if ((email === "user@inheritnext.io" || email === "user") && password === "user123") {
    addLog(db, "UserLogin", "Standard user user@inheritnext.io authenticated.");
    writeDb(db);
    return res.json({
      success: true,
      role: "user",
      user: {
        email: "user@inheritnext.io",
        name: "Standard User",
        principal: "user-principal-11029",
      },
      token: "render-jwt-user-token-standard",
    });
  }

  return res.status(401).json({
    success: false,
    error: "Invalid email or password. Use yashrgp@gmail.com / yash.admin@inheritnext for Admin access.",
  });
});

// 3. Profile
app.get("/api/profile", (req, res) => {
  const db = readDb();
  res.json({ Ok: db.profile });
});

app.post("/api/profile/register", (req, res) => {
  const { firstName, lastName } = req.body;
  if (!firstName || !lastName) {
    return res.status(400).json({ Err: "First and last name are required" });
  }
  const db = readDb();
  db.profile = {
    first_name: firstName,
    last_name: lastName,
    created_at: Date.now() * 1000000,
  };
  addLog(db, "ProfileRegistered", `Registered user ${firstName} ${lastName}`);
  writeDb(db);
  res.json({ Ok: null });
});

// 4. Vault Management
app.get("/api/vault", (req, res) => {
  const db = readDb();
  res.json({ Ok: db.vault });
});

app.post("/api/vault/create", (req, res) => {
  const db = readDb();
  const curTime = Date.now() * 1000000;
  db.vault = {
    owner: "user-principal-vault",
    created_at: curTime,
    status: "Active",
    dms: {
      last_heartbeat: curTime,
      heartbeat_interval: 30 * 86400 * 1000000000,
      grace_period: 7 * 86400 * 1000000000,
      pending_since: null,
    },
    recovery_config: null,
    next_asset_id: 0,
  };
  addLog(db, "VaultCreated", "New legacy vault initialized with 30d DMS timer.");
  writeDb(db);
  res.json({ Ok: null });
});

app.post("/api/vault/heartbeat", (req, res) => {
  const db = readDb();
  const curTime = Date.now() * 1000000;
  db.vault.dms.last_heartbeat = curTime;
  db.vault.dms.pending_since = null;
  db.vault.status = "Active";
  addLog(db, "Heartbeat", "Manual Heartbeat Ping received. Switch timer reset to healthy state.");
  writeDb(db);
  res.json({ Ok: null });
});

app.post("/api/vault/dms-config", (req, res) => {
  const { intervalDays, graceDays } = req.body;
  const db = readDb();
  const NANOS = 86400 * 1000000000;
  db.vault.dms.heartbeat_interval = Number(intervalDays) * NANOS;
  db.vault.dms.grace_period = Number(graceDays) * NANOS;
  addLog(db, "DMSConfigured", `DMS timing updated: ${intervalDays}d interval, ${graceDays}d grace period.`);
  writeDb(db);
  res.json({ Ok: null });
});

// 5. Assets Endpoints
app.get("/api/assets", (req, res) => {
  const db = readDb();
  res.json(db.assets || []);
});

app.post("/api/assets", (req, res) => {
  const { name, description, asset_type, heir_assignment } = req.body;
  const db = readDb();
  if (db.vault.status === "Released") {
    return res.status(400).json({ Err: "Cannot add assets to released vault" });
  }
  const id = db.vault.next_asset_id || 1;
  db.vault.next_asset_id = id + 1;

  const newAsset = {
    id,
    name,
    description: description || "",
    asset_type: asset_type || "Digital Key",
    heir_assignment: heir_assignment || [],
    created_at: Date.now(),
  };

  db.assets.push(newAsset);
  addLog(db, "AssetCreated", `Created asset #${id}: ${name}`);
  writeDb(db);
  res.json({ Ok: id });
});

app.delete("/api/assets/:id", (req, res) => {
  const id = Number(req.params.id);
  const db = readDb();
  const index = db.assets.findIndex((a) => a.id === id);
  if (index === -1) return res.status(404).json({ Err: "Asset not found" });

  const removed = db.assets.splice(index, 1)[0];
  addLog(db, "AssetDeleted", `Deleted asset #${id}: ${removed.name}`);
  writeDb(db);
  res.json({ Ok: null });
});

// 6. Heirs Endpoints
app.get("/api/heirs", (req, res) => {
  const db = readDb();
  res.json(db.heirs || []);
});

app.post("/api/heirs", (req, res) => {
  const { heir_prin, name, allocation_percentage } = req.body;
  const db = readDb();
  if (!name || !heir_prin) {
    return res.status(400).json({ Err: "Principal ID and Name are required" });
  }
  const pct = Number(allocation_percentage);
  if (isNaN(pct) || pct <= 0 || pct > 100) {
    return res.status(400).json({ Err: "Allocation percentage must be 1-100" });
  }

  const currentSum = db.heirs.reduce((acc, h) => acc + Number(h.allocation_percentage), 0);
  if (currentSum + pct > 100) {
    return res.status(400).json({
      Err: `Total allocation exceeds 100%. Current sum: ${currentSum}%, requested: ${pct}%`,
    });
  }

  const newHeir = {
    heir_prin,
    name: name.trim(),
    allocation_percentage: pct,
  };

  db.heirs.push(newHeir);
  addLog(db, "HeirAdded", `Added heir ${name} with ${pct}% allocation.`);
  writeDb(db);
  res.json({ Ok: null });
});

app.delete("/api/heirs/:prin", (req, res) => {
  const prin = req.params.prin;
  const db = readDb();
  const idx = db.heirs.findIndex((h) => h.heir_prin === prin);
  if (idx === -1) return res.status(404).json({ Err: "Heir not found" });

  const removed = db.heirs.splice(idx, 1)[0];
  addLog(db, "HeirRemoved", `Removed heir ${removed.name}`);
  writeDb(db);
  res.json({ Ok: null });
});

// 7. Root Admin Control Center
app.get("/api/admin/metrics", (req, res) => {
  const db = readDb();
  res.json({
    metrics: {
      total_vaults: 1,
      active_vaults: db.vault.status === "Active" ? 1 : 0,
      pending_vaults: db.vault.status === "Pending" ? 1 : 0,
      released_vaults: db.vault.status === "Released" ? 1 : 0,
      total_assets: db.assets.length,
      total_heirs: db.heirs.length,
      memory_allocated_kb: 1420,
      canister_cycles_balance: "2,450,000,000,000",
      circuit_breaker: db.circuit_breaker_active,
      node_region: "Render Cloud (US-East)",
    },
    vault: db.vault,
  });
});

app.post("/api/admin/override-status", (req, res) => {
  const { status } = req.body;
  if (!["Active", "Pending", "Released"].includes(status)) {
    return res.status(400).json({ Err: "Invalid status" });
  }
  const db = readDb();
  db.vault.status = status;
  if (status === "Active") {
    db.vault.dms.last_heartbeat = Date.now() * 1000000;
    db.vault.dms.pending_since = null;
  } else if (status === "Pending") {
    db.vault.dms.last_heartbeat = (Date.now() - 35 * 86400 * 1000) * 1000000;
    db.vault.dms.pending_since = Date.now() * 1000000;
  } else if (status === "Released") {
    db.vault.dms.last_heartbeat = (Date.now() - 45 * 86400 * 1000) * 1000000;
  }

  addLog(db, "AdminOverride", `Root Admin set vault status to: ${status}`);
  writeDb(db);
  res.json({ Ok: true, current_status: status });
});

app.post("/api/admin/circuit-breaker", (req, res) => {
  const db = readDb();
  db.circuit_breaker_active = !db.circuit_breaker_active;
  const state = db.circuit_breaker_active ? "ACTIVATED" : "DEACTIVATED";
  addLog(db, "CircuitBreakerToggle", `Root Admin ${state} system emergency circuit breaker.`);
  writeDb(db);
  res.json({ Ok: true, circuit_breaker_active: db.circuit_breaker_active });
});

app.get("/api/admin/audit-logs", (req, res) => {
  const db = readDb();
  res.json(db.audit_logs || []);
});

// Start listening
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`InheritNext Backend Node running on Render Port ${PORT}`);
  console.log(`Health Check Endpoint: http://localhost:${PORT}/api/health`);
  console.log(`=======================================================`);
});
