(function () {
  var nombre = window.name || "";
  if (nombre.indexOf("split-") !== 0) return; // solo actúa dentro de las mitades
  var P = nombre + "__";

  // localStorage y sessionStorage: cada clave lleva el prefijo de su mitad
  function envolver(real) {
    function misClaves() {
      var r = [];
      for (var i = 0; i < real.length; i++) {
        var k = real.key(i);
        if (k !== null && k.indexOf(P) === 0) r.push(k.slice(P.length));
      }
      return r;
    }
    var metodos = {
      getItem: function (k) { return real.getItem(P + k); },
      setItem: function (k, v) { real.setItem(P + k, v); },
      removeItem: function (k) { real.removeItem(P + k); },
      key: function (n) { var c = misClaves(); return n < c.length ? c[n] : null; },
      clear: function () { misClaves().forEach(function (k) { real.removeItem(P + k); }); }
    };
    return new Proxy({}, {
      get: function (_, prop) {
        if (prop === "length") return misClaves().length;
        if (prop in metodos) return metodos[prop];
        if (typeof prop === "string") {
          var v = real.getItem(P + prop);
          return v === null ? undefined : v;
        }
      },
      set: function (_, prop, v) { real.setItem(P + prop, v); return true; },
      deleteProperty: function (_, prop) { real.removeItem(P + prop); return true; },
      has: function (_, prop) { return prop in metodos || real.getItem(P + prop) !== null; },
      ownKeys: function () { return misClaves(); },
      getOwnPropertyDescriptor: function (_, prop) {
        if (typeof prop !== "string" || real.getItem(P + prop) === null) return undefined;
        return { value: real.getItem(P + prop), writable: true, enumerable: true, configurable: true };
      }
    });
  }

  var local = envolver(window.localStorage);
  var sesion = envolver(window.sessionStorage);
  Object.defineProperty(window, "localStorage", { get: function () { return local; }, configurable: true });
  Object.defineProperty(window, "sessionStorage", { get: function () { return sesion; }, configurable: true });

  // IndexedDB (donde suelen guardarse las sesiones): el nombre de cada base de datos lleva el prefijo
  var abrir = IDBFactory.prototype.open;
  IDBFactory.prototype.open = function () {
    var args = Array.prototype.slice.call(arguments);
    args[0] = P + args[0];
    return abrir.apply(this, args);
  };
  var borrar = IDBFactory.prototype.deleteDatabase;
  IDBFactory.prototype.deleteDatabase = function () {
    var args = Array.prototype.slice.call(arguments);
    args[0] = P + args[0];
    return borrar.apply(this, args);
  };
})();