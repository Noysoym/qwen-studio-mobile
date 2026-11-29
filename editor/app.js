import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SVGRenderer } from 'three/addons/renderers/SVGRenderer.js';
import { buildRobloxPlaceXml } from './roblox-export.js';
import { parseCommandJson, validateCommandShape, vec, validColor, safeName } from './command-protocol.js';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'qwen-studio-scene-v03';
const HISTORY_LIMIT = 60;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#141f2d');
scene.fog = new THREE.Fog('#141f2d', 28, 90);
const viewport = $('viewport');
const camera = new THREE.PerspectiveCamera(48, 1, .1, 250);
camera.position.set(13, 12, 16);
let renderer;
let rendererMode = 'webgl';
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
} catch (webglError) {
  rendererMode = 'svg';
  renderer = new SVGRenderer();
  renderer.setQuality('high');
  viewport.classList.add('svg-fallback');
  const note = document.createElement('div');
  note.className = 'render-note';
  note.textContent = 'Mode 3D compatible activé (sans accélération WebGL)';
  viewport.appendChild(note);
}
viewport.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);
controls.maxPolarAngle = Math.PI * .48;
scene.add(new THREE.HemisphereLight(0xbdd8ff, 0x263344, 2));
const key = new THREE.DirectionalLight(0xffffff, 3.2);
key.position.set(9, 18, 8); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); scene.add(key);
const fill = new THREE.DirectionalLight(0x6da6ff, 1);
fill.position.set(-10, 7, -8); scene.add(fill);
const ground = new THREE.Mesh(new THREE.BoxGeometry(28, .5, 28), (rendererMode === 'webgl' ? new THREE.MeshStandardMaterial({ color: '#334456', roughness: .88 }) : new THREE.MeshBasicMaterial({ color: '#334456' })));
ground.position.y = -.28; ground.receiveShadow = true; ground.name = 'Baseplate'; scene.add(ground);
const grid = new THREE.GridHelper(28, 28, '#7890a9', '#52677e'); grid.position.y = -.02; scene.add(grid);
const objects = new Map();
const scripts = [];
let selectedId = null, counter = 0, restoring = false, pendingRequestId = null, pendingTimer = null;
let history = [], historyIndex = -1;
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();

