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
const GRUPOS = [
  [["up", "↑"], ["left", "←"], ["down", "↓"], ["right", "→"]],
  [["s1", "H1"], ["s2", "H2"], ["s3", "H3"], ["s4", "H4"], ["s5", "H5"], ["s6", "H6"]]
];
const NOMBRES = {
  Minus: "-", Equal: "=", Insert: "Ins", Delete: "Supr", Home: "Inicio", End: "Fin",
  PageUp: "RePág", PageDown: "AvPág", Space: "Espacio"
};

let config = { jugadores: 2, teclas: {} };
let esperando = null;

function nombre(code) {
  if (NOMBRES[code]) return NOMBRES[code];
  return code.replace(/^Key/, "").replace(/^Digit/, "").replace(/^Arrow/, "Flecha ").replace(/^Numpad/, "Num ");
}
function completar(cfg) {
  cfg.teclas = cfg.teclas || {};
  for (let j = 1; j <= 4; j++) {
    cfg.teclas[j] = Object.assign({}, DEFECTO[j], cfg.teclas[j] || {});
  }
  return cfg;
}
function guardar() {
  chrome.storage.local.set({ splitConfig: config });
}
function aviso(texto) {
  document.getElementById("aviso").textContent = texto;
}

function pintar(mensaje) {
  const cont = document.getElementById("filas");
  cont.innerHTML = "";
  aviso(mensaje || "");
  for (let j = 1; j <= config.jugadores; j++) {
    const caja = document.createElement("div");
    caja.className = "jugador";
    caja.innerHTML = "<b>Jugador " + j + "</b>";
    GRUPOS.forEach(function (grupo) {
      const fila = document.createElement("div");
      fila.className = "fila";
      grupo.forEach(function (a) {
        const activo = esperando && esperando.jugador === j && esperando.accion === a[0];
        const b = document.createElement("button");
        b.className = "tecla" + (activo ? " esperando" : "");
        b.textContent = a[1] + " " + (activo ? "..." : nombre(config.teclas[j][a[0]]));
        b.onclick = function () {
          esperando = { jugador: j, accion: a[0] };
          pintar("Pulsa la tecla (Esc para cancelar)");
        };
        fila.appendChild(b);
      });
      caja.appendChild(fila);
    });
    cont.appendChild(caja);
  }
}

document.addEventListener("keydown", function (e) {
  if (!esperando) return;
  e.preventDefault();
  if (e.code === "Escape") { esperando = null; pintar(); return; }
  for (let j = 1; j <= config.jugadores; j++) {
    for (const k in config.teclas[j]) {
      const esLaMisma = j === esperando.jugador && k === esperando.accion;
      if (config.teclas[j][k] === e.code && !esLaMisma) {
        aviso("Esa tecla ya la usa el jugador " + j);
        return;
      }
    }
  }
  config.teclas[esperando.jugador][esperando.accion] = e.code;
  esperando = null;
  guardar();
  pintar();
});

document.getElementById("jugadores").onchange = function () {
  config.jugadores = Number(this.value);
  esperando = null;
  guardar();
  pintar();
};

document.getElementById("abrir").onclick = function () {
  guardar();
  chrome.tabs.create({ url: "https://pokesurvivor.com/#split" });
  window.close();
};

chrome.storage.local.get("splitConfig", function (r) {
  config = completar(r.splitConfig || { jugadores: 2, teclas: {} });
  document.getElementById("jugadores").value = String(config.jugadores);
  pintar();
});