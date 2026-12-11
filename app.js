const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={windows:[],notes:localStorage.getItem('pp-notes')||'Welcome to Pocket PC!\n\nYour notes are saved on this device.',files:['Welcome.txt','Ideas.md','Documents','Downloads','Pictures'],toggles:{wifi:true,bluetooth:true,dark:false,sound:true}};
const apps={
files:{name:'File Explorer',icon:'📁',render:filesUI},browser:{name:'Pocket Browser',icon:'🌐',render:browserUI},notes:{name:'Notes',icon:'📝',render:notesUI},calculator:{name:'Calculator',icon:'🧮',render:calcUI},terminal:{name:'Terminal',icon:'⌘',render:terminalUI},settings:{name:'Settings',icon:'⚙️',render:settingsUI},calendar:{name:'Calendar',icon:'📅',render:calendarUI},gallery:{name:'Gallery',icon:'🖼️',render:galleryUI},code:{name:'Code Studio',icon:'💻',render:codeUI}};
function filesUI(){return '<div class="toolbar"><button class="ui-btn" onclick="newFolder()">＋ New folder</button><button class="ui-btn" onclick="pickFiles()">↑ Import files</button></div><div class="file-list">'+state.files.map((f,i)=>'<button class="file-item" onclick="openFile('+i+')">'+(f.includes('.')?'📄':'📁')+'<br><small>'+esc(f)+'</small></button>').join('')+'</div><input id="filePicker" type="file" multiple hidden onchange="importFiles(this.files)">'}
function browserUI(){return '<p class="muted">Open a website in your browser</p><div class="browser-box"><input id="urlInput" placeholder="Search or enter website"><button class="ui-btn primary" onclick="browse()">Go</button></div><div style="display:flex;gap:7px;margin-top:12px;flex-wrap:wrap"><button onclick="setUrl(\'https://google.com\')">Google</button><button onclick="setUrl(\'https://youtube.com\')">YouTube</button><button onclick="setUrl(\'https://wikipedia.org\')">Wikipedia</button></div><p class="muted">For security, websites open in a separate browser tab.</p>'}
function notesUI(){return '<div class="toolbar"><button class="ui-btn primary" onclick="saveNotes()">Save note</button><span class="muted">Stored on this device</span></div><textarea id="noteArea" class="note-area">'+esc(state.notes)+'</textarea>'}
function calcUI(){return '<input id="calcDisplay" class="calc-display" value="0" readonly><div class="calc-grid">'+['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','⌫','0','.','='].map(k=>'<button onclick="calcKey(\''+k+'\')">'+k+'</button>').join('')+'</div>'}
function terminalUI(){return '<div id="terminalScreen" class="terminal"><div>Pocket PC Terminal v3.1</div><div>Type help to see available commands.</div><div>user@pocketpc:~$ <input id="termInput" autocomplete="off" onkeydown="if(event.key===\'Enter\')runCommand()"></div></div>'}
function settingsUI(){return '<h3>System settings</h3><p>Personalize your Pocket PC experience.</p><button onclick="toast(\'Wallpaper options coming soon\')">🖼 Change wallpaper</button> <button onclick="toast(\'This is a browser-based desktop simulation\')">ℹ About</button><p class="muted">Pocket PC web edition · Version 3.1</p>'}
function calendarUI(){let d=new Date(),first=new Date(d.getFullYear(),d.getMonth(),1).getDay(),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return '<h3>'+d.toLocaleString('default',{month:'long',year:'numeric'})+'</h3><div class="calendar-grid">'+['S','M','T','W','T','F','S'].map(x=>'<div class="muted">'+x+'</div>').join('')+Array(first).fill('<div></div>').join('')+Array.from({length:days},(_,i)=>'<div class="'+(i+1===d.getDate()?'today':'')+'">'+(i+1)+'</div>').join('')+'</div>'}
function galleryUI(){return '<div class="gallery-placeholder"><div style="font-size:50px">🌄</div><b>Your gallery</b><p class="muted">Import images from File Explorer to see them here.</p><button onclick="pickFiles()">＋ Import photos</button></div>'}
function codeUI(){return '<div class="toolbar"><button class="ui-btn primary" onclick="saveCode()">Save</button><button class="ui-btn" onclick="runCode()">▶ Run</button><span class="muted">main.js</span></div><textarea id="codeArea" class="note-area" spellcheck="false" style="font-family:ui-monospace,monospace">// Pocket Code Studio\nconsole.log("Hello from Pocket PC!");</textarea><pre id="codeOutput"></pre>'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openApp(id){if(!apps[id])return;$('#startPanel').classList.add('hidden');$('#quickPanel').classList.add('hidden');let old=state.windows.find(w=>w.app===id);if(old){old.min=false;renderWindows();return}state.windows.push({id:String(Date.now()+Math.random()),app:id,min:false,max:false});renderWindows()}
function ppOriginalRenderWindows(){let host=$('#windows');host.innerHTML=state.windows.filter(w=>!w.min).map(w=>'<section class="window '+(w.max?'maximized':'')+'" data-id="'+w.id+'"><div class="window-head"><span>'+apps[w.app].icon+'</span><b class="window-title">'+apps[w.app].name+'</b><div class="window-controls"><button onclick="minWindow(\''+w.id+'\')">−</button><button onclick="maxWindow(\''+w.id+'\')">□</button><button class="close" onclick="closeWindow(\''+w.id+'\')">×</button></div></div><div class="window-body">'+apps[w.app].render()+'</div></section>').join('');$('#taskApps').innerHTML=state.windows.map(w=>'<button class="task-app '+(!w.min?'active':'')+'" onclick="focusWindow(\''+w.id+'\')">'+apps[w.app].icon+'</button>').join('');host.querySelectorAll('.window').forEach((el,i)=>{el.style.zIndex=8+i;el.querySelector('.window-head').addEventListener('pointerdown',e=>dragStart(e,el))})}
function closeWindow(id){state.windows=state.windows.filter(w=>w.id!==id);renderWindows()}function minWindow(id){let w=state.windows.find(w=>w.id===id);if(w)w.min=true;renderWindows()}function maxWindow(id){let w=state.windows.find(w=>w.id===id);if(w)w.max=!w.max;renderWindows()}function focusWindow(id){let w=state.windows.find(w=>w.id===id);if(w){w.min=false;renderWindows()}}
function dragStart(e,el){if(e.target.closest('button')||el.classList.contains('maximized'))return;let r=el.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=r.left,oy=r.top;el.style.transform='none';el.style.left=ox+'px';el.style.top=oy+'px';function move(ev){el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth,ox+ev.clientX-sx))+'px';el.style.top=Math.max(40,Math.min(innerHeight-el.offsetHeight-62,oy+ev.clientY-sy))+'px'}function end(){window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end)}window.addEventListener('pointermove',move);window.addEventListener('pointerup',end)}
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function saveNotes(){state.notes=$('#noteArea').value;localStorage.setItem('pp-notes',state.notes);toast('Note saved on this device')}
function calcKey(k){let d=$('#calcDisplay'),v=d.value;if(k==='AC')d.value='0';else if(k==='⌫')d.value=v.length>1?v.slice(0,-1):'0';else if(k==='±')d.value=String(-Number(v));else if(k==='='){try{let x=v.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/[^0-9.+*/()%\-]/g,'');if(!x||!/^[0-9.+*/()%\-]+$/.test(x))throw 0;let n=Function('"use strict";return ('+x+')')();d.value=Number.isFinite(n)?String(n):'Error'}catch{d.value='Error'}}else d.value=v==='0'?k:v+k}
function runCommand(){let input=$('#termInput'),screen=$('#terminalScreen'),cmd=input.value.trim(),out={help:'Commands: help, date, time, whoami, apps, clear',date:new Date().toDateString(),time:new Date().toLocaleTimeString(),whoami:'Pocket PC user',apps:'Files · Browser · Notes · Calculator · Calendar · Gallery · Code Studio'}[cmd];if(cmd==='clear'){screen.innerHTML='';input.value='';return}let line=document.createElement('div');line.textContent='user@pocketpc:~$ '+cmd;let result=document.createElement('div');result.textContent=out??(cmd?'Command not found: '+cmd:'');screen.insertBefore(line,input.parentElement);screen.insertBefore(result,input.parentElement);input.value='';screen.scrollTop=screen.scrollHeight}
function browse(){let v=$('#urlInput').value.trim();if(!v)return;if(!/^https?:\/\//i.test(v))v='https://www.google.com/search?q='+encodeURIComponent(v);window.open(v,'_blank','noopener,noreferrer')}function setUrl(v){$('#urlInput').value=v;browse()}
function newFolder(){let n='New folder',i=1;while(state.files.includes(n))n='New folder ('+i+++')';state.files.push(n);renderWindows();toast('Folder created')}
function openFile(i){let f=state.files[i];if(f.endsWith('.txt')||f.endsWith('.md'))openApp('notes');else toast(f+' is a folder in this demo')}
function pickFiles(){$('#filePicker')?.click()||toast('Open File Explorer to import files')}function importFiles(files){for(let f of files)state.files.push(f.name);renderWindows();toast(files.length+' file(s) added to demo list')}
function saveCode(){localStorage.setItem('pp-code',$('#codeArea').value);toast('Code saved locally')}function runCode(){let output=$('#codeOutput');try{let logs=[];new Function('console',{log:(...a)=>logs.push(a.join(' '))})($('#codeArea').value);output.textContent=logs.join('\n')||'Code executed.'}catch(e){output.textContent='Error: '+e.message}}
function updateClock(){let d=new Date();$('#trayClock').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});$('#trayDate').textContent=d.toLocaleDateString([],{month:'short',day:'numeric'});$('#topDate').textContent=d.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});$('#quickClock').textContent=d.toLocaleString()}
$('#startBtn').onclick=()=>{$('#startPanel').classList.toggle('hidden');$('#quickPanel').classList.add('hidden')};$('#quickBtn').onclick=$('#trayQuick').onclick=()=>{$('#quickPanel').classList.toggle('hidden');$('#startPanel').classList.add('hidden')};$('#closeQuick').onclick=()=>$('#quickPanel').classList.add('hidden');$('#powerBtn').onclick=()=>{if(confirm('Restart Pocket PC?'))location.reload()};$$('[data-app]').forEach(b=>b.onclick=()=>openApp(b.dataset.app));$$('[data-toggle]').forEach(b=>b.onclick=()=>{let k=b.dataset.toggle;state.toggles[k]=!state.toggles[k];b.classList.toggle('active',state.toggles[k]);if(k==='dark')$('.desktop').style.filter=state.toggles[k]?'brightness(.75)':'none';toast(k+' '+(state.toggles[k]?'enabled':'disabled'))});$('#brightness').oninput=e=>$('.desktop').style.filter='brightness('+e.target.value/100+')';$('#appSearch').oninput=e=>$$('.app-grid button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'flex':'none');window.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#startPanel').classList.add('hidden');$('#quickPanel').classList.add('hidden')}});updateClock();setInterval(updateClock,1000);setTimeout(()=>{$('#boot').classList.add('hidden');$('#desktop').classList.remove('hidden')},900);

