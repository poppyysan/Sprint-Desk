// Keeps a copy of the app on the device so it opens without internet.
const CACHE='sprint-desk-1';
const SDK=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/12.4.0/firebase-${n}-compat.js`);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./',...SDK])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const page=e.request.mode==='navigate'&&url.origin===location.origin;
  const asset=url.href.startsWith('https://www.gstatic.com/firebasejs/')||url.hostname.startsWith('fonts.');
  if(page) // newest version when online, saved copy when offline
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put('./',copy))}return r}).catch(()=>caches.match('./')));
  else if(asset)
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r})));
});
