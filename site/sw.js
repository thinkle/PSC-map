/* Cache only the published app and resources actually viewed; no bulk tile downloading. */
const CORE='psc-app-1fc67da278002d15',TILES='psc-viewed-map-v1',ASSETS=["index.html", "basemap.js", "basemap-style.json", "project-policy.js", "meeting-links.js", "project-costs.js", "project-costs.json", "project-metadata.json", "offline.js", "all-projects.geojson", "candidate-projects.geojson", "residences.geojson", "destinations.geojson", "roads.geojson", "existing-sidewalks.geojson", "other-sidewalks.geojson", "existing-crossings.geojson", "vendor/leaflet/LICENSE", "vendor/leaflet/images/layers-2x.png", "vendor/leaflet/images/layers.png", "vendor/leaflet/images/marker-icon-2x.png", "vendor/leaflet/images/marker-icon.png", "vendor/leaflet/images/marker-shadow.png", "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js", "vendor/maplibre/LEAFLET-ADAPTER-LICENSE", "vendor/maplibre/LICENSE.txt", "vendor/maplibre/leaflet-maplibre-gl.js", "vendor/maplibre/maplibre-gl.css", "vendor/maplibre/maplibre-gl.js"];
// A new app version must bypass the browser's older HTTP-cached data files.
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE).then(c=>c.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('psc-app-')&&k!==CORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
let saving=Promise.resolve();
function saveMap(request,response){
  saving=saving.catch(()=>{}).then(async()=>{
    const c=await caches.open(TILES),indexKey=new URL('__viewed_map_index',self.registration.scope).href;
    const saved=await c.match(indexKey);let index=saved?await saved.json():[];
    const bytes=response.type==='opaque'?1000000:(await response.clone().arrayBuffer()).byteLength;
    if(bytes>40000000)return;
    index=index.filter(x=>x.url!==request.url);index.push({url:request.url,bytes});
    await c.put(request,response);
    let total=index.reduce((n,x)=>n+x.bytes,0);
    while(index.length>500||total>40000000){const item=index.shift();total-=item.bytes;await c.delete(item.url);}
    await c.put(indexKey,new Response(JSON.stringify(index),{headers:{'Content-Type':'application/json'}}));
  });return saving;
}
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);if(req.method!=='GET')return;
  const local=url.origin===self.location.origin;
  const path=local?url.pathname.slice(new URL(self.registration.scope).pathname.length):'';
  if(local&&(ASSETS.includes(path)||req.mode==='navigate')){
    event.respondWith(caches.open(CORE).then(async c=>(await c.match(req.mode==='navigate'?'index.html':path))||fetch(req)));return;
  }
  if(!/^(tiles\.openfreemap\.org|[abc]\.tile\.openstreetmap\.org)$/.test(url.hostname))return;
  event.respondWith((async()=>{
    try{const r=await fetch(req);if(r.ok||r.type==='opaque')event.waitUntil(saveMap(req,r.clone()));return r;}
    catch(error){const r=await caches.match(req,{cacheName:TILES});if(r)return r;throw error;}
  })());
});
