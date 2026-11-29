const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const n = value => Number.isFinite(Number(value)) ? Number(value).toFixed(4).replace(/\.?0+$/,'') : '0';
const hexRgb = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const identity = '<R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12><R20>0</R20><R21>0</R21><R22>1</R22>';
function partXml(o,index){
  const [x,y,z]=(o.position||[0,1,0]).map(n),[sx,sy,sz]=(o.size||[2,2,2]).map(n),[r,g,b]=hexRgb(o.color||'#4b91d1');
  const shape=o.type==='Sphere'?1:o.type==='Cylinder'?2:0;
  return `<Item class="Part" referent="RBX${index}"><Properties><bool name="Anchored">true</bool><bool name="CanCollide">true</bool><bool name="CanQuery">true</bool><bool name="CanTouch">true</bool><CoordinateFrame name="CFrame"><X>${x}</X><Y>${y}</Y><Z>${z}</Z>${identity}</CoordinateFrame><Color3 name="Color3"><R>${n(r)}</R><G>${n(g)}</G><B>${n(b)}</B></Color3><token name="Shape">${shape}</token><string name="Name">${esc(o.name||'Part')}</string><Vector3 name="Size"><X>${sx}</X><Y>${sy}</Y><Z>${sz}</Z></Vector3><float name="Transparency">0</float><float name="Reflectance">0</float></Properties></Item>`;
}
function scriptXml(script,index){
  const cls=['Script','LocalScript','ModuleScript'].includes(script.className)?script.className:'Script';
  return `<Item class="${cls}" referent="RBX${index}"><Properties><bool name="Disabled">false</bool><string name="Name">${esc(script.name||cls)}</string><ProtectedString name="Source">${esc(script.source||'')}</ProtectedString></Properties></Item>`;
}
export function buildRobloxPlaceXml(data){
  if(!data||data.format!=='qwen-studio-scene'||!Array.isArray(data.objects)||!Array.isArray(data.scripts||[]))throw new Error('Données de scène invalides.');
  if(data.objects.length>2000||(data.scripts||[]).length>200)throw new Error('Limite d’export dépassée.');
  let id=1;const parts=data.objects.map(o=>partXml(o,id++));
  const scripts=(data.scripts||[]).map(s=>scriptXml(s,id++));
  const workspace=`<Item class="Workspace" referent="RBX0"><Properties><string name="Name">Workspace</string></Properties>${parts.join('')}</Item>`;
  const serverScripts=scripts.filter((_,i)=>(data.scripts||[])[i]?.className!=='LocalScript').join('');
  const localScripts=scripts.filter((_,i)=>(data.scripts||[])[i]?.className==='LocalScript').join('');
  const server=`<Item class="ServerScriptService" referent="RBX${id++}"><Properties><string name="Name">ServerScriptService</string></Properties>${serverScripts}</Item>`;
  const playerScripts=`<Item class="StarterPlayer" referent="RBX${id++}"><Properties><string name="Name">StarterPlayer</string></Properties><Item class="StarterPlayerScripts" referent="RBX${id++}"><Properties><string name="Name">StarterPlayerScripts</string></Properties>${localScripts}</Item></Item>`;
  return `<?xml version="1.0" encoding="utf-8"?>\n<roblox version="4">${workspace}${server}${playerScripts}</roblox>`;
}
