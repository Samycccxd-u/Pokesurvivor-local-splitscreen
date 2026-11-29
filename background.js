// Reenvía cada tecla a las demás ventanas con el juego abierto
chrome.runtime.onMessage.addListener(function (msg, sender) {
  chrome.tabs.query({ url: "https://pokesurvivor.com/*" }, function (tabs) {
    for (const tab of tabs) {
      if (tab.id !== sender.tab.id) {
        chrome.tabs.sendMessage(tab.id, msg);
      }
    }
  });
});