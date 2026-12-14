import * as React from 'react';
import { listFiles, getFile, saveFile, createFolder, deleteEntry, restoreEntry, emptyRecycleBin, renameEntry } from './filesystem';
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
 const path=location.startsWith('/')?location:'/Documents';const rows=name==='Recycle Bin'?listFiles('/',true).concat(listFiles('/Documents',true),listFiles('/Desktop',true),listFiles('/Pictures',true),listFiles('/Music',true),listFiles('/Downloads',true)):listFiles(path).filter(x=>!x.deleted);
 const refreshFiles=()=>setRefresh(v=>v+1);
 const addFolder=()=>{const folder=window.prompt('New folder name:');if(folder?.trim()){if(!createFolder(folder.trim(),path))window.alert('An item with this name already exists.');refreshFiles()}};
 const remove=(id:string)=>{deleteEntry(id);refreshFiles()};
 const rename=(id:string,current:string)=>{const next=window.prompt('Rename item:',current);if(next?.trim()){renameEntry(id,next.trim());refreshFiles()}};
 return <div className="explorer-shell"><div className="explorer-command"><button onClick={addFolder}>New folder</button><button onClick={()=>setView(view==='icons'?'details':'icons')}><LayoutGrid size={14}/> Views</button><button onClick={()=>{if(name==='Recycle Bin'){emptyRecycleBin();refreshFiles()}}}>{name==='Recycle Bin'?'Empty Recycle Bin':'System properties'}</button></div>
 <div className="explorer-navigation"><button aria-label="Back" onClick={()=>setLocation('/') }><ChevronLeft size={17}/></button><button aria-label="Forward" disabled><ChevronRight size={17}/></button><button aria-label="Up" onClick={()=>setLocation(path==='/'?'/':path.substring(0,path.lastIndexOf('/'))||'/') }><ArrowUp size={16}/></button><div className="explorer-address"><Home size={14}/><span>{location}</span></div><div className="explorer-search"><Search size={13}/><span>Search {name}</span></div></div>
 <div className="explorer-main"><aside className="explorer-sidebar"><b><Star size={13}/> Favorites</b><button onClick={()=>setLocation('/Desktop')}>Desktop</button><button onClick={()=>setLocation('/Downloads')}>Downloads</button><b><Folder size={13}/> Libraries</b><button onClick={()=>setLocation('/Documents')}>Documents</button><button onClick={()=>setLocation('/Music')}>Music</button><button onClick={()=>setLocation('/Pictures')}>Pictures</button><b><Computer size={13}/> Computer</b><button onClick={()=>setLocation('/')}>Computer</button><b><Trash2 size={13}/> Recycle Bin</b><button onClick={()=>openApp('Recycle Bin')}>Open Recycle Bin</button><b><Globe size={13}/> Network</b></aside>
 <section className={'explorer-files '+(view==='details'?'details-view':'')} key={refresh}>{rows.length===0?<div className="recycle-empty"><AppIcon kind={name==='Recycle Bin'?'recycle':'folder'}/><span>{name==='Recycle Bin'?'This folder is empty.':'This folder is empty.'}</span></div>:rows.map(row=><div className="explorer-file" key={row.id} onDoubleClick={()=>row.type==='folder'?setLocation((path==='/'?'':path)+'/'+row.name):row.name.toLowerCase().endsWith('.txt')&&openApp('Notepad')}><span className="file-art">{row.type==='folder'?<AppIcon kind="folder"/>:row.name.toLowerCase().endsWith('.png')||row.name.toLowerCase().endsWith('.jpg')||row.name.toLowerCase().endsWith('.jpeg')?<Image size={32}/>:<FileText size={32}/>}</span><span className="file-name">{row.name}</span><span className="file-detail">{row.type==='folder'?'File folder':/\.(png|jpe?g)$/i.test(row.name)?'PNG Image':'Text Document'}</span><span className="file-date">{new Date(row.modified).toLocaleDateString()}</span><button className="file-action" onClick={()=>name==='Recycle Bin'?(restoreEntry(row.id),refreshFiles()):remove(row.id)}>{name==='Recycle Bin'?'Restore':'Delete'}</button><button className="file-action" onClick={()=>rename(row.id,row.name)}>Rename</button></div>)}</section></div><footer className="explorer-status">{rows.length} items · Stored on this device</footer></div>;
}
function UnplugIcon(){return <HardDrive size={14}/>}


