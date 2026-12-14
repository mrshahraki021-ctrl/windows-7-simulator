import * as React from 'react';
import { listFiles, getFile, saveFile, createFolder, deleteEntry, restoreEntry, emptyRecycleBin } from './filesystem';
import { useEffect, useState } from 'react';
import { Computer, Folder, Globe, Trash2, User, Search, ChevronUp, Volume2, Wifi, BatteryFull, Settings, FileText, Image, Calculator, HelpCircle, Monitor, X, Minus, Square, ChevronRight, ChevronLeft, ArrowUp, HardDrive, Star, Music, Video, Download, Home, LayoutGrid, RefreshCw, Shield, Paintbrush, File, Disc, Menu } from 'lucide-react';

type AppName = 'Computer' | 'Recycle Bin' | 'Internet Explorer' | 'Documents' | 'Notepad' | 'Paint' | 'Calculator' | 'Control Panel';
type Frame = { left:number; top:number; width:number; height:number };
type Interaction = { kind:'drag'|'resize'; app:AppName; pointerX:number; pointerY:number; frame:Frame } | null;
type DesktopItem = { name: AppName; tint: string };
const desktopItems: DesktopItem[] = [
  { name: 'Computer', tint: '#d9e8f4' },
  { name: 'Recycle Bin', tint: '#d8edf8' },
  { name: 'Internet Explorer', tint: '#4aa7df' },
];
const pinned = [
  { name: 'Internet Explorer', color: 'ie' },
  { name: 'Windows Explorer', color: 'folder' },
  { name: 'Windows Media Player', color: 'media' },
];
const initialFrame = (): Frame => ({ left:Math.max(18,(window.innerWidth-720)/2), top:Math.max(24,(window.innerHeight-440)/2-20), width:720, height:440 });
const iconFor = (name:string) => name==='Computer'?'computer':name==='Recycle Bin'?'recycle':name==='Internet Explorer'?'ie':name==='Notepad'?'notepad':name==='Paint'?'paint':name==='Calculator'?'calculator':name==='Control Panel'?'control':'folder';

function WinLogo({ small = false }: { small?: boolean }) {
  return <span className={small ? 'win-logo small' : 'win-logo'} aria-label="Windows logo"><i className="pane red" /><i className="pane green" /><i className="pane blue" /><i className="pane yellow" /></span>;
}
function AppIcon({ kind }: { kind: string }) {
  const src: Record<string, string> = { ie:'/assets/icons/internet-explorer.svg', folder:'/assets/icons/folder.svg', media:'/assets/icons/media-player.svg', computer:'/assets/icons/computer.svg', recycle:'/assets/icons/recycle-bin.svg', notepad:'/assets/icons/notepad.svg', paint:'/assets/icons/paint.svg', calculator:'/assets/icons/calculator.svg', control:'/assets/icons/control-panel.svg' };
  return <img className={'asset-icon '+kind} src={src[kind] || src.computer} alt="" draggable="false" />;
}

function ExplorerContents({ name, openApp }: { name:AppName; openApp:(name:AppName)=>void }) {
 const [location,setLocation]=useState(name==='Documents'?'/Documents':name==='Recycle Bin'?'Recycle Bin':'/');const [view,setView]=useState<'icons'|'details'>('icons');const [refresh,setRefresh]=useState(0);
 const path=location.startsWith('/')?location:'/Documents';const rows=name==='Recycle Bin'?listFiles('/',true).concat(listFiles('/Documents',true)):listFiles(path).filter(x=>!x.deleted);
 const refreshFiles=()=>setRefresh(v=>v+1);
 const addFolder=()=>{const folder=window.prompt('New folder name:');if(folder?.trim()){if(!createFolder(folder.trim(),path))window.alert('An item with this name already exists.');refreshFiles()}};
 const remove=(id:string)=>{deleteEntry(id);refreshFiles()};
 return <div className="explorer-shell"><div className="explorer-command"><button onClick={addFolder}>New folder</button><button onClick={()=>setView(view==='icons'?'details':'icons')}><LayoutGrid size={14}/> Views</button><button onClick={()=>{if(name==='Recycle Bin'){emptyRecycleBin();refreshFiles()}}}>{name==='Recycle Bin'?'Empty Recycle Bin':'System properties'}</button></div>
 <div className="explorer-navigation"><button aria-label="Back" onClick={()=>setLocation('/') }><ChevronLeft size={17}/></button><button aria-label="Forward" disabled><ChevronRight size={17}/></button><button aria-label="Up" onClick={()=>setLocation('/') }><ArrowUp size={16}/></button><div className="explorer-address"><Home size={14}/><span>{location}</span></div><div className="explorer-search"><Search size={13}/><span>Search {name}</span></div></div>
 <div className="explorer-main"><aside className="explorer-sidebar"><b><Star size={13}/> Favorites</b><button onClick={()=>setLocation('/Desktop')}>Desktop</button><button onClick={()=>setLocation('/Downloads')}>Downloads</button><b><Folder size={13}/> Libraries</b><button onClick={()=>{setLocation('/Documents')}}>Documents</button><button onClick={()=>setLocation('/Music')}>Music</button><button onClick={()=>setLocation('/Pictures')}>Pictures</button><b><Computer size={13}/> Computer</b><button onClick={()=>setLocation('/')}>Computer</button><b><Globe size={13}/> Network</b></aside>
 <section className={'explorer-files '+(view==='details'?'details-view':'')} key={refresh}>{rows.length===0?<div className="recycle-empty"><AppIcon kind={name==='Recycle Bin'?'recycle':'folder'}/><span>{name==='Recycle Bin'?'This folder is empty.':'This folder is empty.'}</span></div>:rows.map(row=><div className="explorer-file" key={row.id} onDoubleClick={()=>row.type==='file'&&row.name.toLowerCase().endsWith('.txt')&&openApp('Notepad')}><span className="file-art">{row.type==='folder'?<AppIcon kind="folder"/>:<FileText size={32}/>}</span><span className="file-name">{row.name}</span><span className="file-detail">{row.type==='folder'?'File folder':'Text Document'}</span><span className="file-date">{new Date(row.modified).toLocaleDateString()}</span><button className="file-action" onClick={()=>name==='Recycle Bin'?(restoreEntry(row.id),refreshFiles()):remove(row.id)}>{name==='Recycle Bin'?'Restore':'Delete'}</button></div>)}</section></div><footer className="explorer-status">{rows.length} items · Stored on this device</footer></div>;
}
