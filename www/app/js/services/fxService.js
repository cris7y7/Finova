/**
 * NOVYRA Currency FX Service
 * Handles live currency rates and conversion caching via Frankfurter API.
 */

export class FXService {
  static API_URL = "https://api.frankfurter.app/latest";
  static ratesCache = {};
  static lastFetch = 0;

  static CURRENCIES = {
    USD: { symbol: "$", name: "Dólar Estadounidense" },
    EUR: { symbol: "€", name: "Euro" },
    MXN: { symbol: "$", name: "Peso Mexicano" },
    COP: { symbol: "$", name: "Peso Colombiano" },
    ARS: { symbol: "$", name: "Peso Argentino" },
    CLP: { symbol: "$", name: "Peso Chileno" },
    PEN: { symbol: "S/", name: "Sol Peruano" },
    GBP: { symbol: "£", name: "Libra Esterlina" }
  };

  static async fetchRates(baseCurrency = "USD") {
    const now = Date.now();
    if (this.ratesCache[baseCurrency] && (now - this.lastFetch < 3600000)) {
      return this.ratesCache[baseCurrency];
    }

    try {
      const res = await fetch(`${this.API_URL}?from=${baseCurrency}`);
      if (res.ok) {
        const data = await res.json();
        this.ratesCache[baseCurrency] = data.rates || {};
        this.lastFetch = now;
        return this.ratesCache[baseCurrency];
      }
    } catch (err) {
      console.warn("[FXService] Network error fetching rates, using fallback:", err);
    }
    return {};
  }

  static convert(amount, fromCurr, toCurr) {
    if (fromCurr === toCurr) return amount;
    const rates = this.ratesCache[fromCurr];
    if (rates && rates[toCurr]) {
      return amount * rates[toCurr];
    }
    return amount;
  }
}