function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
new ResizeObserver(resize).observe(viewport); resize();
function nextId(){return `part_${++counter}`;}
function geometryFor(type){
  if(type==='Sphere') return new THREE.SphereGeometry(.5,28,18);
  if(type==='Cylinder') return new THREE.CylinderGeometry(.5,.5,1,24);
  if(type==='Cone') return new THREE.ConeGeometry(.5,1,24);
  return new THREE.BoxGeometry(1,1,1);
}
function addObject({type='Box',name,position=[0,1,0],size=[2,2,2],color='#4b91d1',idValue,record=true}={}){
  const objectId=idValue||nextId();
  const material = rendererMode === 'webgl' ? new THREE.MeshStandardMaterial({color,roughness:.65,metalness:.08}) : new THREE.MeshPhongMaterial({color,shininess:35});
  const mesh=new THREE.Mesh(geometryFor(type),material);
  mesh.name=name||`${type} ${counter}`; mesh.userData.objectId=objectId; mesh.userData.partType=type;
  mesh.position.set(...position); mesh.scale.set(...size); mesh.castShadow=true; mesh.receiveShadow=true;
  scene.add(mesh); objects.set(objectId,mesh); renderExplorer(); selectObject(objectId);
  if(record) commitHistory();
  return mesh;
}
function renderExplorer(){
  const list=$('objectList'); list.replaceChildren();
  const rows=[...objects.entries()]; $('objectCount').textContent=`${rows.length} objets`;
  for(const [objectId,mesh] of rows){
    const row=document.createElement('div'); row.className='object-row'+(selectedId===objectId?' selected':'');
    const icon=document.createElement('span'); icon.className='object-icon'; icon.textContent=mesh.userData.partType==='Sphere'?'●':mesh.userData.partType==='Cylinder'?'▤':'▣';
    const label=document.createElement('span'); label.textContent=mesh.name;
    const idLabel=document.createElement('small'); idLabel.textContent=objectId;
    row.append(icon,label,idLabel); row.addEventListener('click',()=>selectObject(objectId)); list.appendChild(row);
  }
}
function selectObject(objectId){selectedId=objectId;const mesh=objects.get(objectId);$('selectedLabel').textContent=mesh?mesh.name:'Aucune sélection';renderExplorer();renderProperties();}
function addField(root,label,content){const wrap=document.createElement('div');wrap.className='field';const l=document.createElement('label');l.textContent=label;wrap.append(l,content);root.appendChild(wrap);}
function renderProperties(){
  const root=$('propertyFields');root.replaceChildren();const mesh=objects.get(selectedId);
  if(!mesh){const p=document.createElement('p');p.className='empty';p.textContent='Sélectionne un objet dans la scène ou l’Explorer.';root.appendChild(p);return;}
  const name=document.createElement('input');name.value=mesh.name;name.maxLength=48;
  name.addEventListener('change',()=>{mesh.name=safeName(name.value||'Part');$('selectedLabel').textContent=mesh.name;renderExplorer();commitHistory();});addField(root,'Nom',name);
  const color=document.createElement('input');color.type='color';color.value='#'+mesh.material.color.getHexString();
  color.addEventListener('change',()=>{mesh.material.color.set(color.value);commitHistory();});addField(root,'Couleur',color);
  for(const [label,vec] of [['Position',mesh.position],['Taille',mesh.scale]]){
    const xyz=document.createElement('div');xyz.className='xyz';
    ['X','Y','Z'].forEach((axis,i)=>{const input=document.createElement('input');input.type='number';input.step='.1';input.value=vec.getComponent(i).toFixed(1);input.setAttribute('aria-label',`${label} ${axis}`);
      input.addEventListener('change',()=>{const v=Number(input.value);if(Number.isFinite(v)){vec.setComponent(i,Math.max(label==='Taille'?.1:-100,Math.min(100,v)));input.value=vec.getComponent(i).toFixed(1);commitHistory();}});xyz.appendChild(input);});addField(root,label,xyz);
  }
  const del=document.createElement('button');del.className='btn wide';del.textContent='Supprimer cet objet';del.addEventListener('click',()=>deleteObject(selectedId));root.appendChild(del);
}
function deleteObject(objectId,record=true){const mesh=objects.get(objectId);if(!mesh)return;scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();objects.delete(objectId);selectedId=null;selectObject(null);if(record)commitHistory();}
function exportData(){return {format:'qwen-studio-scene',version:4,objects:[...objects.entries()].map(([id,m])=>({id,type:m.userData.partType||'Box',name:m.name,position:m.position.toArray(),size:m.scale.toArray(),color:'#'+m.material.color.getHexString()})),scripts:scripts.map(x=>({...x}))};}
function stateString(){return JSON.stringify(exportData());}
function saveLocal(){try{localStorage.setItem(STORAGE_KEY,stateString());$('status').textContent='Sauvegardé sur le téléphone';}catch{$('status').textContent='Scène modifiée';}}
function commitHistory(){if(restoring)return;const snap=stateString();if(history[historyIndex]===snap){saveLocal();updateHistoryButtons();return;}history=history.slice(0,historyIndex+1);history.push(snap);if(history.length>HISTORY_LIMIT)history.shift();historyIndex=history.length-1;saveLocal();updateHistoryButtons();}
function updateHistoryButtons(){$('undoBtn').disabled=historyIndex<=0;$('redoBtn').disabled=historyIndex<0||historyIndex>=history.length-1;}
function restoreState(raw){const data=typeof raw==='string'?JSON.parse(raw):raw;if(!data||data.format!=='qwen-studio-scene'||!Array.isArray(data.objects)||data.objects.length>2000)throw new Error('Fichier de scène invalide ou trop volumineux.');
  if(data.scripts!==undefined&&(!Array.isArray(data.scripts)||data.scripts.length>200||data.scripts.some(x=>!x||!['Script','LocalScript','ModuleScript'].includes(x.className)||typeof x.source!=='string')))throw new Error('Liste de scripts invalide.');
  const seen=new Set();for(const o of data.objects){if(!o||!['Box','Sphere','Cylinder','Cone'].includes(o.type)||typeof o.id!=='string'||seen.has(o.id))throw new Error('Objet invalide dans le fichier.');seen.add(o.id);safeName(o.name);vec(o.position,'position');vec(o.size,'size',true);validColor(o.color);}
  scripts.splice(0,scripts.length,...(data.scripts||[]).map(x=>({name:safeName(x.name||'Script'),className:['Script','LocalScript','ModuleScript'].includes(x.className)?x.className:'Script',source:String(x.source||'')})));renderScripts();
  restoring=true;for(const m of objects.values()){scene.remove(m);m.geometry.dispose();m.material.dispose();}objects.clear();selectedId=null;counter=0;
  for(const o of data.objects){addObject({...o,idValue:o.id,record:false});const n=Number(o.id.split('_').at(-1));if(Number.isFinite(n))counter=Math.max(counter,n);}
  restoring=false;selectObject(null);saveLocal();
}
function undo(){if(historyIndex<=0)return;historyIndex--;restoreState(history[historyIndex]);updateHistoryButtons();$('status').textContent='Modification annulée';}
function redo(){if(historyIndex>=history.length-1)return;historyIndex++;restoreState(history[historyIndex]);updateHistoryButtons();$('status').textContent='Modification rétablie';}
function downloadJson(name,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportScene(){downloadJson('qwen-studio-scene.json',exportData());$('status').textContent='Export JSON terminé';}
function exportRobloxPlace(){try{const xml=buildRobloxPlaceXml(exportData());const blob=new Blob([xml],{type:'application/xml'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='QwenStudio-Place.rbxlx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('status').textContent='Export Roblox XML terminé';}catch(e){setFeedback('Export Roblox impossible : '+e.message,'error');}}
function renderScripts(){const list=$('scriptList');if(!list)return;list.replaceChildren();for(let i=0;i<scripts.length;i++){const item=scripts[i];const row=document.createElement('button');row.className='script-row';row.textContent=`${item.className} · ${item.name}`;row.addEventListener('click',()=>{ $('scriptName').value=item.name; $('scriptType').value=item.className; $('scriptSource').value=item.source; $('saveScript').dataset.index=String(i); });list.appendChild(row);}}
function saveScript(){const name=safeName($('scriptName').value||'Script');const className=$('scriptType').value;const source=$('scriptSource').value;if(source.length>100000)throw new Error('Script trop long (100 Ko maximum).');const rawIndex=$('saveScript').dataset.index;const idx=rawIndex===''?-1:Number(rawIndex);const item={name,className,source};if(Number.isInteger(idx)&&idx>=0&&idx<scripts.length)scripts[idx]=item;else scripts.push(item);$('saveScript').dataset.index='';renderScripts();commitHistory();setFeedback('Script Luau enregistré localement.','ok');}
function importSceneFile(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result));restoreState(data);commitHistory();setFeedback('Scène importée.','ok');}catch(e){setFeedback('Import refusé : '+e.message,'error');}};reader.onerror=()=>setFeedback('Lecture du fichier impossible.','error');reader.readAsText(file);}
function findByName(name){if(!name)return null;return [...objects.values()].find(m=>m.name.toLowerCase()===String(name).toLowerCase())||null;}
function validateCommands(commands){
  validateCommandShape(commands);
  for(const c of commands){
    if(c.op==='set_property'&&!objects.has(c.id)&&!findByName(c.name))throw new Error(`Objet introuvable : ${c.id||c.name||''}`);
    if(c.op==='rename'&&!objects.has(c.id)&&!findByName(c.from))throw new Error('Objet à renommer introuvable.');
    if(c.op==='delete'&&!objects.has(c.id)&&!findByName(c.name))throw new Error('Objet à supprimer introuvable.');
    if(c.op==='duplicate'&&!objects.has(c.id)&&!findByName(c.name))throw new Error('Objet à dupliquer introuvable.');
    if((c.op==='set_script'||c.op==='delete_script')&&!scripts.some(x=>x.name.toLowerCase()===String(c.name).toLowerCase()))throw new Error(`Script introuvable : ${c.name}`);
  }
}

function executeCommands(commands){validateCommands(commands);const before=stateString();let applied=0;
  try{for(const c of commands){
    if(['create_part','create_sphere','create_cylinder'].includes(c.op)){const type=c.op==='create_sphere'?'Sphere':c.op==='create_cylinder'?'Cylinder':'Box';addObject({type,name:safeName(c.name||type),position:vec(c.position||[0,1,0],'position'),size:vec(c.size||[2,2,2],'size',true),color:validColor(c.color||'#4b91d1'),record:false});applied++;}
    else if(c.op==='set_property'){const m=objects.get(c.id)||findByName(c.name);if(c.position)m.position.set(...vec(c.position,'position'));if(c.size)m.scale.set(...vec(c.size,'size',true));if(c.color)m.material.color.set(validColor(c.color));if(c.name)m.name=safeName(c.name);selectObject(m.userData.objectId);applied++;}
    else if(c.op==='rename'){const m=objects.get(c.id)||findByName(c.from);m.name=safeName(c.name);selectObject(m.userData.objectId);applied++;}
    else if(c.op==='delete'){const m=objects.get(c.id)||findByName(c.name);deleteObject(m.userData.objectId,false);applied++;}
    else if(c.op==='duplicate'){const m=objects.get(c.id)||findByName(c.name);addObject({type:m.userData.partType,name:safeName(c.new_name||m.name+' copie'),position:[m.position.x+2,m.position.y,m.position.z],size:m.scale.toArray(),color:'#'+m.material.color.getHexString(),record:false});applied++;}
    else if(c.op==='create_script'){scripts.push({name:safeName(c.name),className:c.className,source:c.source});renderScripts();applied++;}
    else if(c.op==='set_script'){const script=scripts.find(x=>x.name.toLowerCase()===c.name.toLowerCase());script.source=c.source;renderScripts();applied++;}
    else if(c.op==='delete_script'){const i=scripts.findIndex(x=>x.name.toLowerCase()===c.name.toLowerCase());scripts.splice(i,1);renderScripts();applied++;}
  }}catch(e){restoreState(JSON.parse(before));throw e;}
  commitHistory();return applied;
}
function setFeedback(message,type=''){const el=$('qwenFeedback');el.textContent=message;el.className='feedback '+type;}
function isQwenBridgeReady(){return !!(window.ucapi&&typeof window.ucapi.invoke==='function');}
function bridgeDiagnostic(){if(!window.UCShellJava)return 'Interface UCShellJava absente';if(!window.ucapi||typeof window.ucapi.invoke!=='function')return 'ucapi.invoke absent';return 'Pont JS natif détecté';}
function buildPrompt(userPrompt,requestId){const contract=`Tu es l'agent de construction de Qwen Studio Mobile. Réponds uniquement par un JSON valide : {"request_id":"${requestId}","commands":[...]}. Opérations autorisées : {"op":"create_part|create_sphere|create_cylinder","name":"...","position":[x,y,z],"size":[x,y,z],"color":"#RRGGBB"}, {"op":"set_property","name":"nom exact","position":[...],"size":[...],"color":"#RRGGBB"}, {"op":"rename","from":"nom exact","name":"nouveau nom"}, {"op":"delete","name":"nom exact"}, {"op":"duplicate","name":"nom exact","new_name":"..."}. Maximum 100 commandes. Pour les scripts, utilise create_script avec className Script, LocalScript ou ModuleScript et source Luau complet; set_script ou delete_script pour modifier/supprimer un script existant. Génère du Luau Roblox valide et prudent. N'écris jamais de JavaScript. Identifiant de requête : ${requestId}. Si une donnée manque, fais une hypothèse simple.\n\nConsigne : ${userPrompt}\n\nScène actuelle : ${stateString()}`;return contract;}
function clearPending(){if(pendingTimer){clearTimeout(pendingTimer);pendingTimer=null;}pendingRequestId=null;$('sendQwen').disabled=false;}
async function sendToQwen(){const userPrompt=$('promptInput').value.trim();if(!userPrompt){setFeedback('Écris une consigne avant l’envoi.','error');return;}if(!isQwenBridgeReady()){setFeedback('Pont Qwen absent. Ouvre cette page dans la WebView initialisée par le JS SDK Qwen.','error');return;}if(pendingRequestId){setFeedback('Une demande Qwen est déjà en cours.','error');return;}
  const requestId=`studio_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;pendingRequestId=requestId;
  const args={query:buildPrompt(userPrompt,requestId),ai_tool_scene:'roblox_studio_mobile',meta_data:JSON.stringify({client:'qwen-studio-mobile',protocol:'scene-commands-v3',response_format:'json',request_id:requestId}),chat_req_id:requestId};
  $('sendQwen').disabled=true;setFeedback('Envoi de la consigne à Qwen…');
  pendingTimer=setTimeout(()=>{clearPending();setFeedback('Délai dépassé : aucune réponse finale reçue. Réessaie.','error');},120000);
  try{await new Promise((resolve,reject)=>{const ackTimeout=setTimeout(()=>reject(new Error('Qwen ne confirme pas la prise en charge sous 15 secondes.')),15000);window.ucapi.invoke('AIChat.sendMsg',{...args,success:v=>{clearTimeout(ackTimeout);resolve(v);},fail:e=>{clearTimeout(ackTimeout);reject(new Error(e?.errorMessage||e?.message||JSON.stringify(e)));}});});setFeedback('Demande envoyée. En attente de la réponse finale de Qwen…','ok');}
  catch(e){clearPending();setFeedback('Échec de l’envoi : '+e.message,'error');}
}
// Native Qwen agent callback contract: the host calls this for partial/final/error events.
window.QwenStudio={version:'0.6',receiveAgentEvent(event){
  try{if(!event||typeof event!=='object')throw new Error('Événement natif invalide.');
    if(!pendingRequestId)return {ignored:true,reason:'no-pending-request'};
    const response=String(event.response??'');
    let echoedRequestId=null;
    try{const clean=response.trim().replace(/^```(?:json)?\s*/i,'').replace(/```$/,'').trim();echoedRequestId=JSON.parse(clean)?.request_id??null;}catch{}
    if(event.requestId!==pendingRequestId&&echoedRequestId!==pendingRequestId){
      try { parseCommandJson(response); } catch { return {ignored:true,reason:'request-mismatch'}; }
    }
    if(event.status==='partial'){setFeedback(response.slice(-500)||'Qwen réfléchit…');return {accepted:true,partial:true};}
    if(event.status==='error'){clearPending();setFeedback(event.message||'L’agent Qwen a signalé une erreur.','error');return {accepted:true,error:true};}
    if(event.status==='complete'){
      const commands=parseCommandJson(response);const count=executeCommands(commands);clearPending();$('jsonInput').value=response;setFeedback(`${count} commande(s) reçue(s) et appliquée(s) automatiquement.`, 'ok');return {accepted:true,applied:count};
    }
    throw new Error('Statut d’événement inconnu.');
  }catch(e){clearPending();setFeedback('Réponse de l’agent non appliquée : '+e.message,'error');return {accepted:false,error:e.message};}
}};

$('addPart').addEventListener('click',()=>addObject({name:'Part'}));
$('addSphere').addEventListener('click',()=>addObject({type:'Sphere',name:'Sphere',size:[2,2,2],color:'#a77be8'}));
$('addCylinder').addEventListener('click',()=>addObject({type:'Cylinder',name:'Cylinder',size:[2,2,2],color:'#d5a35b'}));
$('resetCamera').addEventListener('click',()=>{camera.position.set(13,12,16);controls.target.set(0,1,0);controls.update();});
$('undoBtn').addEventListener('click',undo);$('redoBtn').addEventListener('click',redo);
$('exportBtn').addEventListener('click',exportScene);$('importBtn').addEventListener('click',()=>$('importFile').click());
$('importFile').addEventListener('change',e=>{importSceneFile(e.target.files?.[0]);e.target.value='';});
$('sendQwen').addEventListener('click',sendToQwen);
$('saveScript').addEventListener('click',()=>{try{saveScript();}catch(e){setFeedback(e.message,'error');}});
$('newScript').addEventListener('click',()=>{$('scriptName').value='Script';$('scriptType').value='Script';$('scriptSource').value='-- Script serveur\nprint("Hello Roblox!")';$('saveScript').dataset.index='';});
$('exportRobloxBtn').addEventListener('click',exportRobloxPlace);
$('testAgentEvent').addEventListener('click',()=>{const requestId=`demo_${Date.now()}`;pendingRequestId=requestId;const response=JSON.stringify({commands:[{op:'create_part',name:'Mur de démonstration',position:[-2,2,0],size:[1,4,6],color:'#8d9cac'},{op:'create_part',name:'Toit de démonstration',position:[0,4.2,0],size:[5,0.8,7],color:'#c66b53'},{op:'create_cylinder',name:'Colonne',position:[2,1.5,2],size:[1,3,1],color:'#d2a35b'}]});window.QwenStudio.receiveAgentEvent({requestId,status:'complete',response});});
$('applyJson').addEventListener('click',()=>{try{const count=executeCommands(parseCommandJson($('jsonInput').value));setFeedback(`${count} commande(s) appliquée(s).`,'ok');}catch(e){setFeedback('Réponse refusée : '+e.message,'error');}});
renderer.domElement.addEventListener('pointerdown',e=>{const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...objects.values()]);if(hits.length)selectObject(hits[0].object.userData.objectId);});
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
$('loading').remove();
$('rendererStatus').textContent = rendererMode === 'webgl' ? 'WebGL' : 'SVG 3D';
const bridgeReady=isQwenBridgeReady();$('bridgeStatus').textContent=bridgeReady?'Pont natif détecté':'Pont indisponible';$('bridgeStatus').title=bridgeDiagnostic();$('bridgeStatus').className='status-pill '+(bridgeReady?'online':'offline');
try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(saved?.objects){restoreState(saved);history=[stateString()];historyIndex=0;}}catch{}
if(!objects.size)addObject({name:'Part',position:[0,1,0],size:[2,2,2],color:'#4b91d1'});
renderScripts();
if(history.length===0){history=[stateString()];historyIndex=0;}updateHistoryButtons();
