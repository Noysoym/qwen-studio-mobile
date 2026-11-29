export function vec(value,label,positive=false){
  if(!Array.isArray(value)||value.length!==3||!value.every(n=>typeof n==='number'&&Number.isFinite(n)))throw new Error(`${label} doit contenir trois nombres.`);
  if(positive&&value.some(n=>n<=0))throw new Error(`${label} doit contenir des valeurs positives.`);
  return value.map(n=>Math.max(positive?.1:-100,Math.min(100,n)));
}
export function validColor(color){if(typeof color!=='string'||!/^#[0-9a-fA-F]{6}$/.test(color))throw new Error('Couleur invalide : utilise #RRGGBB.');return color;}
export function safeName(name){if(typeof name!=='string'||!name.trim())throw new Error('Nom invalide.');return name.trim().slice(0,48);}
export function parseCommandJson(raw){
  if(typeof raw!=='string'||raw.length>200000)throw new Error('Réponse JSON absente ou trop volumineuse.');
  const text=raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/```$/,'').trim();
  const data=JSON.parse(text);return Array.isArray(data)?data:data?.commands;
}
export function validateCommandShape(commands){
  if(!Array.isArray(commands)||commands.length<1||commands.length>100)throw new Error('Le tableau commands doit contenir entre 1 et 100 commandes.');
  for(const c of commands){
    if(!c||typeof c!=='object'||Array.isArray(c))throw new Error('Commande invalide.');
    if(['create_part','create_sphere','create_cylinder'].includes(c.op)){
      if(c.position)vec(c.position,'position');if(c.size)vec(c.size,'size',true);if(c.color)validColor(c.color);if(c.name)safeName(c.name);
    } else if(c.op==='set_property'){
      if(!c.id&&!c.name)throw new Error('set_property doit cibler un id ou un nom.');
      if(!c.position&&!c.size&&!c.color&&!c.name)throw new Error('Aucune propriété à modifier.');
      if(c.position)vec(c.position,'position');if(c.size)vec(c.size,'size',true);if(c.color)validColor(c.color);if(c.name)safeName(c.name);
    } else if(c.op==='rename'){
      if(!c.id&&!c.from)throw new Error('rename doit cibler un id ou un nom.');safeName(c.name);
    } else if(c.op==='delete'){
      if(!c.id&&!c.name)throw new Error('delete doit cibler un id ou un nom.');
    } else if(c.op==='duplicate'){
      if(!c.id&&!c.name)throw new Error('duplicate doit cibler un id ou un nom.');if(c.new_name)safeName(c.new_name);
    } else if(c.op==='create_script'){
      safeName(c.name);if(!['Script','LocalScript','ModuleScript'].includes(c.className))throw new Error('Type de script Luau invalide.');if(typeof c.source!=='string'||c.source.length>100000)throw new Error('Source Luau invalide ou trop longue.');
    } else if(c.op==='set_script'){
      safeName(c.name);if(typeof c.source!=='string'||c.source.length>100000)throw new Error('Source Luau invalide ou trop longue.');
    } else if(c.op==='delete_script'){
      safeName(c.name);
    } else throw new Error(`Opération non autorisée : ${c.op}`);
  }
  return true;
}
