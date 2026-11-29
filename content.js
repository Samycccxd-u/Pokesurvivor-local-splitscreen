// Si la dirección termina en #split, la pantalla se parte en 2, 3 o 4
if (location.hash === "#split" && window.top === window) {
  window.stop();
  document.documentElement.innerHTML = "<head><title>Pantalla dividida</title></head><body></body>";
  chrome.storage.local.get("splitConfig", function (r) {
    const n = (r.splitConfig && r.splitConfig.jugadores) || 2;
    document.body.style.cssText =
      "margin:0;background:#000;display:grid;grid-template-columns:1fr 1fr;" +
      "grid-template-rows:" + (n > 2 ? "1fr 1fr" : "1fr") + ";gap:2px;height:100vh";
    for (let k = 1; k <= n; k++) {
      const f = document.createElement("iframe");
      f.name = "split-" + k;
      f.src = "https://pokesurvivor.com/";
      f.style.cssText = "width:100%;height:100%;border:0";
      document.body.appendChild(f);
    }
  });
}