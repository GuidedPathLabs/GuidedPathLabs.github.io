/* GPN Central — shared app shell script (prototype) */
let installPrompt = null;
const installBtns = document.querySelectorAll("[data-install-btn]");
const toast = document.getElementById("toast");

function showToast(message, ms){
  if(!toast) return;
  toast.textContent = message;
  toast.style.display = "block";
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(()=>{toast.style.display="none";}, ms || 5200);
}

function isStandalone(){
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}
function isIOS(){
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function setInstallLabel(text){
  installBtns.forEach(btn=>{
    const label = btn.querySelector("[data-label]");
    if(label) label.textContent = text; else btn.textContent = text;
  });
}

if(isStandalone()){
  installBtns.forEach(btn=> btn.style.display = "none");
} else {
  window.addEventListener("beforeinstallprompt", event=>{
    event.preventDefault();
    installPrompt = event;
    setInstallLabel("Install App");
  });
}

installBtns.forEach(btn=>{
  btn.addEventListener("click", async ()=>{
    if(installPrompt){
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if(choice && choice.outcome === "accepted"){
        showToast("Installing GPN Central…");
      }
    } else if(isIOS()){
      showToast("On iPhone/iPad: tap the Share icon in Safari, then choose “Add to Home Screen”.", 7000);
    } else {
      showToast("If install isn't offered yet, open your browser menu and choose “Install app” or “Add to Home screen”.", 6000);
    }
  });
});

window.addEventListener("appinstalled", ()=>{
  showToast("GPN Central has been installed on this device.");
  installBtns.forEach(btn=> btn.style.display = "none");
});

if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load", ()=>{
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  });
}
