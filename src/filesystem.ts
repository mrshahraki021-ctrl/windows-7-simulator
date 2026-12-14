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
