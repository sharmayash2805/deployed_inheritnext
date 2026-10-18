// Render Backend API Client for InheritNext

const getBackendUrl = () => {
  return (
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) ||
    (typeof process !== "undefined" && process.env?.VITE_BACKEND_URL) ||
    ""
  );
};

export class RenderBackendActor {
  constructor(baseUrl) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async fetchApi(path, options = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || errData.Err || `HTTP ${res.status}`);
    }
    return res.json();
  }

  async is_registered() {
    try {
      const res = await this.fetchApi("/api/profile");
      return res.Ok !== null && res.Ok !== undefined;
    } catch {
      return false;
    }
  }

  async get_profile() {
    try {
      return await this.fetchApi("/api/profile");
    } catch (err) {
      return { Err: err.message };
    }
  }

  async register_user(firstName, lastName) {
    try {
      return await this.fetchApi("/api/profile/register", {
        method: "POST",
        body: JSON.stringify({ firstName, lastName }),
      });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async create_vault() {
    try {
      return await this.fetchApi("/api/vault/create", { method: "POST" });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async get_my_vault() {
    try {
      return await this.fetchApi("/api/vault");
    } catch (err) {
      return { Err: err.message };
    }
  }

  async heartbeat() {
    try {
      return await this.fetchApi("/api/vault/heartbeat", { method: "POST" });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async configure_dms(interval_d, grace_d) {
    try {
      return await this.fetchApi("/api/vault/dms-config", {
        method: "POST",
        body: JSON.stringify({ intervalDays: interval_d, graceDays: grace_d }),
      });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async list_my_assets() {
    try {
      return await this.fetchApi("/api/assets");
    } catch {
      return [];
    }
  }

  async add_asset(name, description, asset_type, heir_assignment = []) {
    try {
      return await this.fetchApi("/api/assets", {
        method: "POST",
        body: JSON.stringify({ name, description, asset_type, heir_assignment }),
      });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async remove_asset_by_id(id) {
    try {
      return await this.fetchApi(`/api/assets/${id}`, { method: "DELETE" });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async get_my_heirs() {
    try {
      return await this.fetchApi("/api/heirs");
    } catch {
      return [];
    }
  }

  async add_heir(heir_prin, name, alloc_percentage) {
    try {
      return await this.fetchApi("/api/heirs", {
        method: "POST",
        body: JSON.stringify({ heir_prin, name, allocation_percentage: alloc_percentage }),
      });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async remove_heir(heir_prin) {
    try {
      return await this.fetchApi(`/api/heirs/${encodeURIComponent(heir_prin)}`, {
        method: "DELETE",
      });
    } catch (err) {
      return { Err: err.message };
    }
  }

  async get_audit_logs() {
    try {
      return await this.fetchApi("/api/admin/audit-logs");
    } catch {
      return [];
    }
  }
}

export const getRenderBackendClient = () => {
  const url = getBackendUrl();
  if (url) {
    return new RenderBackendActor(url);
  }
  return null;
};
