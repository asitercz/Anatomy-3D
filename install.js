(() => {
  // už běží jako nainstalovaná aplikace
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = 'Stáhnout aplikaci';
  b.style.cssText = 'position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:38';
  let offer = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
  addEventListener('appinstalled', () => b.remove());
  b.onclick = async () => {
    if (offer) { offer.prompt(); await offer.userChoice; offer = null; return; }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    alert(ios ? 'V Safari klepni na Sdílet (čtverec se šipkou) a pak na „Přidat na plochu“.'
              : 'Otevři nabídku prohlížeče a zvol „Instalovat aplikaci“ nebo „Přidat na plochu“.');
  };
  document.body.appendChild(b);
})();
