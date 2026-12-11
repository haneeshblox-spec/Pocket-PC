/* Pocket PC 5.0 — Touch-first tools and reliability fixes */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say=s=>{if(typeof toast==="function")toast(s);};
const baseRender=renderWindows;
function stableRender(){
 const host=$(".workspace"), bounds=host?host.getBoundingClientRect():{left:0,top:0};
 const positions=new Map();
 $$(".window").forEach(el=>{
  const w=state.windows.find(x=>x.id===el.dataset.id);
  if(!w||w.max||w.snap)return;
  const r=el.getBoundingClientRect();
  positions.set(w.id,{left:r.left-bounds.left,top:r.top-bounds.top,width:r.width,height:r.height});
 });
 baseRender();
 $$(".window").forEach(el=>{
  const w=state.windows.find(x=>x.id===el.dataset.id);
  if($("#pp50Pad",el))el.classList.add("pp50-touchpad-window");
  const p=w&&positions.get(w.id);
  if(p&&!w.max&&!w.snap){
   el.style.transform="none";el.style.left=Math.max(0,p.left)+"px";el.style.top=Math.max(0,p.top)+"px";
   el.style.width=Math.min(p.width,host.clientWidth)+"px";el.style.height=Math.min(p.height,host.clientHeight)+"px";
  }
 });
 bindPad();refreshTasks();
}
renderWindows=stableRender;

