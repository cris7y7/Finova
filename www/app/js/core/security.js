/**
 * NOVYRA Security & Biometric Authentication Engine
 * Handles Real State Locking, PIN Encryption Key Derivation, Biometrics & Session Security.
 */

export class SecurityService {
  static PIN_KEY = "novyra_pin_hash";
  static BIO_ENABLED_KEY = "novyra_bio_enabled";
  static IS_LOCKED_KEY = "novyra_is_locked";

  static isLocked = false;
  static activePinHash = null;

  static init() {
    this.activePinHash = localStorage.getItem(this.PIN_KEY);
    if (this.activePinHash && this.activePinHash.length === 64) {
      this.isLocked = true;
    } else {
      this.isLocked = false;
    }
  }

  static async hashPin(pin) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`NOVYRA_SALT_2026_${pin}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  static async setPin(newPin) {
    if (!newPin || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      throw new Error("El PIN debe ser exactamente de 4 dígitos numéricos.");
    }
    const hash = await this.hashPin(newPin);
    localStorage.setItem(this.PIN_KEY, hash);
    this.activePinHash = hash;
    this.isLocked = false;
    return true;
  }

  static removePin() {
    localStorage.removeItem(this.PIN_KEY);
    localStorage.removeItem(this.BIO_ENABLED_KEY);
    this.activePinHash = null;
    this.isLocked = false;
  }

  static hasPinConfigured() {
    return !!localStorage.getItem(this.PIN_KEY);
  }

  static async verifyPin(enteredPin) {
    if (!this.hasPinConfigured()) return true;
    const enteredHash = await this.hashPin(enteredPin);
    const storedHash = localStorage.getItem(this.PIN_KEY);
    if (enteredHash === storedHash) {
      this.isLocked = false;
      return true;
    }
    return false;
  }

  static isBiometricEnabled() {
    return localStorage.getItem(this.BIO_ENABLED_KEY) === "true";
  }

  static setBiometricEnabled(enabled) {
    localStorage.setItem(this.BIO_ENABLED_KEY, enabled ? "true" : "false");
  }

  /**
   * Attempts Capacitor Biometric authentication if supported natively
   */
  static async authenticateBiometric() {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BiometricAuth) {
      try {
        const result = await window.Capacitor.Plugins.BiometricAuth.authenticate({
          reason: "Desbloquea NOVYRA con tu huella o rostro",
          title: "NOVYRA Seguridad"
        });
        if (result && result.authenticated) {
          this.isLocked = false;
          return true;
        }
      } catch (err) {
        console.warn("[SecurityService] Biometric failed or cancelled:", err);
      }
    }
    return false;
  }
}