// Pocket PC 3.0 — productivity, persistence and mobile polish
const ppStore = {
  read(key, fallback){ try { const v=localStorage.getItem('pp3-'+key); return v===null?fallback:JSON.parse(v); } catch { return fallback; } },
  write(key,value){ try { localStorage.setItem('pp3-'+key,JSON.stringify(value)); } catch { toast('Storage is full. Export or remove some files.'); } }
};
state.todos = ppStore.read('todos', []);
state.files = ppStore.read('files', state.files);
state.wallpaper = ppStore.read('wallpaper', 0);
state.notes = localStorage.getItem('pp-notes') || state.notes;
const wallpapers = [
  'radial-gradient(ellipse at 18% 20%,#4e7fc0 0,transparent 42%),radial-gradient(ellipse at 82% 78%,#704db2 0,transparent 44%),linear-gradient(135deg,#101d3b,#172d4a 55%,#101629)',
  'radial-gradient(ellipse at 70% 18%,#e18b77 0,transparent 38%),radial-gradient(ellipse at 20% 80%,#6c70c8 0,transparent 48%),linear-gradient(140deg,#182b55,#283d70)',
  'radial-gradient(ellipse at 50% 0%,#3e9b91 0,transparent 45%),radial-gradient(ellipse at 10% 90%,#4056a8 0,transparent 50%),linear-gradient(135deg,#101e37,#172c42)',
  'radial-gradient(ellipse at 85% 25%,#bd78a6 0,transparent 40%),radial-gradient(ellipse at 12% 75%,#4b72b6 0,transparent 48%),linear-gradient(135deg,#20203f,#11172d)'
];
const todoUI=()=>'<div class="pp-todo"><form id="todoForm" class="toolbar"><input id="todoInput" placeholder="What needs to get done?" required><button class="ui-btn primary">Add task</button></form><div id="todoList">'+todoListHTML()+'</div><div class="muted pp-footnote">Tasks stay saved on this device.</div></div>';
function todoListHTML(){return state.todos.length?state.todos.map((t,i)=>'<div class="pp-todo-row"><label><input type="checkbox" '+(t.done?'checked':'')+' onchange="toggleTodo('+i+')"><span class="'+(t.done?'done':'')+'">'+esc(t.text)+'</span></label><button onclick="deleteTodo('+i+')" aria-label="Delete task">×</button></div>').join(''):'<div class="pp-empty">✨ Nothing on your list yet. Add your first task.</div>'}
function toggleTodo(i){state.todos[i].done=!state.todos[i].done;ppStore.write('todos',state.todos);$('#todoList').innerHTML=todoListHTML()}
function deleteTodo(i){state.todos.splice(i,1);ppStore.write('todos',state.todos);$('#todoList').innerHTML=todoListHTML()}
function timerUI(){return '<div class="pp-timer"><div id="timerFace">05:00</div><div class="toolbar"><button class="ui-btn" onclick="timerAdjust(-60)">− 1 min</button><button class="ui-btn primary" id="timerStart" onclick="timerToggle()">Start</button><button class="ui-btn" onclick="timerReset()">Reset</button><button class="ui-btn" onclick="timerAdjust(60)">+ 1 min</button></div><p class="muted">A simple focus timer. Keep Pocket PC open while it runs.</p></div>'}
let timerSeconds=300,timerRunning=false,timerInterval=null;
function timerPaint(){let f=$('#timerFace');if(f)f.textContent=String(Math.floor(timerSeconds/60)).padStart(2,'0')+':'+String(timerSeconds%60).padStart(2,'0');let b=$('#timerStart');if(b)b.textContent=timerRunning?'Pause':'Start'}
function timerToggle(){timerRunning=!timerRunning;if(timerInterval)clearInterval(timerInterval);if(timerRunning)timerInterval=setInterval(()=>{if(timerSeconds>0)timerSeconds--;else{timerRunning=false;clearInterval(timerInterval);toast('Focus session complete!');}timerPaint()},1000);timerPaint()}
function timerAdjust(n){timerSeconds=Math.max(0,Math.min(5999,timerSeconds+n));timerPaint()}
function timerReset(){timerRunning=false;clearInterval(timerInterval);timerSeconds=300;timerPaint()}
function systemUI(){return '<div class="pp-system"><div class="pp-system-hero"><div class="pp-system-orb">P</div><div><b>Pocket PC</b><div class="muted">Mobile desktop environment</div><small>Version 3.1 · Web edition</small></div></div><div class="pp-stat-grid"><div><small>Screen</small><b>'+screen.width+' × '+screen.height+'</b></div><div><small>Platform</small><b>'+esc(navigator.platform||'Browser')+'</b></div><div><small>Language</small><b>'+esc(navigator.language)+'</b></div><div><small>Memory</small><b>'+((navigator.deviceMemory||'—')+' GB')+'</b></div><div><small>Online</small><b>'+(navigator.onLine?'Connected':'Offline')+'</b></div><div><small>Storage</small><b>Local device</b></div></div><p class="muted">Pocket PC runs inside your browser. It cannot replace Android or run desktop .exe applications, but its built-in tools work directly on your phone.</p></div>'}
function readerUI(){return '<div class="toolbar"><input id="readerTitle" placeholder="Document title" value="My document"><button class="ui-btn primary" onclick="saveDocument()">Save</button><button class="ui-btn" onclick="downloadDocument()">Export .txt</button></div><textarea id="readerText" class="note-area" placeholder="Start writing...">'+esc(ppStore.read('document',''))+'</textarea><p class="muted pp-footnote">Autosaved locally as you type.</p>'}
function saveDocument(){ppStore.write('document',$('#readerText').value);toast('Document saved')}
function downloadDocument(){let a=document.createElement('a'),blob=new Blob([$('#readerText').value],{type:'text/plain'});a.href=URL.createObjectURL(blob);a.download=(($('#readerTitle').value||'document').replace(/[^a-z0-9-_]/gi,'_'))+'.txt';a.click();URL.revokeObjectURL(a.href)}
apps.todo={name:'To-do',icon:'✅',render:todoUI};
apps.timer={name:'Focus Timer',icon:'⏱️',render:timerUI};
apps.system={name:'System Info',icon:'🖥️',render:systemUI};
apps.reader={name:'Documents',icon:'📄',render:readerUI};
function openApp(id){if(!apps[id])return;$('#startPanel').classList.add('hidden');$('#quickPanel').classList.add('hidden');let old=state.windows.find(w=>w.app===id);if(old){old.min=false;renderWindows();return}state.windows.push({id:String(Date.now()+Math.random()),app:id,min:false,max:false});renderWindows()}
function renderWindows(){ppOriginalRenderWindows();$('#windows').querySelectorAll('.window').forEach(el=>{let body=el.querySelector('.window-body');if(body&&!body.dataset.ppBound){body.dataset.ppBound='1';body.addEventListener('submit',e=>{if(e.target.id==='todoForm'){e.preventDefault();let input=$('#todoInput');if(input.value.trim()){state.todos.unshift({text:input.value.trim(),done:false});ppStore.write('todos',state.todos);$('#todoList').innerHTML=todoListHTML();input.value=''}}});body.addEventListener('input',e=>{if(e.target.id==='readerText')ppStore.write('document',e.target.value);if(e.target.id==='noteArea'){state.notes=e.target.value;localStorage.setItem('pp-notes',state.notes)}})}})}
function newFolder(){let name=prompt('Name your folder','New folder');if(!name||!name.trim())return;state.files.push(name.trim());ppStore.write('files',state.files);renderWindows();toast('Folder created')}
function importFiles(files){if(!files||!files.length)return;for(const f of files){state.files.push(f.name);if(f.size<1500000){const reader=new FileReader();reader.onload=()=>{ppStore.write('file:'+f.name,{data:reader.result,type:f.type||'application/octet-stream'});};reader.readAsDataURL(f)}}ppStore.write('files',state.files);renderWindows();toast(files.length+' file(s) imported')}
function openFile(i){const name=state.files[i];if(!name)return;const saved=ppStore.read('file:'+name,null);if(saved?.data){const a=document.createElement('a');a.href=saved.data;a.download=name;a.click();toast('Downloading '+name);return}if(/\.(txt|md)$/i.test(name)){let doc=ppStore.read('doc:'+name,'');openApp('reader');setTimeout(()=>{let t=$('#readerText');if(t)t.value=doc},50)}else toast(name+' is listed in your Pocket PC files')}
function updateClock(){let d=new Date();$('#trayClock').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});$('#trayDate').textContent=d.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});$('#topDate').textContent=d.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});$('#quickClock').textContent=d.toLocaleString()}
function ppApplyWallpaper(){let w=$('.desktop');if(w)w.style.background=wallpapers[state.wallpaper%wallpapers.length]}
function ppCycleWallpaper(){state.wallpaper=(state.wallpaper+1)%wallpapers.length;ppStore.write('wallpaper',state.wallpaper);ppApplyWallpaper();toast('Wallpaper updated')}
const ppSettings=apps.settings.render;
apps.settings.render=()=>ppSettings()+'<hr><h3>Personalization</h3><p class="muted">Choose a desktop background.</p><button class="ui-btn primary" onclick="ppCycleWallpaper()">Change wallpaper</button><p class="muted">Your wallpaper choice is saved automatically.</p>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-app]');if(b&&apps[b.dataset.app]){e.preventDefault();openApp(b.dataset.app)}});
window.addEventListener('online',()=>toast('You are back online'));window.addEventListener('offline',()=>toast('You are offline — local apps still work'));
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#startPanel').classList.remove('hidden');$('#appSearch').focus()}if(e.key==='Escape'){$('#startPanel').classList.add('hidden');$('#quickPanel').classList.add('hidden')}});
ppApplyWallpaper();