let cursor=null,cx=0,cy=0,pointer=null,start=null,moved=false;
function drawCursor(){if(cursor){cursor.style.left=cx+"px";cursor.style.top=cy+"px";}}
function ensureCursor(){
 const desktop=$(".desktop");if(!desktop)return;
 if(!cursor){
  cursor=document.createElement("div");cursor.className="pp50-cursor";cursor.setAttribute("aria-hidden","true");
  cursor.innerHTML='<svg viewBox="0 0 24 30" width="22" height="28"><path d="M2 1 L2 24 L8 18 L12 28 L16 26 L12 16 L21 16 Z" fill="#fff" stroke="#17243e" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  desktop.appendChild(cursor);const r=desktop.getBoundingClientRect();cx=Math.round(r.width*.22);cy=Math.round(r.height*.28);
 }
 drawCursor();
}
function movePointer(dx,dy){
 const desktop=$(".desktop");if(!desktop)return;const r=desktop.getBoundingClientRect();
 cx=Math.max(2,Math.min(r.width-5,cx+dx));cy=Math.max(2,Math.min(r.height-7,cy+dy));drawCursor();
}
function pointerTarget(){
 const desktop=$(".desktop");if(!desktop)return null;const r=desktop.getBoundingClientRect();
 const padWindow=$("#pp50Pad")?.closest(".window");
 return document.elementsFromPoint(r.left+cx,r.top+cy).find(node=>{
  if(!(node instanceof HTMLElement)||node===cursor)return false;
  if(node.closest(".pp50-touchpad-window"))return false;
  if(padWindow&&node.closest(".window")===padWindow)return false;
  if(node.closest(".pc40-lock-screen"))return false;
  return true;
 })||null;
}
function clickPointer(kind){
 const target=pointerTarget();if(!target){say("Move the pointer outside the touchpad window first.");return;}
 if(kind==="right"){target.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,button:2}));say("Right-click sent");}
 else{const control=target.closest("button,a,input,textarea,select,[role=button],[data-app]")||target;control.click();say("Click sent");}
}
function scrollPointer(amount){
 let node=pointerTarget();
 while(node&&node!==document.body){const style=getComputedStyle(node);if(/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight)break;node=node.parentElement;}
 if(node&&node!==document.body)node.scrollBy({top:amount,behavior:"smooth"});
}
function bindPad(){
 const pad=$("#pp50Pad");if(!pad||pad.dataset.bound)return;pad.dataset.bound="1";
 pad.addEventListener("pointerdown",e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);ensureCursor();pointer={x:e.clientX,y:e.clientY};start={x:e.clientX,y:e.clientY};moved=false;});
 pad.addEventListener("pointermove",e=>{
  if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  if(Math.abs(e.clientX-start.x)+Math.abs(e.clientY-start.y)>5)moved=true;
  movePointer(dx*1.7,dy*1.7);pointer={x:e.clientX,y:e.clientY};
 });
 const finish=e=>{if(pointer&&!moved)clickPointer("left");pointer=null;start=null;moved=false;try{if(pad.hasPointerCapture(e.pointerId))pad.releasePointerCapture(e.pointerId);}catch(_){}};
 pad.addEventListener("pointerup",finish);pad.addEventListener("pointercancel",()=>{pointer=null;start=null;moved=false;});
}
function trackpadUI(){
 return '<div class="pp50-trackpad"><div><b>Touchpad</b><p>Slide your finger to move the pointer. Tap to click.</p></div><div id="pp50Pad" class="pp50-pad" aria-label="Pocket PC virtual touchpad"><span>⌖</span><small>MOVE POINTER HERE</small></div><div class="pp50-pad-actions"><button data-pp50-click="right">Right click</button><button class="primary" data-pp50-click="left">Left click</button><button data-pp50-click="double">Double click</button></div><div class="pp50-pad-actions"><button data-pp50-scroll="-400">↑ Scroll</button><button data-pp50-scroll="400">↓ Scroll</button><button data-pp50-center>Center</button></div><p class="muted">This pointer works inside Pocket PC only. Android system controls remain outside the browser.</p></div>';
}
function taskRows(){
 if(!state.windows.length)return '<div class="pp50-empty">No apps are currently open.</div>';
 return state.windows.map(w=>{
  const app=apps[w.app]||{name:w.app,icon:"▣"},status=w.min?"Minimized":w.max?"Maximized":w.snap?"Snapped":"Running";
  return '<div class="pp50-task-row"><span>'+esc(app.icon)+'</span><div><b>'+esc(app.name)+'</b><small>'+status+'</small></div><button data-pp50-focus="'+esc(w.id)+'">Switch</button><button data-pp50-close="'+esc(w.id)+'" aria-label="Close app">×</button></div>';
 }).join("");
}
function taskUI(){
 return '<div class="pp50-manager"><header><div><small>POCKET PC MONITOR</small><h2>Task Manager</h2><p>Manage your open Pocket PC windows.</p></div><strong id="pp50Count">'+state.windows.length+'</strong></header><div class="pp50-stats"><div><small>Screen</small><b>'+screen.width+' × '+screen.height+'</b></div><div><small>Device memory hint</small><b>'+(navigator.deviceMemory?navigator.deviceMemory+" GB":"Not reported")+'</b></div><div><small>Connection</small><b id="pp50Online">'+(navigator.onLine?"Online":"Offline")+'</b></div><div><small>Storage estimate</small><b id="pp50Storage">Checking…</b></div><div><small>Battery</small><b id="pp50Battery">Not available</b></div><div><small>Platform</small><b>'+esc(navigator.userAgentData?.platform||navigator.platform||"Browser")+'</b></div></div><div class="pp50-list-head"><b>Running apps</b><button data-pp50-refresh>Refresh</button></div><div id="pp50Rows">'+taskRows()+'</div><p class="muted">Metrics come from browser APIs and may not be available on every phone.</p></div>';
}
function refreshTasks(){
 const rows=$("#pp50Rows");if(rows)rows.innerHTML=taskRows();
 const count=$("#pp50Count");if(count)count.textContent=String(state.windows.length);
 const online=$("#pp50Online");if(online)online.textContent=navigator.onLine?"Online":"Offline";
 const storage=$("#pp50Storage");
 if(storage&&navigator.storage?.estimate)navigator.storage.estimate().then(x=>{if(storage.isConnected){const used=Number(x.usage||0),quota=Number(x.quota||0);storage.textContent=quota?(used/1048576).toFixed(1)+" / "+(quota/1048576).toFixed(0)+" MB":"Not reported";}}).catch(()=>{if(storage.isConnected)storage.textContent="Not available";});
 const battery=$("#pp50Battery");
 if(battery&&navigator.getBattery)navigator.getBattery().then(x=>{if(battery.isConnected)battery.textContent=Math.round(x.level*100)+"%"+(x.charging?" · charging":"");}).catch(()=>{if(battery.isConnected)battery.textContent="Not available";});
}
function runCodeFixed(){
 const source=$("#codeArea")?.value||"",output=$("#codeOutput");if(!output)return;
 if(!window.Worker||!window.Blob||!URL.createObjectURL){output.textContent="Worker sandbox is not supported in this browser.";return;}
 output.textContent="Running…";
 const workerSource=[
  "self.fetch=undefined;self.XMLHttpRequest=undefined;self.WebSocket=undefined;self.EventSource=undefined;self.importScripts=undefined;self.indexedDB=undefined;self.caches=undefined;",
  "const send=(type,value)=>self.postMessage({type,value});",
  "self.console={log:(...a)=>send('log',a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')),info:(...a)=>send('log',a.map(String).join(' ')),warn:(...a)=>send('log','Warning: '+a.map(String).join(' ')),error:(...a)=>send('error',a.map(String).join(' ')),clear:()=>send('clear','')};",
  "self.onmessage=async e=>{try{const fn=new Function(e.data);const value=fn();if(value&&typeof value.then==='function')await value;send('done','Execution finished.');}catch(err){send('error',err&&err.stack||String(err));}};"
 ].join("\n");
 let worker=null,url=null,finished=false,timer=null;const lines=[];
 const finish=message=>{if(finished)return;finished=true;clearTimeout(timer);if(worker)worker.terminate();if(url)URL.revokeObjectURL(url);if(message)lines.push(message);output.textContent=lines.join("\n")||"Execution finished.";};
 try{
  url=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));worker=new Worker(url);
  timer=setTimeout(()=>finish("Execution stopped after 3 seconds."),3000);
  worker.onmessage=e=>{const d=e.data||{};if(d.type==="clear")lines.length=0;else if(d.type==="log"||d.type==="error")lines.push(String(d.value));else if(d.type==="done"){finish(d.value);return;}if(!finished)output.textContent=lines.join("\n");};
  worker.onerror=e=>{lines.push("Worker error: "+e.message);finish();};worker.postMessage(source);
 }catch(e){if(timer)clearTimeout(timer);if(worker)worker.terminate();if(url)URL.revokeObjectURL(url);output.textContent="Could not start code: "+e.message;}
}
function exportWebProject(){
 const markup=$("#pc40Html")?.value||"",css=$("#pc40Css")?.value||"",js=($("#pc40Js")?.value||"").replace(/<\/script/gi,"<\\/script");
 const content='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Pocket PC Project</title><style>'+css+'</style></head><body>'+markup+'<script>'+js+'<\/script></body></html>';
 const url=URL.createObjectURL(new Blob([content],{type:"text/html;charset=utf-8"})),a=document.createElement("a");
 a.href=url;a.download="pocket-pc-project.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);say("HTML project exported");
}
apps.trackpad={name:"Touchpad",icon:"🖱️",render:trackpadUI};
apps.taskmanager={name:"Task Manager",icon:"📊",render:taskUI};
for(const host of [$(".desktop-icons"),$(".app-grid")]){
 if(!host)continue;
 for(const [id,icon,name] of [["trackpad","🖱️","Touchpad"],["taskmanager","📊","Task Manager"]]){
  if(host.querySelector('[data-app="'+id+'"]'))continue;
  const b=document.createElement("button");b.dataset.app=id;b.textContent=icon;const small=document.createElement("small");small.textContent=name;b.appendChild(small);host.appendChild(b);
 }
}
document.addEventListener("click",e=>{
 const click=e.target.closest("[data-pp50-click]"),scroll=e.target.closest("[data-pp50-scroll]"),focus=e.target.closest("[data-pp50-focus]"),close=e.target.closest("[data-pp50-close]");
 if(click){const kind=click.dataset.pp50Click;if(kind==="double"){clickPointer("left");setTimeout(()=>clickPointer("left"),90);}else clickPointer(kind);}
 else if(scroll)scrollPointer(Number(scroll.dataset.pp50Scroll)||0);
 else if(e.target.closest("[data-pp50-center]")){const r=$(".desktop").getBoundingClientRect();cx=r.width/2;cy=r.height/2;ensureCursor();}
 else if(focus)focusWindow(focus.dataset.pp50Focus);
 else if(close)closeWindow(close.dataset.pp50Close);
 else if(e.target.closest("[data-pp50-refresh]"))refreshTasks();
 else if(e.target.closest("[data-pp50-export]"))exportWebProject();
 else return;
 e.preventDefault();
});
window.addEventListener("resize",()=>{const r=$(".desktop")?.getBoundingClientRect();if(r){cx=Math.min(cx,r.width-5);cy=Math.min(cy,r.height-7);drawCursor();}});
window.addEventListener("online",refreshTasks);window.addEventListener("offline",refreshTasks);
document.addEventListener("input",e=>{
 if(!["pc40Html","pc40Css","pc40Js"].includes(e.target.id))return;
 clearTimeout(window.pp50SaveTimer);
 window.pp50SaveTimer=setTimeout(()=>{try{localStorage.setItem("pp40-webstudio",JSON.stringify({html:$("#pc40Html")?.value||"",css:$("#pc40Css")?.value||"",js:$("#pc40Js")?.value||""}));}catch(_){}},700);
});
const oldStudio=apps.webstudio.render;
apps.webstudio.render=()=>oldStudio().replace('<button class="ui-btn" data-pc40-action="save-project">Save</button>','<button class="ui-btn" data-pc40-action="save-project">Save</button><button class="ui-btn" data-pp50-export>Export HTML</button>');
runCode=runCodeFixed;
window.PocketPC=Object.assign(window.PocketPC||{},{version:"5.0",refreshTasks,exportWebProject});
window.addEventListener("load",refreshTasks);setInterval(refreshTasks,15000);
})();