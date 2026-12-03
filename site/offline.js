(function(){
  const hadController=!!navigator.serviceWorker?.controller;
  let ready=false,updateReady=false;
  function status(message){const el=document.getElementById('offlinestatus');if(!el)return;el.textContent=message;
    if(updateReady){const b=document.createElement('button');b.className='mini';b.textContent='Reload updated map';b.onclick=()=>location.reload();el.append(' ',b);}}
  if(!('serviceWorker' in navigator)){status('Offline saving is unavailable in this browser.');return;}
  function update(){status(updateReady?'A new map version is saved.':ready?(navigator.onLine?'Ready offline · viewed background map areas are saved':'Offline · projects work; background coverage depends on previously viewed areas'):'Preparing offline copy…');}
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController){updateReady=true;update();}});
  window.addEventListener('online',update);window.addEventListener('offline',update);
  window.addEventListener('load',async()=>{
    update();try{await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;ready=true;update();}
    catch{status('Offline copy could not be saved. Keep this page open while presenting.');}
  });
})();
