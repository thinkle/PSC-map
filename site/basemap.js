/* Presentation only: a road-focused OSM-derived vector style, with the
   standard raster map available as an explicit choice and load fallback. */
(function(root){
  const MAPLIBRE='vendor/maplibre/maplibre-gl.js';
  const BRIDGE='vendor/maplibre/leaflet-maplibre-gl.js';
  function script(src){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=()=>reject(new Error('Could not load map renderer'));document.head.append(el);});}
  function create(map){
    const osm=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
    const pane=map.createPane('streetBasemap');pane.style.zIndex=210;pane.style.opacity=0;pane.style.pointerEvents='none';
    let desired='street',layer=null,loaded=false,pending=null,lastMessage='';
    const publish=(mode,message='')=>{lastMessage=message;map.fire('psc:basemap',{mode,message});};
    function display(){
      const street=desired==='street'&&loaded;
      pane.style.opacity=street?'1':'0';
      if(street){map.removeLayer(osm);if(layer)map.attributionControl.addAttribution(layer.getAttribution());}
      else{if(!map.hasLayer(osm))osm.addTo(map);if(layer)map.attributionControl.removeAttribution(layer.getAttribution());}
      publish(street?'street':'osm');
    }
    async function prepare(){
      if(loaded)return;
      if(pending)return pending;
      pending=(async()=>{
        const css=document.createElement('link');css.rel='stylesheet';css.href='vendor/maplibre/maplibre-gl.css';document.head.append(css);
        if(!root.maplibregl)await script(MAPLIBRE);
        if(!L.maplibreGL)await script(BRIDGE);
        if(!L.maplibreGL)throw new Error('Vector map renderer unavailable');
        layer=L.maplibreGL({pane:'streetBasemap',interactive:false,
          style:new URL('basemap-style.json',location.href).href}).addTo(map);
        await new Promise((resolve,reject)=>{
          const gl=layer.getMaplibreMap();
          const timeout=setTimeout(()=>reject(new Error('Street map did not load')),20000);
          gl.once('load',()=>{clearTimeout(timeout);resolve();});
          // Missing tiles at an unvisited zoom are expected offline. Keep the
          // vector map and available tiles rather than replacing the entire map.
          gl.on('error',()=>{});
        });
        loaded=true;
      })().catch(error=>{if(layer){map.removeLayer(layer);layer=null;}pending=null;throw error;});
      return pending;
    }
    async function choose(mode){
      desired=mode;
      if(mode==='osm'){display();return;}
      publish('street','Loading street map…');
      try{await prepare();display();}
      catch(error){console.warn('Street basemap fallback:',error.message);if(desired==='street'){desired='osm';display();publish('osm','Street map unavailable; showing standard OpenStreetMap.');}}
    }
    choose('street');
    return {choose,osm,get mode(){return desired;},get ready(){return loaded;},get message(){return lastMessage;}};
  }
  root.PSCBasemap={create};
})(globalThis);
