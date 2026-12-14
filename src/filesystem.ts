export type VirtualEntry = { id:string; name:string; path:string; type:'folder'|'file'; content?:string; modified:number; deleted?:boolean };
const STORAGE_KEY='win7-simulator-files-v1';
const seed:VirtualEntry[]=[
 {id:'desktop',name:'Desktop',path:'/',type:'folder',modified:Date.now()},
 {id:'documents',name:'Documents',path:'/',type:'folder',modified:Date.now()},
 {id:'pictures',name:'Pictures',path:'/',type:'folder',modified:Date.now()},
 {id:'music',name:'Music',path:'/',type:'folder',modified:Date.now()},
 {id:'downloads',name:'Downloads',path:'/',type:'folder',modified:Date.now()},
 {id:'readme',name:'Welcome.txt',path:'/Documents',type:'file',content:'Welcome to Windows 7 Simulator!\n\nYour documents are stored in this browser on this device.',modified:Date.now()}
];
function read():VirtualEntry[]{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))return parsed}}catch{}return seed}
function write(items:VirtualEntry[]){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
export function listFiles(path='/',deleted=false){return read().filter(x=>(!!x.deleted)===deleted&&x.path===path)}
export function listDeleted(){return read().filter(x=>!!x.deleted)}
export function getEntry(id:string){return read().find(x=>x.id===id)}
export function getFile(name:string,path='/Documents'){return read().find(x=>!x.deleted&&x.type==='file'&&x.name.toLowerCase()===name.toLowerCase()&&x.path===path)}
export function saveFile(name:string,content:string,path='/Documents'){const items=read();const existing=items.find(x=>!x.deleted&&x.type==='file'&&x.path===path&&x.name.toLowerCase()===name.toLowerCase());if(existing){existing.content=content;existing.modified=Date.now()}else items.push({id:crypto.randomUUID(),name,path,type:'file',content,modified:Date.now()});write(items)}
export function createFolder(name:string,path='/Documents'){const items=read();if(!name.trim()||items.some(x=>!x.deleted&&x.path===path&&x.name.toLowerCase()===name.toLowerCase()))return false;items.push({id:crypto.randomUUID(),name:name.trim(),path,type:'folder',modified:Date.now()});write(items);return true}
export function renameEntry(id:string,name:string){const items=read();const entry=items.find(x=>x.id===id&&!x.deleted);if(!entry||!name.trim()||items.some(x=>!x.deleted&&x.path===entry.path&&x.id!==id&&x.name.toLowerCase()===name.trim().toLowerCase()))return false;entry.name=name.trim();entry.modified=Date.now();write(items);return true}
export function deleteEntry(id:string){const items=read();const entry=items.find(x=>x.id===id&&!x.deleted);if(!entry)return;const prefix=(entry.path==='/'?'':entry.path)+'/'+entry.name;const mark=(item:VirtualEntry)=>item.id===id||(entry.type==='folder'&&(item.path===prefix||item.path.startsWith(prefix+'/')));items.forEach(item=>{if(mark(item)){item.deleted=true;item.modified=Date.now()}});write(items)}
export function restoreEntry(id:string){const items=read();const entry=items.find(x=>x.id===id&&x.deleted);if(!entry)return;entry.deleted=false;const prefix=(entry.path==='/'?'':entry.path)+'/'+entry.name;items.forEach(item=>{if(item.deleted&&(item.path===prefix||item.path.startsWith(prefix+'/')))item.deleted=false});write(items)}
export function emptyRecycleBin(){write(read().filter(x=>!x.deleted))}

export function copyEntry(id:string,destinationPath:string){
 const items=read();const source=items.find(x=>x.id===id&&!x.deleted);if(!source)return false;
 const prefix=(source.path==='/'?'':source.path)+'/'+source.name;
 const descendants=source.type==='folder'?items.filter(x=>!x.deleted&&x.path.startsWith(prefix+'/')):[];
 const baseName=source.name;let name=baseName;let n=1;
 while(items.some(x=>!x.deleted&&x.path===destinationPath&&x.name.toLowerCase()===name.toLowerCase())){name=baseName.replace(/(\.[^.]+)$/,'')+' - Copy'+(n>1?' '+n:'')+(baseName.match(/(\.[^.]+)$/)?.[1]||'');n++}
 const newPrefix=(destinationPath==='/'?'':destinationPath)+'/'+name;
 const clones:VirtualEntry[]=[{...source,id:crypto.randomUUID(),name,path:destinationPath,modified:Date.now(),deleted:false},...descendants.map(x=>({...x,id:crypto.randomUUID(),path:newPrefix+x.path.slice(prefix.length),modified:Date.now(),deleted:false}))];
 write([...items,...clones]);return true;
}
export function moveEntry(id:string,destinationPath:string){
 const items=read();const source=items.find(x=>x.id===id&&!x.deleted);if(!source||source.path===destinationPath)return false;
 const prefix=(source.path==='/'?'':source.path)+'/'+source.name;
 if(source.type==='folder'&&destinationPath.startsWith(prefix))return false;
 if(items.some(x=>!x.deleted&&x.path===destinationPath&&x.name.toLowerCase()===source.name.toLowerCase()))return false;
 const nextPrefix=(destinationPath==='/'?'':destinationPath)+'/'+source.name;
 items.forEach(x=>{if(x.id===id){x.path=destinationPath;x.modified=Date.now()}else if(source.type==='folder'&&x.path.startsWith(prefix+'/')){x.path=nextPrefix+x.path.slice(prefix.length);x.modified=Date.now()}});
 write(items);return true;
}