function NotepadApp(){const [value,setValue]=useState('');const [saved,setSaved]=useState(true);const [filename,setFilename]=useState('Untitled.txt');const save=()=>{const name=window.prompt('Save as (in Documents):',filename);if(name===null)return;const finalName=name.trim()||'Untitled.txt';saveFile(finalName,value);setFilename(finalName);setSaved(true)};const open=()=>{const name=window.prompt('Open a text file from Documents:',filename);if(!name)return;const file=getFile(name);if(!file){window.alert('File not found in Documents.');return}setValue(file.content||'');setFilename(file.name);setSaved(true)};return <div className="notepad-app"><div className="notepad-menu"><button onClick={open}>Open…</button><button onClick={save}>Save</button><button onClick={()=>{if(!saved&&!window.confirm('Discard unsaved changes?'))return;setValue('');setFilename('Untitled.txt');setSaved(true)}}>New</button><span>{filename} · {saved?'Saved':'Unsaved changes'}</span></div><textarea className="notepad-area" aria-label="Notepad document" spellCheck={false} value={value} onChange={e=>{setValue(e.target.value);setSaved(false)}}/><footer className="app-status">Ln {value.split('\\n').length}, Col {value.slice(value.lastIndexOf('\\n')+1).length+1} · {value.length} characters <button onClick={save}>Save</button></footer></div>}
function CalculatorApp(){const [display,setDisplay]=useState('0');const [stored,setStored]=useState<number|null>(null);const [operator,setOperator]=useState<string|null>(null);const [fresh,setFresh]=useState(true);const [memory,setMemory]=useState(0);const [history,setHistory]=useState('');const calc=(a:number,b:number,o:string)=>o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:o==='÷'?(b===0?NaN:a/b):b;const digit=(d:string)=>{setDisplay(v=>fresh||v==='0'?d:v.length<14?v+d:v);setFresh(false)};const press=(k:string)=>{if(/^\d$/.test(k)){digit(k);return}if(k==='.') {if(fresh){setDisplay('0.');setFresh(false)}else if(!display.includes('.'))setDisplay(display+'.');return}if(['+','−','×','÷'].includes(k)){setStored(Number(display));setOperator(k);setHistory(display+' '+k);setFresh(true);return}if(k==='='){if(operator!==null&&stored!==null){const n=calc(stored,Number(display),operator);setDisplay(Number.isFinite(n)?String(Number(n.toPrecision(12))):'Cannot divide by zero');setHistory(stored+' '+operator+' '+display+' =');setOperator(null);setStored(null);setFresh(true)}return}if(k==='C'){setDisplay('0');setStored(null);setOperator(null);setFresh(true);setHistory('');return}if(k==='CE'){setDisplay('0');setFresh(true);return}if(k==='⌫'){setDisplay(v=>v.length>1?v.slice(0,-1):'0');return}if(k==='+/−')setDisplay(v=>v==='0'?v:String(-Number(v)));if(k==='%')setDisplay(String(Number(display)/100));if(k==='√')setDisplay(Number(display)<0?'Invalid input':String(Math.sqrt(Number(display))));if(k==='1/x')setDisplay(Number(display)===0?'Cannot divide by zero':String(1/Number(display)))};const keys=['%','√','1/x','⌫','CE','C','+/−','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];return <div className="calculator-app"><div className="calc-menu"><button>View</button><button>Edit</button><button>Help</button></div><div className="calc-history">{history||'Standard'}</div><div className="calc-display">{display}</div><div className="calc-memory"><button onClick={()=>setMemory(0)}>MC</button><button onClick={()=>setDisplay(String(memory))}>MR</button><button onClick={()=>setMemory(memory+Number(display))}>M+</button><button onClick={()=>setMemory(memory-Number(display))}>M−</button><button onClick={()=>setMemory(Number(display))}>MS</button></div><div className="calc-keys">{keys.map(k=><button key={k} className={['=','+','−','×','÷'].includes(k)?'operator':''} onClick={()=>press(k)}>{k}</button>)}</div></div>}
function PaintApp(){const ref=React.useRef<HTMLCanvasElement|null>(null);const drawing=React.useRef(false);const last=React.useRef<{x:number;y:number}|null>(null);const [color,setColor]=useState('#111111');const [size,setSize]=useState(4);const [eraser,setEraser]=useState(false);const [filename,setFilename]=useState('Untitled.png');const [status,setStatus]=useState('Ready');const paintCanvas=()=>ref.current?.getContext('2d');const clearCanvas=()=>{const c=paintCanvas();if(c){c.clearRect(0,0,800,430);c.fillStyle='#fff';c.fillRect(0,0,800,430)}};useEffect(()=>{clearCanvas()},[]);const point=(e:React.PointerEvent<HTMLCanvasElement>)=>{const r=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*430/r.height}};const move=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!drawing.current||!last.current)return;const p=point(e),c=paintCanvas();if(c){c.beginPath();c.moveTo(last.current.x,last.current.y);c.lineTo(p.x,p.y);c.strokeStyle=eraser?'#fff':color;c.lineWidth=eraser?size*4:size;c.lineCap='round';c.lineJoin='round';c.stroke()}last.current=p};const saveImage=()=>{const canvas=ref.current;if(!canvas)return;const name=window.prompt('Save picture in Pictures as:',filename);if(name===null)return;const finalName=(name.trim()||'Untitled.png').replace(/\.(png|jpe?g)$/i,'')+'.png';try{saveFile(finalName,canvas.toDataURL('image/png'),'/Pictures');setFilename(finalName);setStatus('Saved to Pictures')}catch{setStatus('Could not save: browser storage may be full')}};const openImage=()=>{const name=window.prompt('Open a picture from Pictures:',filename);if(!name)return;const file=getFile(name,'/Pictures');if(!file?.content){setStatus('Picture not found in Pictures');return}const img=new window.Image();img.onload=()=>{const c=paintCanvas();if(c){c.clearRect(0,0,800,430);c.fillStyle='#fff';c.fillRect(0,0,800,430);const scale=Math.min(800/img.width,430/img.height);const w=img.width*scale,h=img.height*scale;c.drawImage(img,(800-w)/2,(430-h)/2,w,h);setFilename(file.name);setStatus('Opened from Pictures')}};img.onerror=()=>setStatus('This picture could not be opened');img.src=file.content};return <div className="paint-app"><div className="paint-ribbon"><div className="paint-tools"><button onClick={openImage}>Open</button><button onClick={saveImage}>Save</button><button className={!eraser?'chosen':''} onClick={()=>setEraser(false)}>Pencil</button><button className={eraser?'chosen':''} onClick={()=>setEraser(true)}>Eraser</button><button onClick={()=>{clearCanvas();setStatus('Canvas cleared')}}>Clear</button><label>Size <input type="range" min="1" max="12" value={size} onChange={e=>setSize(Number(e.target.value))}/></label></div><div className="paint-colors">{['#111111','#ffffff','#e53935','#ff9800','#fdd835','#43a047','#00acc1','#1e88e5','#3949ab','#8e24aa','#795548','#9e9e9e'].map(c=><button key={c} title={c} style={{background:c,outline:color===c?'2px solid #2478bd':'1px solid #8797a5'}} onClick={()=>{setColor(c);setEraser(false)}}/>)}</div></div><div className="paint-canvas-wrap"><canvas ref={ref} width={800} height={430} onPointerDown={e=>{drawing.current=true;last.current=point(e);e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={move} onPointerUp={()=>{drawing.current=false;last.current=null}} onPointerCancel={()=>{drawing.current=false;last.current=null}}/></div><footer className="app-status"><span>{filename} · {status}</span><span>Paint · {eraser?'Eraser':'Pencil'} · {size}px</span></footer></div>}function ControlPanelApp(){const [category,setCategory]=useState('System and Security');const [view,setView]=useState('Category');const cats=[['System and Security','Review your computer’s status, back up files, and restore settings.'],['Network and Internet','View network status and tasks.'],['Hardware and Sound','Add devices and configure sound.'],['Programs','Uninstall a program or change Windows features.'],['User Accounts','Change account type and manage credentials.'],['Appearance and Personalization','Change the theme, desktop background, and screen resolution.'],['Clock, Language, and Region','Change date, time, and regional settings.'],['Ease of Access','Optimize accessibility settings.']];const icons=[<Shield/>,<Globe/>,<HardDrive/>,<LayoutGrid/>,<User/>,<Monitor/>,<Settings/>,<HelpCircle/>];return <div className="control-panel-app"><div className="cp-toolbar"><button>Control Panel Home</button><span>›</span><button>All Control Panel Items</button><select value={view} onChange={e=>setView(e.target.value)}><option>Category</option><option>Large icons</option><option>Small icons</option></select></div><h2>Adjust your computer’s settings</h2><div className={'cp-categories '+(view!=='Category'?'cp-icons':'')}>{cats.map(([title,desc],i)=><button key={title} className={category===title?'selected':''} onClick={()=>setCategory(title)}><span className="cp-icon">{icons[i]}</span><span><b>{title}</b>{view==='Category'&&<small>{desc}</small>}</span></button>)}</div><div className="cp-detail"><b>{category}</b><p>{cats.find(c=>c[0]===category)?.[1]}</p><span>Select a task to view available settings.</span></div></div>}
function InternetExplorerApp(){const [url,setUrl]=useState('https://www.example.com');const [submitted,setSubmitted]=useState('');return <div className="ie-app"><div className="ie-menu"><button>File</button><button>Edit</button><button>View</button><button>Favorites</button><button>Tools</button><button>Help</button></div><form className="ie-address" onSubmit={e=>{e.preventDefault();setSubmitted(url)}}><button type="button">‹</button><button type="button">›</button><span>Address</span><input value={url} onChange={e=>setUrl(e.target.value)}/><button type="submit">Go</button></form><div className="ie-page"><Globe size={46}/><h2>Internet Explorer</h2><p>{submitted?'Navigation requested: '+submitted:'Your home page'}</p><small>This simulator does not load external websites. The address bar is interactive for demonstration.</small></div><footer className="app-status">Internet · Protected Mode: On</footer></div>}
export default function App() {
  const [time,setTime]=useState(new Date());
  const [startOpen,setStartOpen]=useState(false);
  const [selected,setSelected]=useState<string|null>(null);
  const [context,setContext]=useState<{x:number;y:number}|null>(null);
  const [openApps,setOpenApps]=useState<AppName[]>([]);
  const [minimized,setMinimized]=useState<AppName[]>([]);
  const [active,setActive]=useState<AppName|null>(null);
  const [frames,setFrames]=useState<Partial<Record<AppName,Frame>>>({});
  const [maximized,setMaximized]=useState<AppName[]>([]);
  const [interaction,setInteraction]=useState<Interaction>(null);
  const [zOrder,setZOrder]=useState<Record<string,number>>({});
  const [zCounter,setZCounter]=useState(20);
  const [query,setQuery]=useState('');
  const [showHidden,setShowHidden]=useState(false);

  useEffect(()=>{const id=window.setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(id)},[]);
  useEffect(()=>{const close=()=>setContext(null);window.addEventListener('click',close);return()=>window.removeEventListener('click',close)},[]);
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){setStartOpen(false);setContext(null);setInteraction(null)}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);

  const getFrame=(name:AppName):Frame=>frames[name]||initialFrame();
  const focusApp=(name:AppName)=>{setActive(name);setZCounter(v=>v+1);setZOrder(old=>({...old,[name]:zCounter+1}));};
  const openApp=(name:AppName)=>{setOpenApps(old=>old.includes(name)?old:[...old,name]);setMinimized(old=>old.filter(x=>x!==name));focusApp(name);setStartOpen(false);setContext(null)};
  const closeApp=(name:AppName)=>{setOpenApps(old=>old.filter(x=>x!==name));setMinimized(old=>old.filter(x=>x!==name));setMaximized(old=>old.filter(x=>x!==name));setActive(old=>old===name?null:old)};
  const toggleTaskApp=(name:AppName)=>{if(!openApps.includes(name)){openApp(name);return}if(active===name&&!minimized.includes(name)){setMinimized(old=>[...old,name]);setActive(null)}else{setMinimized(old=>old.filter(x=>x!==name));focusApp(name)}};
  const beginInteraction=(e:React.PointerEvent<HTMLElement>,name:AppName,kind:'drag'|'resize')=>{if(maximized.includes(name))return;e.preventDefault();e.stopPropagation();focusApp(name);const f=getFrame(name);setInteraction({kind,app:name,pointerX:e.clientX,pointerY:e.clientY,frame:f});e.currentTarget.setPointerCapture(e.pointerId)};
  const moveInteraction=(e:React.PointerEvent<HTMLElement>)=>{if(!interaction)return;const dx=e.clientX-interaction.pointerX,dy=e.clientY-interaction.pointerY;setFrames(old=>({...old,[interaction.app]:interaction.kind==='drag'?{...interaction.frame,left:Math.max(0,Math.min(window.innerWidth-180,interaction.frame.left+dx)),top:Math.max(0,Math.min(window.innerHeight-100,interaction.frame.top+dy))}:{...interaction.frame,width:Math.max(420,Math.min(window.innerWidth-interaction.frame.left,interaction.frame.width+dx)),height:Math.max(260,Math.min(window.innerHeight-interaction.frame.top-48,interaction.frame.height+dy))}}))};
  const filtered=(['Computer','Documents','Internet Explorer','Notepad','Paint','Calculator','Control Panel'] as AppName[]).filter(x=>x.toLowerCase().includes(query.toLowerCase()));

  return <main className="desktop" onContextMenu={e=>{e.preventDefault();setContext({x:Math.min(e.clientX,window.innerWidth-210),y:Math.min(e.clientY,window.innerHeight-230)});setStartOpen(false)}} onPointerMove={moveInteraction} onPointerUp={()=>setInteraction(null)} onPointerCancel={()=>setInteraction(null)}>
    <div className="wallpaper-glow"/>
    <div className="desktop-icons" onClick={()=>setSelected(null)}>
      {desktopItems.map(({name})=><button key={name} className={'desktop-icon '+(selected===name?'selected':'')} onClick={e=>{e.stopPropagation();setSelected(name)}} onDoubleClick={()=>openApp(name)}>
        <span className="desktop-icon-art"><AppIcon kind={iconFor(name)}/></span><span>{name}</span>
      </button>)}
    </div>

    {openApps.filter(name=>!minimized.includes(name)).map(name=>{
      const frame=getFrame(name),isMax=maximized.includes(name);
      return <section key={name} className={'window '+(active===name?'focused':'')} style={{zIndex:zOrder[name]||10,left:isMax?0:frame.left,top:isMax?0:frame.top,width:isMax?'100%':frame.width,height:isMax?'calc(100% - 48px)':frame.height,transform:'none',borderRadius:isMax?'0':'7px 7px 3px 3px'}} onMouseDown={()=>focusApp(name)}>
        <header className="window-title" onPointerDown={e=>beginInteraction(e,name,'drag')} onDoubleClick={()=>setMaximized(old=>old.includes(name)?old.filter(x=>x!==name):[...old,name])}>
          <span className="window-app-icon"><AppIcon kind={iconFor(name)}/></span><span className="window-caption">{name==='Computer'?'Windows Explorer':name}</span>
          <div className="window-controls" onPointerDown={e=>e.stopPropagation()}>
            <button aria-label="Minimize" onClick={()=>{setMinimized(old=>[...old,name]);setActive(null)}}><Minus size={13}/></button>
            <button aria-label={isMax?'Restore':'Maximize'} onClick={()=>setMaximized(old=>old.includes(name)?old.filter(x=>x!==name):[...old,name])}>{isMax?<span className="restore-glyph">❐</span>:<Square size={11}/>}</button>
            <button className="close" aria-label="Close" onClick={()=>closeApp(name)}><X size={14}/></button>
          </div>
        </header>
        {name==='Computer'||name==='Documents'||name==='Recycle Bin'?<ExplorerContents name={name} openApp={openApp}/>:<div className="window-toolbar"><button>File</button><button>Edit</button><button>View</button><button>Help</button></div>}
        {name==='Internet Explorer'&&<InternetExplorerApp/>}
        {name==='Notepad'&&<NotepadApp/>}
        {name==='Paint'&&<PaintApp/>}
        {name==='Calculator'&&<CalculatorApp/>}
        {name==='Control Panel'&&<ControlPanelApp/>}
        <footer className="window-status">{name==='Computer'||name==='Documents'||name==='Recycle Bin'?'Items shown in this location':'Ready'}</footer>
        {!isMax&&<div className="window-resize" onPointerDown={e=>beginInteraction(e,name,'resize')} aria-label="Resize window"/>}
      </section>;
    })}

    {startOpen&&<div className="start-menu">
      <div className="start-left"><div className="start-user"><span className="user-tile"><User size={30}/></span><b>Administrator</b></div>
        <div className="start-programs">
          {[{label:'Internet Explorer'},{label:'Windows Explorer'},{label:'Notepad'},{label:'Paint'},{label:'Calculator'},{label:'Getting Started'}].map(({label})=><button key={label} onClick={()=>openApp((label==='Windows Explorer'?'Computer':label) as AppName)}><span className="program-icon"><AppIcon kind={iconFor(label==='Windows Explorer'?'Computer':label)}/></span><span>{label}</span></button>)}
          <button className="all-programs">All Programs <ChevronRight size={15}/></button>
        </div>
        <div className="start-search"><Search size={15}/><input placeholder="Search programs and files" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        {query&&<div className="search-results">{filtered.map(name=><button key={name} onClick={()=>openApp(name)}>{name}</button>)}</div>}
      </div>
      <div className="start-right"><button onClick={()=>openApp('Documents')}>Documents</button><button>Pictures</button><button>Music</button><button onClick={()=>openApp('Computer')}>Computer</button><hr/><button onClick={()=>openApp('Control Panel')}><Settings size={15}/> Control Panel</button><button>Devices and Printers</button><button>Default Programs</button><button>Help and Support</button><div className="shutdown-row"><button onClick={()=>{setStartOpen(false);setOpenApps([]);setMinimized([]);setActive(null)}}>Shut down</button><button className="shutdown-arrow"><ChevronRight size={13}/></button></div></div>
    </div>}

    {context&&<div className="context-menu" style={{left:context.x,top:context.y}} onClick={e=>e.stopPropagation()}>{['View','Sort by','Refresh','Paste','New','Screen resolution','Gadgets','Personalize'].map((item,i)=><button key={item} onClick={()=>setContext(null)}>{item}{[0,1,4].includes(i)&&<ChevronRight size={13}/>}</button>)}</div>}

    <footer className="taskbar">
      <button className={'start-orb '+(startOpen?'pressed':'')} aria-label="Start" onClick={()=>{setStartOpen(!startOpen);setContext(null)}}><WinLogo/></button>
      <div className="pinned-apps">{pinned.map(item=>{const appName=(item.name==='Windows Explorer'?'Computer':item.name) as AppName;return <button key={item.name} title={item.name} className={'task-app '+(active===appName&&!minimized.includes(appName)?'active':'')+(openApps.includes(appName)?' running':'')} onClick={()=>toggleTaskApp(appName)}><AppIcon kind={item.color}/></button>})}
      {openApps.filter(name=>!pinned.some(p=>(p.name==='Windows Explorer'?'Computer':p.name)===name)).map(name=><button key={name} title={name} className={'task-app task-extra '+(active===name&&!minimized.includes(name)?'active':'')} onClick={()=>toggleTaskApp(name)}><AppIcon kind={iconFor(name)}/></button>)}</div>
      <div className="taskbar-spacer"/>
      <div className="system-tray"><button className="tray-caret" onClick={()=>setShowHidden(!showHidden)}><ChevronUp size={13}/></button>{showHidden&&<div className="hidden-tray">Safely Remove Hardware<br/>Action Center</div>}<span className="tray-icon"><Wifi size={15}/></span><span className="tray-icon"><Volume2 size={15}/></span><span className="tray-icon"><BatteryFull size={15}/></span><button className="clock"><b>{time.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</b><span>{time.toLocaleDateString('en-US')}</span></button></div>
      <button className="show-desktop" title="Show desktop" onClick={()=>{setMinimized(openApps);setActive(null)}}/>
    </footer>
  </main>;
}
