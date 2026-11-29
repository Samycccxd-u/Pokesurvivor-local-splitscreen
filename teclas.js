const DEFECTO = {
  1: { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD",
       s1: "Digit1", s2: "Digit2", s3: "Digit3", s4: "Digit4", s5: "Digit5", s6: "Digit6" },
  2: { up: "KeyI", left: "KeyJ", down: "KeyK", right: "KeyL",
       s1: "Digit7", s2: "Digit8", s3: "Digit9", s4: "Digit0", s5: "Minus", s6: "Equal" },
  3: { up: "ArrowUp", left: "ArrowLeft", down: "ArrowDown", right: "ArrowRight",
       s1: "Insert", s2: "Home", s3: "PageUp", s4: "Delete", s5: "End", s6: "PageDown" },
  4: { up: "Numpad8", left: "Numpad4", down: "Numpad5", right: "Numpad6",
       s1: "Numpad7", s2: "Numpad9", s3: "Numpad1", s4: "Numpad2", s5: "Numpad3", s6: "Numpad0" }
};

// Lo que el juego espera siempre: W A S D y las teclas 1 a 6
const JUEGO = {
  up: { key: "w", code: "KeyW", keyCode: 87, which: 87 },
  left: { key: "a", code: "KeyA", keyCode: 65, which: 65 },
  down: { key: "s", code: "KeyS", keyCode: 83, which: 83 },
  right: { key: "d", code: "KeyD", keyCode: 68, which: 68 },
  s1: { key: "1", code: "Digit1", keyCode: 49, which: 49 },
  s2: { key: "2", code: "Digit2", keyCode: 50, which: 50 },
  s3: { key: "3", code: "Digit3", keyCode: 51, which: 51 },
  s4: { key: "4", code: "Digit4", keyCode: 52, which: 52 },
  s5: { key: "5", code: "Digit5", keyCode: 53, which: 53 },
  s6: { key: "6", code: "Digit6", keyCode: 54, which: 54 }
};

const miNombre = window.name || "";
if (miNombre.indexOf("split-") === 0) {
  const miNumero = Number(miNombre.slice(6));
  let TABLA = {};

  const construirTabla = function (cfg) {
    const teclas = (cfg && cfg.teclas) || {};
    const n = (cfg && cfg.jugadores) || 2;
    TABLA = {};
    for (let j = 1; j <= n; j++) {
      const mapa = Object.assign({}, DEFECTO[j], teclas[j] || {});
      for (const accion in JUEGO) {
        TABLA[mapa[accion]] = { jugador: j, tecla: JUEGO[accion] };
      }
    }
  };
  construirTabla(null);
  chrome.storage.local.get("splitConfig", function (r) {
    construirTabla(r.splitConfig);
  });
  chrome.storage.onChanged.addListener(function (cambios) {
    if (cambios.splitConfig) construirTabla(cambios.splitConfig.newValue);
  });

  const simular = function (tipo, t) {
    const datos = Object.assign({ bubbles: true, cancelable: true }, t);
    document.body.dispatchEvent(new KeyboardEvent(tipo, datos));
  };

  const enviar = function (numero, tipo, t) {
    const marco = window.parent.frames["split-" + numero];
    if (marco) marco.postMessage({ splitTecla: true, tipo: tipo, tecla: t }, "*");
  };

  const alPulsar = function (tipo) {
    return function (e) {
      if (!e.isTrusted) return;
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      const entrada = TABLA[e.code];
      if (!entrada) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (entrada.jugador === miNumero) simular(tipo, entrada.tecla);
      else enviar(entrada.jugador, tipo, entrada.tecla);
    };
  };

  window.addEventListener("keydown", alPulsar("keydown"), true);
  window.addEventListener("keyup", alPulsar("keyup"), true);

  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (d && d.splitTecla === true) simular(d.tipo, d.tecla);
  });
}