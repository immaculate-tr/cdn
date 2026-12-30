const C='studio-v10';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('/api/'))return;
e.respondWith(fetch(r).then(x=>{const k=x.clone();if(x.ok)caches.open(C).then(c=>c.put(r,k));return x}).catch(()=>caches.match(r)))});
