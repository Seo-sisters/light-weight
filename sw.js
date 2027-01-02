// 운동기록 오프라인 캐시 — 앱 업데이트 시 버전 숫자만 올리면 됩니다.
const CACHE='wlog-4.10.0';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin&&!/^(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(u.hostname))return;
  const net=fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r});
  const timeout=new Promise((_,rej)=>setTimeout(()=>rej('t'),2500));
  e.respondWith(Promise.race([net,timeout]).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')||net)));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}if(self.clients.openWindow)return self.clients.openWindow('./')}))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'라잇웨잇',body:e.data?e.data.text():''}}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const ios=/iPhone|iPad|Macintosh/.test(self.navigator.userAgent);
    if(!ios&&cs.some(c=>c.visibilityState==='visible'&&c.focused))return;
    return self.registration.showNotification(d.title||'라잇웨잇',{body:d.body||'',tag:d.tag||'lw',renotify:true,vibrate:[250,120,250],icon:'icon-192.png',badge:'icon-192.png'})}))});
