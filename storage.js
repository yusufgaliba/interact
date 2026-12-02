(function () {
  "use strict";

  var STORAGE_KEY = "modular_study_portal_state_v2";
  var CUSTOM_LS_KEY = "modular_study_portal_custom_modules_v2";
  var IDB_NAME = "ModularStudyPortalDB_v2";
  var IDB_STORE = "customModules";

  var storageAvailable = false;
  var idbAvailable = false;

  var state = {
    theme: "light",
    lastPage: "index.html",
    lastModuleId: null,
    lastOpenedAt: null,
    modules: {},
    activityLog: []
  };

  var customModules = [];

  function checkLocalStorage() {
    try {
      var k = "__portal_ls_test__";
      window.localStorage.setItem(k, "1");
      window.localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  function openIDB() {
    return new Promise(function (resolve, reject) {
      try {
        if (!window.indexedDB) { reject(new Error("no-idb")); return; }
        var req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: "id" });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      } catch (err) { reject(err); }
    });
  }

  function loadState() {
    storageAvailable = checkLocalStorage();
    if (storageAvailable) {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          state.theme = parsed.theme === "dark" ? "dark" : "light";
          state.lastPage = parsed.lastPage || "index.html";
          state.lastModuleId = parsed.lastModuleId || null;
          state.lastOpenedAt = parsed.lastOpenedAt || null;
          state.modules = parsed.modules && typeof parsed.modules === "object" ? parsed.modules : {};
          state.activityLog = Array.isArray(parsed.activityLog) ? parsed.activityLog : [];
        }
      } catch (e) {}
    }
    return state;
  }

  function saveState() {
    if (storageAvailable) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
    }
  }

  function loadCustomModules() {
    return openIDB().then(function (db) {
      idbAvailable = true;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IDB_STORE, "readonly");
          var req = tx.objectStore(IDB_STORE).getAll();
          req.onsuccess = function () {
            customModules = req.result || [];
            resolve(customModules);
          };
          req.onerror = function () { resolve([]); };
        } catch (e) { resolve([]); }
      });
    }).catch(function () {
      idbAvailable = false;
      if (storageAvailable) {
        try {
          var raw = window.localStorage.getItem(CUSTOM_LS_KEY);
          customModules = raw ? JSON.parse(raw) : [];
        } catch (e) { customModules = []; }
      }
      return customModules;
    });
  }

  function saveCustomModule(mod) {
    var idx = customModules.findIndex(function (m) { return m.id === mod.id; });
    if (idx >= 0) customModules[idx] = mod;
    else customModules.unshift(mod);

    if (idbAvailable) {
      openIDB().then(function (db) {
        var tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(mod);
      }).catch(function () {});
    }
    if (storageAvailable) {
      try { window.localStorage.setItem(CUSTOM_LS_KEY, JSON.stringify(customModules)); } catch (e) {}
    }
  }

  function deleteCustomModule(id) {
    customModules = customModules.filter(function (m) { return m.id !== id; });
    delete state.modules[id];
    if (state.lastModuleId === id) state.lastModuleId = null;
    saveState();
    if (idbAvailable) {
      openIDB().then(function (db) {
        var tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(id);
      }).catch(function () {});
    }
    if (storageAvailable) {
      try { window.localStorage.setItem(CUSTOM_LS_KEY, JSON.stringify(customModules)); } catch (e) {}
    }
  }

  function getModuleState(modId) {
    if (!state.modules[modId]) {
      state.modules[modId] = {
        progressPct: 0,
        lastPosition: "Henüz başlanmadı",
        correctCount: 0,
        wrongCount: 0,
        answers: {},
        currentQuestionIndex: 0,
        cardIndex: 0,
        cardRatings: {},
        completedSections: [],
        simParams: { speed: 1.0, freq: 2.0, amp: 42, scale: 1.0 },
        userNotes: "",
        updatedAt: null
      };
    }
    return state.modules[modId];
  }

  function getAllModules() {
    var builtin = Array.isArray(window.BUILTIN_MODULES) ? window.BUILTIN_MODULES : [];
    return customModules.concat(builtin);
  }

  function findModuleById(id) {
    return getAllModules().find(function (m) { return m.id === id; }) || null;
  }

  function logActivity(modId, summary) {
    var mod = findModuleById(modId);
    state.activityLog.unshift({
      modId: modId,
      title: mod ? mod.title : modId,
      summary: summary,
      at: new Date().toISOString()
    });
    if (state.activityLog.length > 30) state.activityLog.length = 30;
    saveState();
  }

  window.PortalStore = {
    loadState: loadState,
    saveState: saveState,
    loadCustomModules: loadCustomModules,
    saveCustomModule: saveCustomModule,
    deleteCustomModule: deleteCustomModule,
    getState: function () { return state; },
    getCustomModules: function () { return customModules; },
    getAllModules: getAllModules,
    findModuleById: findModuleById,
    getModuleState: getModuleState,
    logActivity: logActivity,
    isStorageAvailable: function () { return storageAvailable; }
  };
})();
