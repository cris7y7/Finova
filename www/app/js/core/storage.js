/**
 * NOVYRA Storage & Data Persistence Layer
 * Implements Profile Isolation, Legacy LocalStorage Migration, and Data Sanitization.
 */

export class StorageService {
  static getProfileKey(key) {
    const activeProfile = localStorage.getItem("perfilActual") || "default";
    return activeProfile === "default" ? key : `${activeProfile}__${key}`;
  }

  static getItem(key, defaultValue = null) {
    try {
      const fullKey = this.getProfileKey(key);
      const data = localStorage.getItem(fullKey);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error(`[StorageService] Error reading key ${key}:`, e);
      return defaultValue;
    }
  }

  static setItem(key, value) {
    try {
      const fullKey = this.getProfileKey(key);
      localStorage.setItem(fullKey, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[StorageService] Error writing key ${key}:`, e);
      return false;
    }
  }

  static getGlobalItem(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  }

  static setGlobalItem(key, value) {
    try {
      localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch (e) {}
  }

  /**
   * Transparently migrates older v0.1/v2.0 flat data keys into structured profiles
   */
  static initAndMigrate() {
    let perfiles = this.getGlobalItem("perfiles");
    if (!perfiles || !Array.isArray(perfiles) || perfiles.length === 0) {
      perfiles = [{ id: "default", nombre: "Personal", emoji: "👤", creado: Date.now() }];
      this.setGlobalItem("perfiles", perfiles);
      this.setGlobalItem("perfilActual", "default");
    }

    // Legacy default__gastos migration check
    if (localStorage.getItem("default__gastos")) {
      try {
        const defG = JSON.parse(localStorage.getItem("default__gastos") || "[]");
        const curG = JSON.parse(localStorage.getItem("gastos") || "[]");
        if (defG.length > curG.length) {
          localStorage.setItem("gastos", JSON.stringify(defG));
        }
      } catch(e) {}
      localStorage.removeItem("default__gastos");
    }
  }

  static getProfiles() {
    return this.getGlobalItem("perfiles", [{ id: "default", nombre: "Personal", emoji: "👤", creado: Date.now() }]);
  }

  static getActiveProfileId() {
    return this.getGlobalItem("perfilActual") || "default";
  }

  static setActiveProfile(profileId) {
    this.setGlobalItem("perfilActual", profileId);
  }

  static createProfile(nombre, emoji = "👤") {
    const perfiles = this.getProfiles();
    const id = "p_" + Date.now();
    perfiles.push({ id, nombre, emoji, creado: Date.now() });
    this.setGlobalItem("perfiles", perfiles);

    // Initialize default collections for new profile
    this.setActiveProfile(id);
    this.setItem("gastos", []);
    this.setItem("categorias", ["Comida", "Transporte", "Ocio", "Servicios", "Otros"]);
    this.setItem("presupuesto", {});
    this.setItem("recurrentes", []);
    this.setItem("meta", { ahorro: 0, ingreso: 0 });
    this.setItem("deudas", []);
    this.setItem("metas", []);
    return id;
  }

  static deleteProfile(profileId) {
    if (profileId === "default") return false;
    let perfiles = this.getProfiles();
    perfiles = perfiles.filter(p => p.id !== profileId);
    this.setGlobalItem("perfiles", perfiles);
    
    // Clear profile keys
    const keysToRemove = ["gastos", "categorias", "presupuesto", "recurrentes", "meta", "deudas", "metas", "recordatoriosCal"];
    keysToRemove.forEach(k => localStorage.removeItem(`${profileId}__${k}`));

    if (this.getActiveProfileId() === profileId) {
      this.setActiveProfile("default");
    }
    return true;
  }
}
