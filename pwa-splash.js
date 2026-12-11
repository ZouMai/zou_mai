(() => {
  if (!matchMedia('(display-mode: standalone)').matches && navigator.standalone !== true) return;
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation && navigation.type !== 'navigate') return;

  const splash = new Image();
  splash.alt = '';
  splash.setAttribute('aria-hidden', 'true');
  splash.style.cssText = [
    'position:fixed', 'inset:0', 'width:100%', 'height:100%',
    'object-fit:contain', 'background:#070e22', 'z-index:2147483647',
    'pointer-events:none'
  ].join(';');

  const deadline = performance.now() + 800;
  const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const isWinter = date >= '2026-12-11' && date < '2026-12-28';
  splash.src = isWinter ? 'assets/noel-ecran-entree.webp' : 'assets/zoumai-dojo.webp';
  splash.decode().catch(() => {
    if (!isWinter) throw new Error('Écran indisponible');
    splash.src = 'assets/zoumai-dojo.webp';
    return splash.decode();
  }).then(() => {
    if (performance.now() > deadline || document.hidden) return;
    document.body.append(splash);
    window.setTimeout(() => splash.remove(), 1200);
    window.addEventListener('pagehide', () => splash.remove(), { once: true });
  }).catch(() => {});
})();