/* Pocket PC 3.1 — Virtual Drive, Media and Creative tools */
state.fsPath = "/";
state.fsItems = [];
state.activeFsFile = null;
state.activeMediaFile = null;
state.mediaObjectUrl = null;
state.paintColor = "#536fe0";
state.paintSize = 8;

const ppFsDBPromise = new Promise((resolve,reject)=>{
  if(!window.indexedDB){ reject(new Error("IndexedDB is not available in this browser")); return; }
  const request = indexedDB.open("PocketPCVirtualDrive",1);
  request.onupgradeneeded = () => {
    const db = request.result;
    if(!db.objectStoreNames.contains("entries")) db.createObjectStore("entries",{keyPath:"id"});
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error("Could not open virtual drive"));
});
function ppFsRequest(request){
  return new Promise((resolve,reject)=>{
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error || new Error("Drive request failed"));
  });
}
async function ppFsAll(){
  const db=await ppFsDBPromise;
  const tx=db.transaction("entries","readonly");
  return ppFsRequest(tx.objectStore("entries").getAll());
}
async function ppFsGet(id){
  const db=await ppFsDBPromise;
  return ppFsRequest(db.transaction("entries","readonly").objectStore("entries").get(id));
}
async function ppFsPut(entry){
  const db=await ppFsDBPromise;
  const tx=db.transaction("entries","readwrite");
  tx.objectStore("entries").put(entry);
  return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve(entry);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
}
async function ppFsRemove(id){
  const db=await ppFsDBPromise;
  const tx=db.transaction("entries","readwrite");
  tx.objectStore("entries").delete(id);
  return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
}
function ppFsJoin(parent,name){return (parent==="/"?"":parent)+"/"+name;}
function ppFsParent(id){const p=id.lastIndexOf("/");return p<=0?"/":id.slice(0,p);}
function ppFsSafeName(name){
  return String(name||"").trim().replace(/[\\\/:*?"<>|]/g,"-").replace(/^\.+$/,"").slice(0,90);
}
function ppFsUnique(name,parent){
  const used=new Set(state.fsItems.filter(x=>x.parent===parent).map(x=>x.name.toLowerCase()));
  if(!used.has(name.toLowerCase()))return name;
  const dot=name.lastIndexOf("."),base=dot>0?name.slice(0,dot):name,ext=dot>0?name.slice(dot):"";
  let n=2;while(used.has((base+" ("+n+")"+ext).toLowerCase()))n++;
  return base+" ("+n+")"+ext;
}
async function ppFsRefresh(){
  try{
    state.fsItems=await ppFsAll();
    state.fsItems.sort((a,b)=>a.kind===b.kind?(a.name||"").localeCompare(b.name||""):(a.kind==="folder"?-1:1));
    ppFsRenderListing();
  }catch(e){toast("Virtual drive unavailable: "+e.message);}
}
async function ppFsInit(){
  try{
    let entries=await ppFsAll();
    if(!entries.length){
      const now=Date.now();
      const defaults=[
        {id:"/Documents",parent:"/",name:"Documents",kind:"folder",updated:now},
        {id:"/Downloads",parent:"/",name:"Downloads",kind:"folder",updated:now},
        {id:"/Pictures",parent:"/",name:"Pictures",kind:"folder",updated:now},
        {id:"/Desktop",parent:"/",name:"Desktop",kind:"folder",updated:now},
        {id:"/Documents/Welcome.txt",parent:"/Documents",name:"Welcome.txt",kind:"file",mime:"text/plain",size:110,blob:new Blob(["Welcome to Pocket PC 3.1!\n\nThis is your virtual drive. Create folders, write documents, import files, and keep your work here.\n\nYour files are stored in this browser on this device."],{type:"text/plain"}),updated:now}
      ];
      for(const item of defaults)await ppFsPut(item);
    }
    await ppFsRefresh();
  }catch(e){toast("Could not start the virtual drive. Try a browser with site storage enabled.");}
}
function ppFsCurrentItems(){
  return state.fsItems.filter(x=>x.parent===state.fsPath);
}
function ppFsRenderListing(query){
  const host=$("#ppFsListing");if(!host)return;
  const q=String(query===undefined?($("#ppFsSearch")?.value||""):query).toLowerCase().trim();
  const items=ppFsCurrentItems().filter(x=>!q||x.name.toLowerCase().includes(q));
  if(!items.length){
    host.innerHTML='<div class="ppfs-empty">'+(q?'No matching files.':'This folder is empty. Import a file or create something new.')+'</div>';
    return;
  }
  host.innerHTML=items.map(item=>{
    const id=encodeURIComponent(item.id);
    const folder=item.kind==="folder";
    const icon=folder?"📁":(item.mime&&item.mime.startsWith("image/")?"🖼️":item.mime&&item.mime.startsWith("audio/")?"🎵":item.mime&&item.mime.startsWith("video/")?"🎬":(/\.(html?|css|js|json)$/i.test(item.name)?"💻":(/\.(pdf|docx?)$/i.test(item.name)?"📕":"📄")));
    const size=folder?"Folder":ppFsSize(item.size||0);
    return '<div class="ppfs-row"><button class="ppfs-open" onclick="ppFsOpen(&quot;'+id+'&quot;)"><span class="ppfs-icon">'+icon+'</span><span class="ppfs-name">'+esc(item.name)+'</span><small>'+size+'</small></button><div class="ppfs-actions"><button title="Rename" onclick="ppFsRenamePrompt(&quot;'+id+'&quot;)">✎</button><button title="Download" '+(folder?'disabled':'')+' onclick="ppFsDownload(&quot;'+id+'&quot;)">↓</button><button title="Delete" onclick="ppFsDeletePrompt(&quot;'+id+'&quot;)">×</button></div></div>';
  }).join("");
}
function ppFsSize(bytes){
  if(!bytes)return "0 B";
  if(bytes<1024)return bytes+" B";
  if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";
  return (bytes/1048576).toFixed(1)+" MB";
}
function filesUI(){
  return '<div class="ppfs"><div class="ppfs-crumb"><button onclick="ppFsHome()">⌂ Home</button><span id="ppFsPathLabel">/</span></div><div class="toolbar ppfs-toolbar"><button class="ui-btn primary" onclick="ppFsNewText()">＋ File</button><button class="ui-btn" onclick="ppFsNewFolder()">＋ Folder</button><button class="ui-btn" onclick="ppFsPick()">↑ Import</button><button class="ui-btn" onclick="ppFsExport()">⇩ Backup</button><button class="ui-btn" onclick="ppFsPickBackup()">↻ Restore</button></div><input id="ppFsSearch" class="ppfs-search" placeholder="Search this folder…" oninput="ppFsRenderListing(this.value)"><div id="ppFsListing" class="ppfs-listing"><div class="ppfs-empty">Opening virtual drive…</div></div><input id="ppFsPicker" type="file" multiple hidden onchange="ppFsImport(this.files)"><input id="ppFsBackupPicker" type="file" accept="application/json,.json" hidden onchange="ppFsRestoreBackup(this.files[0])"><p class="muted pp-footnote">Private to this browser · IndexedDB storage</p></div>';
}
function ppFsUpdatePath(){
  const label=$("#ppFsPathLabel");if(label)label.textContent=state.fsPath;
}
function ppFsHome(){state.fsPath="/";ppFsUpdatePath();ppFsRenderListing("");}
function ppFsUp(){state.fsPath=ppFsParent(state.fsPath);ppFsUpdatePath();ppFsRenderListing("");}
function ppFsPick(){$("#ppFsPicker")?.click();}
async function ppFsNewFolder(){
  const name=ppFsSafeName(prompt("New folder name","New folder"));
  if(!name)return;
  const finalName=ppFsUnique(name,state.fsPath),id=ppFsJoin(state.fsPath,finalName);
  try{await ppFsPut({id,parent:state.fsPath,name:finalName,kind:"folder",updated:Date.now()});await ppFsRefresh();toast("Folder created");}
  catch(e){toast("Could not create folder: "+e.message);}
}
async function ppFsCreateText(name,content){
  const safe=ppFsSafeName(name||"Untitled.txt");if(!safe)return;
  const finalName=ppFsUnique(safe,state.fsPath),id=ppFsJoin(state.fsPath,finalName);
  const blob=new Blob([content||""],{type:"text/plain"});
  await ppFsPut({id,parent:state.fsPath,name:finalName,kind:"file",mime:"text/plain",size:blob.size,blob,updated:Date.now()});
  await ppFsRefresh();return await ppFsGet(id);
}
async function ppFsNewText(){
  const name=prompt("File name","Untitled.txt");if(!name)return;
  try{const entry=await ppFsCreateText(name,"");state.activeFsFile={id:entry.id,name:entry.name,content:""};openApp("texteditor");toast("Text file created");}
  catch(e){toast("Could not create file: "+e.message);}
}
async function ppFsImport(fileList){
  const files=Array.from(fileList||[]);if(!files.length)return;
  let count=0;
  try{
    for(const file of files){
      const name=ppFsUnique(ppFsSafeName(file.name)||"Imported file",state.fsPath);
      const id=ppFsJoin(state.fsPath,name),blob=new Blob([file],{type:file.type||"application/octet-stream"});
      await ppFsPut({id,parent:state.fsPath,name,kind:"file",mime:file.type||"application/octet-stream",size:file.size,blob,updated:Date.now()});
      count++;
    }
    await ppFsRefresh();toast(count+" file(s) imported into "+state.fsPath);
  }catch(e){toast("Import stopped: "+e.message);}
  const picker=$("#ppFsPicker");if(picker)picker.value="";
}
async function ppFsOpen(encodedId){
  const id=decodeURIComponent(encodedId);
  try{
    const entry=await ppFsGet(id);if(!entry)return;
    if(entry.kind==="folder"){state.fsPath=entry.id;ppFsUpdatePath();ppFsRenderListing("");return;}
    if(!entry.blob){toast("This file has no stored contents yet.");return;}
    if(entry.mime&&entry.mime.startsWith("text/")||/\.(txt|md|json|js|css|html|xml|csv|svg|log)$/i.test(entry.name)){
      const content=await entry.blob.text();
      state.activeFsFile={id:entry.id,name:entry.name,content};
      openApp("texteditor");
    }else if(entry.mime&&(entry.mime.startsWith("image/")||entry.mime.startsWith("audio/")||entry.mime.startsWith("video/"))){
      state.activeMediaFile=entry.id;openApp("media");setTimeout(ppMediaRefresh,30);
    }else ppFsDownload(encodedId);
  }catch(e){toast("Could not open file: "+e.message);}
}
async function ppFsDownload(encodedId){
  const id=decodeURIComponent(encodedId);
  try{
    const entry=await ppFsGet(id);if(!entry||!entry.blob){toast("File contents are not available.");return;}
    const url=URL.createObjectURL(entry.blob),a=document.createElement("a");
    a.href=url;a.download=entry.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }catch(e){toast("Download failed: "+e.message);}
}
async function ppFsRenamePrompt(encodedId){
  const id=decodeURIComponent(encodedId),entry=await ppFsGet(id);if(!entry)return;
  const name=ppFsSafeName(prompt("Rename item",entry.name));if(!name||name===entry.name)return;
  const parent=entry.parent,newName=ppFsUnique(name,parent),newId=ppFsJoin(parent,newName);
  try{
    const all=await ppFsAll(),moving=all.filter(x=>x.id===id||x.id.startsWith(id+"/"));
    for(const item of moving){
      const suffix=item.id.slice(id.length),nextId=newId+suffix;
      await ppFsPut({...item,id:nextId,parent:item.parent===parent?parent:newId+item.parent.slice(id.length)});
      await ppFsRemove(item.id);
    }
    if(state.activeFsFile?.id===id)state.activeFsFile.id=newId;
    await ppFsRefresh();toast("Renamed");
  }catch(e){toast("Rename failed: "+e.message);}
}
async function ppFsDeletePrompt(encodedId){
  const id=decodeURIComponent(encodedId),entry=await ppFsGet(id);if(!entry)return;
  if(!confirm("Delete "+entry.name+(entry.kind==="folder"?" and everything inside it":"")+"?"))return;
  try{
    const all=await ppFsAll(),removing=all.filter(x=>x.id===id||x.id.startsWith(id+"/"));
    for(const item of removing)await ppFsRemove(item.id);
    if(state.activeFsFile?.id===id)state.activeFsFile=null;
    await ppFsRefresh();toast("Deleted");
  }catch(e){toast("Delete failed: "+e.message);}
}
async function ppFsExport(){
  try{
    const all=await ppFsAll(),payload={format:"PocketPCDriveBackup",version:1,created:new Date().toISOString(),entries:[]};
    let total=0;
    for(const item of all){
      if(item.kind==="folder"){payload.entries.push({id:item.id,parent:item.parent,name:item.name,kind:"folder",updated:item.updated});continue;}
      const blob=item.blob||new Blob([]);total+=blob.size;
      if(total>25000000){toast("Backup is larger than 25 MB. Export smaller folders separately.");return;}
      const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});
      payload.entries.push({id:item.id,parent:item.parent,name:item.name,kind:"file",mime:item.mime,size:item.size,data,updated:item.updated});
    }
    const blob=new Blob([JSON.stringify(payload)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Pocket-PC-Backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    toast("Virtual drive backup exported");
  }catch(e){toast("Backup failed: "+e.message);}
}

function ppFsPickBackup(){$("#ppFsBackupPicker")?.click();}
async function ppFsRestoreBackup(file){
  if(!file)return;
  try{
    if(file.size>40000000)throw new Error("Backup file is too large.");
    const data=JSON.parse(await file.text());
    if(data.format!=="PocketPCDriveBackup"||!Array.isArray(data.entries))throw new Error("This is not a Pocket PC backup.");
    if(data.entries.length>5000)throw new Error("Backup contains too many entries.");
    const records=[];
    for(const item of data.entries){
      if(!item||typeof item.id!=="string"||!item.id.startsWith("/")||item.id.split("/").slice(1).some(x=>!x||x===".."||x==="."))throw new Error("Backup contains an invalid file path.");
      if(item.kind==="folder"){
        records.push({id:item.id,parent:item.parent||ppFsParent(item.id),name:ppFsSafeName(item.name),kind:"folder",updated:item.updated||Date.now()});
      }else if(item.kind==="file"){
        const match=String(item.data||"").match(/^data:([^;,]+)?;base64,(.*)$/);
        if(!match)throw new Error("A file in the backup has invalid data.");
        const binary=atob(match[2]),bytes=new Uint8Array(binary.length);
        for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
        const blob=new Blob([bytes],{type:item.mime||match[1]||"application/octet-stream"});
        records.push({id:item.id,parent:item.parent||ppFsParent(item.id),name:ppFsSafeName(item.name),kind:"file",mime:item.mime||blob.type,size:blob.size,blob,updated:item.updated||Date.now()});
      }else throw new Error("Backup contains an unknown entry type.");
    }
    if(!confirm("Replace the current Pocket PC virtual drive with "+records.length+" backup item(s)?"))return;
    const db=await ppFsDBPromise,tx=db.transaction("entries","readwrite"),store=tx.objectStore("entries");
    store.clear();for(const item of records)store.put(item);
    await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
    state.fsPath="/";state.activeFsFile=null;await ppFsRefresh();toast("Backup restored successfully");
  }catch(e){toast("Restore failed: "+e.message);}
  const picker=$("#ppFsBackupPicker");if(picker)picker.value="";
}

function textEditorUI(){
  const f=state.activeFsFile;
  return '<div class="toolbar pp-editor-toolbar"><span class="pp-editor-filename">'+esc(f?.name||"Untitled.txt")+'</span><button class="ui-btn primary" onclick="ppFsSaveEditor()">Save</button><button class="ui-btn" onclick="ppFsDownloadActive()">Download</button></div><textarea id="ppEditorArea" class="note-area pp-editor-area" spellcheck="false">'+esc(f?.content||"")+'</textarea><p class="muted pp-footnote">Changes are saved to your Pocket PC virtual drive.</p>';
}
async function ppFsSaveEditor(){
  const f=state.activeFsFile,area=$("#ppEditorArea");if(!f||!area)return;
  try{
    const blob=new Blob([area.value],{type:"text/plain"});
    await ppFsPut({id:f.id,parent:ppFsParent(f.id),name:f.name,kind:"file",mime:"text/plain",size:blob.size,blob,updated:Date.now()});
    f.content=area.value;await ppFsRefresh();toast("Saved to virtual drive");
  }catch(e){toast("Save failed: "+e.message);}
}
async function ppFsDownloadActive(){
  const f=state.activeFsFile;if(!f)return;
  const blob=new Blob([$("#ppEditorArea")?.value??f.content],{type:"text/plain"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function mediaUI(){
  const f=state.activeMediaFile?state.fsItems.find(x=>x.id===state.activeMediaFile):null;
  return '<div class="pp-media"><div class="pp-media-head"><b>Media Player</b><span class="muted">'+esc(f?.name||"Choose media in Files")+'</span></div><div id="ppMediaStage" class="pp-media-stage"><div class="pp-media-empty">🎧<p>Open an audio, video or image file from File Explorer.</p></div></div></div>';
}
async function ppMediaRefresh(){
  const stage=$("#ppMediaStage");if(!stage||!state.activeMediaFile)return;
  try{
    const item=await ppFsGet(state.activeMediaFile);if(!item?.blob)return;
    if(state.mediaObjectUrl)URL.revokeObjectURL(state.mediaObjectUrl);
    state.mediaObjectUrl=URL.createObjectURL(item.blob);
    stage.innerHTML="";
    const title=document.createElement("b");title.className="pp-media-title";title.textContent=item.name;stage.appendChild(title);
    let el;
    if(item.mime?.startsWith("image/")){el=document.createElement("img");el.alt=item.name;el.className="pp-media-image";}
    else if(item.mime?.startsWith("video/")){el=document.createElement("video");el.controls=true;el.playsInline=true;el.className="pp-media-video";}
    else{el=document.createElement("audio");el.controls=true;el.className="pp-media-audio";}
    el.src=state.mediaObjectUrl;stage.appendChild(el);
    const actions=document.createElement("div");actions.className="pp-media-actions";
    const download=document.createElement("button");download.className="ui-btn";download.textContent="Download";download.onclick=()=>ppFsDownload(encodeURIComponent(item.id));actions.appendChild(download);stage.appendChild(actions);
  }catch(e){stage.textContent="Could not load media: "+e.message;}
}
function galleryUI(){return '<div id="ppGalleryGrid" class="pp-gallery-grid"><div class="ppfs-empty">Loading pictures…</div></div>';}
async function ppGalleryRefresh(){
  const host=$("#ppGalleryGrid");if(!host)return;
  try{
    const images=state.fsItems.filter(x=>x.kind==="file"&&x.mime?.startsWith("image/"));
    if(!images.length){host.innerHTML='<div class="ppfs-empty">No pictures yet. Import images into Files to see them here.</div>';return;}
    host.innerHTML="";
    images.forEach(async item=>{
      const current=host;if(!current.isConnected)return;
      const card=document.createElement("button");card.className="pp-gallery-card";card.onclick=()=>{state.activeMediaFile=item.id;openApp("media");setTimeout(ppMediaRefresh,20);};
      const img=document.createElement("img");img.alt=item.name;
      if(item.blob)img.src=URL.createObjectURL(item.blob);
      const name=document.createElement("span");name.textContent=item.name;
      card.append(img,name);host.appendChild(card);
    });
  }catch(e){host.textContent="Gallery could not load.";}
}
function paintUI(){
  return '<div class="pp-paint"><div class="toolbar pp-paint-tools"><label>Brush <input id="ppPaintColor" type="color" value="'+state.paintColor+'" oninput="state.paintColor=this.value"></label><label>Size <input id="ppPaintSize" type="range" min="1" max="36" value="'+state.paintSize+'" oninput="state.paintSize=Number(this.value)"></label><button class="ui-btn" onclick="ppPaintClear()">Clear</button><button class="ui-btn primary" onclick="ppPaintSave()">Save PNG</button></div><canvas id="ppPaintCanvas" width="1000" height="620"></canvas><p class="muted pp-footnote">Draw with your finger or mouse. Saved artwork goes into Pictures.</p></div>';
}
let ppPainting=false,ppPaintLast=null;
function ppPaintInit(){
  const canvas=$("#ppPaintCanvas");if(!canvas||canvas.dataset.ready)return;
  canvas.dataset.ready="1";const ctx=canvas.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
  canvas.addEventListener("pointerdown",e=>{ppPainting=true;ppPaintLast=point(e);canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.arc(ppPaintLast.x,ppPaintLast.y,Math.max(1,state.paintSize/2),0,Math.PI*2);ctx.fillStyle=state.paintColor;ctx.fill();});
  canvas.addEventListener("pointermove",e=>{if(!ppPainting)return;const p=point(e);ctx.beginPath();ctx.moveTo(ppPaintLast.x,ppPaintLast.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=state.paintColor;ctx.lineWidth=state.paintSize;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();ppPaintLast=p;});
  const stop=()=>{ppPainting=false;ppPaintLast=null;};canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
}
function ppPaintClear(){const c=$("#ppPaintCanvas");if(!c)return;const x=c.getContext("2d");x.fillStyle="#ffffff";x.fillRect(0,0,c.width,c.height);}
async function ppPaintSave(){
  const canvas=$("#ppPaintCanvas");if(!canvas)return;
  canvas.toBlob(async blob=>{
    if(!blob){toast("Could not export drawing");return;}
    try{
      let folder=await ppFsGet("/Pictures");if(!folder){await ppFsPut({id:"/Pictures",parent:"/",name:"Pictures",kind:"folder",updated:Date.now()});}
      await ppFsRefresh();
      const name=ppFsUnique("Drawing-"+new Date().toISOString().slice(0,10)+".png","/Pictures"),id="/Pictures/"+name;
      await ppFsPut({id,parent:"/Pictures",name,kind:"file",mime:"image/png",size:blob.size,blob,updated:Date.now()});
      await ppFsRefresh();toast("Drawing saved in Pictures");
    }catch(e){toast("Could not save drawing: "+e.message);}
  },"image/png");
}
async function ppRunTerminal(){
  const input=$("#termInput"),screen=$("#terminalScreen");if(!input||!screen)return;
  const raw=input.value.trim(),parts=raw.split(/\s+/),cmd=(parts.shift()||"").toLowerCase(),arg=parts.join(" ");
  const line=document.createElement("div");line.textContent="user@pocketpc:~$ "+raw;screen.insertBefore(line,input.parentElement);
  const result=document.createElement("div");
  try{
    let output="";
    if(cmd==="help")output="help · ls · pwd · date · time · whoami · apps · mkdir NAME · touch NAME · cat NAME · cd PATH · clear";
    else if(cmd==="pwd")output=state.fsPath;
    else if(cmd==="ls")output=ppFsCurrentItems().map(x=>(x.kind==="folder"?"[DIR] ":"      ")+x.name).join("\n")||"(empty folder)";
    else if(cmd==="date")output=new Date().toDateString();
    else if(cmd==="time")output=new Date().toLocaleTimeString();
    else if(cmd==="whoami")output="Pocket PC user";
    else if(cmd==="apps")output=Object.values(apps).map(x=>x.name).join(" · ");
    else if(cmd==="mkdir"&&arg){await ppFsPut({id:ppFsJoin(state.fsPath,ppFsUnique(ppFsSafeName(arg),state.fsPath)),parent:state.fsPath,name:ppFsUnique(ppFsSafeName(arg),state.fsPath),kind:"folder",updated:Date.now()});await ppFsRefresh();output="Created folder "+arg;}
    else if(cmd==="touch"&&arg){await ppFsCreateText(arg,"");output="Created file "+arg;}
    else if(cmd==="cat"&&arg){const item=ppFsCurrentItems().find(x=>x.name===arg&&x.kind==="file");output=item?.blob?await item.blob.text():"File not found in current folder.";}
    else if(cmd==="cd"){const dest=arg==="/"||!arg?"/":arg.startsWith("/")?arg:ppFsJoin(state.fsPath,arg);if(dest!=="/"&&!state.fsItems.some(x=>x.id===dest&&x.kind==="folder"))output="Folder not found: "+dest;else{state.fsPath=dest;output=dest;ppFsUpdatePath();ppFsRenderListing("");}}
    else if(cmd==="clear"){screen.innerHTML="";input.value="";return;}
    else output=raw?"Command not found: "+cmd:"";
    result.textContent=output;
  }catch(e){result.textContent="Error: "+e.message;}
  screen.insertBefore(result,input.parentElement);input.value="";screen.scrollTop=screen.scrollHeight;
}
function ppAddLauncherApps(){
  const desktop=$(".desktop-icons"),grid=$(".app-grid");
  const entries=[["paint","🎨","Paint"],["texteditor","🗒️","Text Editor"],["media","🎧","Media Player"]];
  for(const pair of entries){
    for(const host of [desktop,grid]){
      if(!host||host.querySelector('[data-app="'+pair[0]+'"]'))continue;
      const b=document.createElement("button");b.dataset.app=pair[0];b.textContent=pair[1];
      const small=document.createElement("small");small.textContent=pair[2];b.appendChild(small);host.appendChild(b);
    }
  }
}
apps.files.render=filesUI;
apps.gallery.render=galleryUI;
apps.todo.name="To-do";
apps.texteditor={name:"Text Editor",icon:"🗒️",render:textEditorUI};
apps.media={name:"Media Player",icon:"🎧",render:mediaUI};
apps.paint={name:"Paint",icon:"🎨",render:paintUI};
const ppPriorRenderWindows=renderWindows;
renderWindows=function(){
  ppPriorRenderWindows();
  $("#windows").querySelectorAll(".window").forEach(el=>{
    el.style.zIndex=++window.ppWindowZ|| (window.ppWindowZ=100);
    el.addEventListener("pointerdown",()=>{el.style.zIndex=++window.ppWindowZ;},{passive:true});
    const body=el.querySelector(".window-body");
    if(body&&!body.dataset.pp31Bound){
      body.dataset.pp31Bound="1";
      body.addEventListener("input",e=>{if(e.target.id==="ppEditorArea"&&state.activeFsFile)state.activeFsFile.content=e.target.value;});
      if(el.querySelector("#ppFsListing")){ppFsUpdatePath();ppFsRenderListing();}
      if(el.querySelector("#ppPaintCanvas"))ppPaintInit();
      if(el.querySelector("#ppGalleryGrid"))ppGalleryRefresh();
      if(el.querySelector("#ppMediaStage"))ppMediaRefresh();
    }
  });
};
runCommand=ppRunTerminal;
function ppRunCodeSandbox(){
  const source=$("#codeArea")?.value||"",output=$("#codeOutput");if(!output)return;
  output.textContent="Running in an isolated worker…";
  if(!window.Worker||!window.Blob||!window.URL.createObjectURL){output.textContent="Code sandbox is not supported in this browser.";return;}
  const workerSource=[
    'self.fetch=undefined;self.XMLHttpRequest=undefined;self.WebSocket=undefined;self.EventSource=undefined;self.importScripts=undefined;self.indexedDB=undefined;self.caches=undefined;',
    'const send=(type,value)=>self.postMessage({type,value});',
    'self.console={log:(...a)=>send("log",a.map(String).join(" ")),info:(...a)=>send("log",a.map(String).join(" ")),warn:(...a)=>send("log","Warning: "+a.map(String).join(" ")),error:(...a)=>send("error",a.map(String).join(" "))};',
    'self.onmessage=async e=>{try{const fn=new Function(e.data);const value=fn();if(value&&typeof value.then==="function")await value;send("done","Execution finished.");}catch(err){send("error",err&&err.stack||String(err));}};'
  ].join("\n");
  const url=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
  const worker=new Worker(url),lines=[];
  worker.onmessage=e=>{const d=e.data||{};if(d.type==="log"||d.type==="error")lines.push(String(d.value));if(d.type==="done"){lines.push(d.value);output.textContent=lines.join("\n");worker.terminate();URL.revokeObjectURL(url);}};
  worker.onerror=e=>{lines.push("Worker error: "+e.message);output.textContent=lines.join("\n");worker.terminate();URL.revokeObjectURL(url);};
  worker.postMessage(source);
  setTimeout(()=>{if(worker){worker.terminate();URL.revokeObjectURL(url);if(!lines.length)lines.push("Execution stopped after 3 seconds.");output.textContent=lines.join("\n");}},3000);
}
runCode=ppRunCodeSandbox;
const ppOriginalCodeUI=apps.code.render;
apps.code.render=()=>'<div class="toolbar"><button class="ui-btn primary" onclick="saveCode()">Save</button><button class="ui-btn" onclick="runCode()">▶ Run</button><span class="muted">main.js</span></div><textarea id="codeArea" class="note-area" spellcheck="false" style="font-family:ui-monospace,monospace">' + esc(localStorage.getItem("pp-code")||'// Pocket Code Studio\nconsole.log("Hello from Pocket PC!");') + '</textarea><pre id="codeOutput"></pre><p class="muted pp-footnote">Runs in an isolated worker with browser DOM and network APIs disabled. Each run has a 3-second limit.</p>';
const ppOriginalSettings=apps.settings.render;
apps.settings.render=()=>ppOriginalSettings()+'<hr><h3>Storage</h3><p class="muted">Pocket PC now stores imported files and folders in a browser-based virtual drive using IndexedDB. Use File Explorer → Backup to export a copy.</p><button class="ui-btn" onclick="ppFsHome();openApp(&quot;files&quot;)">Open File Explorer</button>';
ppAddLauncherApps();
ppFsInit();
window.addEventListener("beforeunload",()=>{if(state.mediaObjectUrl)URL.revokeObjectURL(state.mediaObjectUrl);});

if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

function ppTutorialUI(){
 return '<div class="pp-guide"><div class="pp-guide-hero"><div class="pp-guide-icon">🖥️</div><div><span class="pp-guide-kicker">POCKET PC GUIDE</span><h2>Make your phone feel like a PC</h2><p>Set up Pocket PC, then add a keyboard, mouse or bigger screen if you have them.</p></div></div><div class="pp-guide-note"><b>What is Pocket PC?</b><p>A desktop-style workspace running on top of Android. It does not replace Android or turn your phone into Windows.</p></div><section class="pp-guide-step"><span class="pp-guide-number">01</span><div><h3>Install it on your home screen</h3><ol><li>Open the hosted Pocket PC HTTPS website in Chrome.</li><li>Tap Chrome menu <b>⋮</b> in the top-right.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm, then launch Pocket PC from its new home-screen icon.</li></ol><p class="pp-guide-tip">The first visit needs internet. Supported browsers can reopen the app shell offline after it has cached.</p></div></section><section class="pp-guide-step"><span class="pp-guide-number">02</span><div><h3>Use the desktop workspace</h3><ol><li>Rotate your phone sideways (landscape).</li><li>Tap the <b>P</b> Start button to open the app launcher.</li><li>Open Files, Notes, Calculator or another app.</li><li>Use each window’s controls to minimize, maximize or close it.</li></ol></div></section><section class="pp-guide-step"><span class="pp-guide-number">03</span><div><h3>Connect a keyboard and mouse</h3><ol><li>Open Android <b>Settings → Bluetooth</b> (or Connected devices).</li><li>Turn Bluetooth on and put your keyboard or mouse into pairing mode.</li><li>Select each device and pair it.</li><li>Return to Pocket PC and try typing in Notes or moving the pointer.</li></ol><p class="pp-guide-tip">Pocket PC’s Wi-Fi and Bluetooth quick-setting tiles are visual demo toggles. Pair real devices in Android Settings.</p></div></section><section class="pp-guide-step"><span class="pp-guide-number">04</span><div><h3>Connect a TV or monitor (optional)</h3><ol><li>Check whether your exact phone model supports USB-C video output or a desktop mode.</li><li>If supported, use a compatible USB-C to HDMI adapter or dock.</li><li>Some phones only mirror the screen; others provide a desktop mode.</li></ol><p class="pp-guide-tip">Not every USB-C phone supports video output. Check your phone maker’s specifications before buying an adapter.</p></div></section><section class="pp-guide-step"><span class="pp-guide-number">05</span><div><h3>Start using your Pocket PC</h3><ul><li><b>Files:</b> import files, create folders and export backups.</li><li><b>Text Editor / Notes:</b> write and save notes on this browser and device.</li><li><b>Media Player / Paint:</b> view imported media and draw.</li><li><b>Code Studio:</b> try small JavaScript examples; it is not a full PC development environment.</li></ul></div></section><div class="pp-guide-check"><h3>Setup checklist</h3><label><input type="checkbox"> Added Pocket PC to my home screen</label><label><input type="checkbox"> Tried landscape mode</label><label><input type="checkbox"> Paired a keyboard or mouse (optional)</label><label><input type="checkbox"> Exported a file backup</label></div><div class="pp-guide-bottom"><b>Ready to start?</b><p>Open File Explorer and start organizing your phone workspace.</p><button class="ui-btn primary" onclick="openApp(&quot;files&quot;)">Open File Explorer →</button></div></div>';
}
apps.tutorial={name:"Phone-to-PC Guide",icon:"🖥️",render:ppTutorialUI};
(function(){
 for(const host of [$(".desktop-icons"),$(".app-grid")]){
  if(!host||host.querySelector('[data-app="tutorial"]'))continue;
  const b=document.createElement("button");b.dataset.app="tutorial";b.textContent="🖥️";
  const small=document.createElement("small");small.textContent="Phone-to-PC Guide";b.appendChild(small);host.appendChild(b);
 }
})();
