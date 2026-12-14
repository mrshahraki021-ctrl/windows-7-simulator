import { useEffect, useState } from 'react';
import { Computer, Folder, Globe, Trash2, User, Search, ChevronUp, Volume2, Wifi, BatteryFull, Power, Settings, FileText, Image, Calculator, HelpCircle, Monitor, X, Minus, Square, ChevronRight } from 'lucide-react';

type AppName = 'Computer' | 'Recycle Bin' | 'Internet Explorer' | 'Documents' | 'Notepad' | 'Paint' | 'Calculator' | 'Control Panel';
type DesktopItem = { name: AppName; icon: typeof Computer; tint: string };
const desktopItems: DesktopItem[] = [
  { name: 'Computer', icon: Computer, tint: '#d9e8f4' },
  { name: 'Recycle Bin', icon: Trash2, tint: '#d8edf8' },
  { name: 'Internet Explorer', icon: Globe, tint: '#4aa7df' },
];
const pinned = [
  { name: 'Internet Explorer', icon: Globe, color: 'ie' },
  { name: 'Windows Explorer', icon: Folder, color: 'folder' },
  { name: 'Windows Media Player', icon: Monitor, color: 'media' },
];

function WinLogo({ small = false }: { small?: boolean }) {
  return <span className={small ? 'win-logo small' : 'win-logo'} aria-label="Windows logo">
    <i className="pane red" /><i className="pane green" /><i className="pane blue" /><i className="pane yellow" />
  </span>;
}
function AppIcon({ kind }: { kind: string }) {
  const src: Record<string, string> = { ie: '/assets/icons/internet-explorer.svg', folder: '/assets/icons/folder.svg', media: '/assets/icons/media-player.svg', computer: '/assets/icons/computer.svg', recycle: '/assets/icons/recycle-bin.svg', notepad: '/assets/icons/notepad.svg', paint: '/assets/icons/paint.svg', calculator: '/assets/icons/calculator.svg', control: '/assets/icons/control-panel.svg' };
  return <img className={'asset-icon '+kind} src={src[kind] || src.computer} alt="" draggable="false" />;
}

