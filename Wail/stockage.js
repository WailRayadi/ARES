/* ==========================================================================
   stockage.js — Couche de persistance localStorage
   Auteur : Wail
   ========================================================================== */
(function (global) {
  const PREFIX = "autofleet_v1_";

  function getKey(collection) {
    return PREFIX + collection;
  }

  function getAll(collection) {
    try {
      const raw = localStorage.getItem(getKey(collection));
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error("Erreur lecture stockage:", collection, err);
      return [];
    }
  }

  function saveAll(collection, items) {
    try {
      localStorage.setItem(getKey(collection), JSON.stringify(items));
      return true;
    } catch (err) {
      console.error("Erreur écriture stockage:", collection, err);
      return false;
    }
  }

  function getValue(key, fallback) {
    try {
      const raw = localStorage.getItem(getKey(key));
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function setValue(key, value) {
    localStorage.setItem(getKey(key), JSON.stringify(value));
  }

  function nextId(collection, prefixCode) {
    const items = getAll(collection);
    let maxNum = 0;
    items.forEach(function (item) {
      const match = String(item.id || "").match(/(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    const next = String(maxNum + 1).padStart(3, "0");
    return (prefixCode || collection.slice(0, 3).toUpperCase()) + "-" + next;
  }

  function clearAll() {
    Object.keys(localStorage).forEach(function (k) {
      if (k.startsWith(PREFIX)) {
        localStorage.removeItem(k);
      }
    });
  }

  global.Stockage = {
    getAll: getAll,
    saveAll: saveAll,
    getValue: getValue,
    setValue: setValue,
    nextId: nextId,
    clearAll: clearAll
  };
})(window);