export default function App() {
  const [time, setTime] = useState(new Date());
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [context, setContext] = useState<{x:number;y:number}|null>(null);
  const [openApps, setOpenApps] = useState<AppName[]>([]);
  const [active, setActive] = useState<AppName | null>(null);
  const [query, setQuery] = useState('');
  const [showHidden, setShowHidden] = useState(false);

  useEffect(() => { const id = window.setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => {
    const close = () => setContext(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const openApp = (name: AppName) => {
    setOpenApps(old => old.includes(name) ? old : [...old, name]);
    setActive(name); setStartOpen(false); setContext(null);
  };
  const filtered = (['Computer','Documents','Internet Explorer','Notepad','Paint','Calculator','Control Panel'] as AppName[])
    .filter(x => x.toLowerCase().includes(query.toLowerCase()));

  return <main className="desktop" onContextMenu={e => { e.preventDefault(); setContext({x:Math.min(e.clientX, window.innerWidth-210),y:Math.min(e.clientY,window.innerHeight-230)}); setStartOpen(false); }}>
    <div className="wallpaper-glow" />
    <div className="desktop-icons" onClick={() => setSelected(null)}>
      {desktopItems.map(({name,icon:Icon,tint}) => <button key={name} className={'desktop-icon '+(selected===name?'selected':'')} onClick={e=>{e.stopPropagation();setSelected(name);}} onDoubleClick={()=>openApp(name)}>
        <span className="desktop-icon-art">{name==='Recycle Bin'?<AppIcon kind="recycle"/>:name==='Computer'?<AppIcon kind="computer"/>:<AppIcon kind="ie"/>}</span>
        <span>{name}</span>
      </button>)}
    </div>

    {openApps.map(name => <section key={name} className={'window '+(active===name?'focused':'')} style={{zIndex:active===name?20:10}} onMouseDown={()=>setActive(name)}>
      <header className="window-title"><span className="window-app-icon"><AppIcon kind={name==='Computer'?'computer':name==='Internet Explorer'?'ie':'folder'}/></span><span>{name}</span><div className="window-controls"><button aria-label="Minimize" onClick={()=>setOpenApps(old=>old.filter(x=>x!==name))}><Minus size={13}/></button><button aria-label="Maximize"><Square size={11}/></button><button className="close" aria-label="Close" onClick={()=>{setOpenApps(old=>old.filter(x=>x!==name));setActive(null);}}><X size={14}/></button></div></header>
      <nav className="window-toolbar"><span>Organize</span><span>Views</span><span>Open</span></nav>
      <div className="window-body"><aside><b>Favorites</b><p>Desktop</p><p>Downloads</p><p>Recent Places</p><b>Libraries</b><p>Documents</p><p>Music</p><p>Pictures</p><p>Videos</p><b>Computer</b><p>Local Disk (C:)</p></aside><article><div className="address-bar">Computer <ChevronRight size={13}/> {name}</div><div className="empty-content">{name==='Recycle Bin'?'This folder is empty.':name==='Internet Explorer'?'Connect to the Internet to get started.':name==='Notepad'?'':name}</div></article></div>
      <footer className="window-status">Items: 0</footer>
    </section>)}

    {startOpen && <div className="start-menu">
      <div className="start-left">
        <div className="start-user"><span className="user-tile"><User size={30}/></span><b>Administrator</b></div>
        <div className="start-programs">
          {([
            { label: 'Internet Explorer', Icon: Globe }, { label: 'Windows Explorer', Icon: Folder },
            { label: 'Notepad', Icon: FileText }, { label: 'Paint', Icon: Image },
            { label: 'Calculator', Icon: Calculator }, { label: 'Getting Started', Icon: HelpCircle },
          ] as { label: string; Icon: typeof Globe }[]).map(({label, Icon}) => <button key={label} onClick={()=>openApp((label==='Windows Explorer'?'Computer':label) as AppName)}><span className="program-icon"><AppIcon kind={label==='Internet Explorer'?'ie':label==='Windows Explorer'?'folder':label==='Notepad'?'notepad':label==='Paint'?'paint':label==='Calculator'?'calculator':'control'}/></span><span>{label}</span></button>)}
          <button className="all-programs">All Programs <ChevronRight size={15}/></button>
        </div>
        <div className="start-search"><Search size={15}/><input placeholder="Search programs and files" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        {query && <div className="search-results">{filtered.map(name=><button key={name} onClick={()=>openApp(name)}>{name}</button>)}</div>}
      </div>
      <div className="start-right">
        <button onClick={()=>openApp('Documents')}>Documents</button><button>Pictures</button><button>Music</button><button onClick={()=>openApp('Computer')}>Computer</button><hr/><button onClick={()=>openApp('Control Panel')}><Settings size={15}/> Control Panel</button><button>Devices and Printers</button><button>Default Programs</button><button>Help and Support</button>
        <div className="shutdown-row"><button onClick={()=>{setStartOpen(false);setOpenApps([]);}}>Shut down</button><button className="shutdown-arrow"><ChevronRight size={13}/></button></div>
      </div>
    </div>}

    {context && <div className="context-menu" style={{left:context.x,top:context.y}} onClick={e=>e.stopPropagation()}>
      {['View','Sort by','Refresh','Paste','New','Screen resolution','Gadgets','Personalize'].map((item,i)=><button key={item} onClick={()=>setContext(null)}>{item}{[0,1,4].includes(i)&&<ChevronRight size={13}/>}</button>)}
    </div>}

    <footer className="taskbar">
      <button className={'start-orb '+(startOpen?'pressed':'')} aria-label="Start" onClick={()=>{setStartOpen(!startOpen);setContext(null);}}><WinLogo/></button>
      <div className="pinned-apps">{pinned.map(item=><button key={item.name} title={item.name} className={'task-app '+(active===item.name?'active':'')} onClick={()=>openApp(item.name==='Windows Explorer'?'Computer':item.name==='Internet Explorer'?'Internet Explorer':'Computer')}><AppIcon kind={item.color}/></button>)}</div>
      <div className="taskbar-spacer"/>
      <div className="system-tray"><button className="tray-caret" onClick={()=>setShowHidden(!showHidden)}><ChevronUp size={13}/></button>{showHidden&&<div className="hidden-tray">Safely Remove Hardware<br/>Action Center</div>}<span className="tray-icon"><Wifi size={15}/></span><span className="tray-icon"><Volume2 size={15}/></span><span className="tray-icon"><BatteryFull size={15}/></span><button className="clock" onClick={()=>{}}><b>{time.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</b><span>{time.toLocaleDateString('en-US')}</span></button></div>
      <button className="show-desktop" title="Show desktop" onClick={()=>{setOpenApps([]);setActive(null);}}/>
    </footer>
  </main>;
}