import {useEffect,useState} from 'react'
import {motion,AnimatePresence} from 'framer-motion'
import {LayoutDashboard,Wallet,Target,TrendingUp,History,Flag,Settings,Trash2,Home as HomeIcon,Landmark,Undo2,Download} from 'lucide-react'
import {AreaChart,Area,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {useCollection,Bank,Sess,Goal} from './lib/store'
import logo from './assets/logo.png'
import {simulate,validate,compound} from './lib/masaniello'

const brl=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const inp='w-full rounded-xl bg-bg border border-white/10 px-3 py-2.5 outline-none focus:border-neon transition-colors'
const btn='rounded-xl bg-neon text-bg font-bold px-4 py-2.5 active:scale-95 transition-transform disabled:opacity-40'
const Card=({children,className=''}:{children:any;className?:string})=><div className={`rounded-2xl border border-white/5 bg-card p-4 ${className}`}>{children}</div>
const Field=({label,...p}:any)=><label className="block text-sm text-slate-400">{label}<input {...p} className={inp+' mt-1 text-slate-100'}/></label>
function StatC({label,value,tone=''}:{label:string;value:string;tone?:string}){return <Card><p className="text-sm text-slate-400">{label}</p><motion.p key={value} initial={{opacity:.3,y:4}} animate={{opacity:1,y:0}} className={`text-2xl font-extrabold mt-1 ${tone}`}>{value}</motion.p></Card>}
const Logo=()=><div className="flex items-center gap-2"><img src={logo} alt="CLTRADER" className="w-11 h-11 rounded-full"/><div><p className="font-extrabold tracking-wide leading-none">CLTRADER</p><p className="text-[11px] text-slate-500">Gestão inteligente de bancas</p></div></div>

const nav=[['home','Início',HomeIcon],['dash','Painel',LayoutDashboard],['banks','Bancas',Wallet],['mana','Gerenciamento',Target],['comp','Juros',TrendingUp],['hist','Histórico',History],['goals','Salário',Landmark],['cfg','Ajustes',Settings]] as const
const tiles=[['dash','Painel',LayoutDashboard,'Resumo e gráfico'],['banks','Bancas',Wallet,'Saldos das suas bancas'],['mana','Gerenciamento',Target,'Entradas e WIN/LOSS'],['comp','Juros',TrendingUp,'Juros compostos'],['hist','Histórico',History,'Todas as entradas'],['goals','Salário',Landmark,'Metas de ganho']] as const
const mobileIds=['home','dash','mana','comp','banks']

const LOCAL={id:'local',email:'Local'}
export default function App(){return <Main user={LOCAL}/>}

function Main({user}:{user:{id:string;email:string}}){
  const [tab,setTab]=useState<string>('home'),[flash,setFlash]=useState<{k:number;t:'W'|'L'}|null>(null)
  const banks=useCollection<Bank>('banks',user.id),sess=useCollection<Sess>('sessions',user.id),goals=useCollection<Goal>('goals',user.id)
  const view:Record<string,any>={home:<HomeView go={setTab} banks={banks.items}/>,dash:<Dash banks={banks.items} sess={sess.items}/>,banks:<Banks c={banks}/>,mana:<Mana c={sess} banks={banks} flash={(t:'W'|'L')=>setFlash({k:Date.now(),t})}/>,comp:<Comp banks={banks.items}/>,hist:<Hist sess={sess.items}/>,goals:<Goals c={goals} banks={banks.items}/>,cfg:<Cfg data={{banks:banks.items,sessions:sess.items,goals:goals.items}}/>}
  return <div className="min-h-screen md:flex">
    <aside className="hidden md:flex w-60 shrink-0 flex-col gap-1 p-4 border-r border-white/5 sticky top-0 h-screen"><div className="mb-6"><Logo/></div>
      {nav.map(([id,l,I])=><button key={id} onClick={()=>setTab(id)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${tab===id?'bg-neon/10 text-neon':'text-slate-400 hover:bg-white/5'}`}><I size={18}/>{l}</button>)}</aside>
    <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-5xl w-full mx-auto"><div className="md:hidden mb-4 flex items-center justify-between"><Logo/><button aria-label="Ajustes" onClick={()=>setTab('cfg')} className="p-2 rounded-xl text-slate-400 active:scale-90 transition-transform"><Settings size={22}/></button></div>
      <AnimatePresence mode="wait"><motion.div key={tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}>{view[tab]}</motion.div></AnimatePresence></main>
    <nav className="md:hidden fixed bottom-0 inset-x-0 flex bg-card/95 backdrop-blur border-t border-white/5 pb-[env(safe-area-inset-bottom)]">
      {nav.filter(n=>mobileIds.includes(n[0])).map(([id,l,I])=><button key={id} onClick={()=>setTab(id)} className={`flex-1 min-w-0 px-0.5 py-2.5 flex flex-col items-center gap-0.5 text-[10px] ${tab===id?'text-neon':'text-slate-500'}`}><motion.span animate={{scale:tab===id?1.2:1}}><I size={20}/></motion.span><span className="truncate max-w-full">{l}</span></button>)}</nav>
    <AnimatePresence>{flash&&<motion.div key={flash.k} initial={{opacity:.35}} animate={{opacity:0}} exit={{opacity:0}} transition={{duration:.6}} onAnimationComplete={()=>setFlash(null)} className={`fixed inset-0 pointer-events-none z-50 ${flash.t==='W'?'bg-neon':'bg-loss'}`}/>}</AnimatePresence></div>}

const H=({children}:any)=><h1 className="text-xl font-extrabold mb-4">{children}</h1>
const Empty=({t}:{t:string})=><p className="text-slate-500 text-sm py-6 text-center">{t}</p>
const Curve=({data,k}:{data:any[];k:string})=><div className="h-56"><ResponsiveContainer><AreaChart data={data}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2ee58a" stopOpacity={.4}/><stop offset="100%" stopColor="#2ee58a" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="x" stroke="#64748b" fontSize={11}/><YAxis stroke="#64748b" fontSize={11} width={56} domain={['auto','auto']}/><Tooltip contentStyle={{background:'#141b25',border:'1px solid #ffffff14',borderRadius:12}} formatter={(v:any)=>brl(Number(v))}/><Area dataKey={k} stroke="#2ee58a" strokeWidth={2} fill="url(#g)"/></AreaChart></ResponsiveContainer></div>

function Dash({banks,sess}:{banks:Bank[];sess:Sess[]}){
  const all=sess.flatMap(s=>s.results),wins=all.filter(r=>r==='W').length,last=sess[sess.length-1]
  const sim=last?simulate(last.N,last.K,last.quota,last.capital,last.results):null
  const data=sim?[{x:0,c:last.capital},...sim.rows.map(r=>({x:r.i,c:+r.cap.toFixed(2)}))]:[]
  return <><H>Painel</H><div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
    <StatC label="Banca total" value={brl(banks.reduce((a,b)=>a+b.balance,0))} tone="text-neon"/><StatC label="Bancas" value={String(banks.length)}/>
    <StatC label="Ciclos ativos" value={String(sess.filter(s=>simulate(s.N,s.K,s.quota,s.capital,s.results).status==='active').length)}/>
    <StatC label="Acerto geral" value={all.length?`${Math.round(wins/all.length*100)}%`:'—'}/></div>
    <Card><p className="font-semibold mb-2">{last?`Capital no ciclo: ${last.name}`:'Evolução do ciclo'}</p>{data.length>1?<Curve data={data} k="c"/>:<Empty t="Crie um ciclo em Gerenciamento e registre WIN ou LOSS para ver o gráfico."/>}</Card></>}

function Banks({c}:{c:ReturnType<typeof useCollection<Bank>>}){
  const [name,setN]=useState(''),[bal,setB]=useState('')
  const add=()=>{if(!name.trim()||!(Number(bal)>=0)||bal==='')return;c.add({name:name.trim(),balance:Number(bal)});setN('');setB('')}
  return <><H>Bancas</H><Card className="grid md:grid-cols-3 gap-3 mb-4 items-end"><Field label="Nome" value={name} onChange={(e:any)=>setN(e.target.value)}/><Field label="Saldo (R$)" type="number" min="0" value={bal} onChange={(e:any)=>setB(e.target.value)}/><button className={btn} onClick={add}>Adicionar banca</button></Card>
    <div className="space-y-2">{c.items.length===0&&<Empty t="Nenhuma banca ainda. Adicione a primeira acima."/>}
      {c.items.map(b=><Card key={b.id} className="flex items-center gap-3"><p className="flex-1 font-semibold">{b.name}</p><input aria-label={`Saldo de ${b.name}`} type="number" defaultValue={b.balance} onBlur={e=>{const v=Number(e.target.value);if(v>=0&&v!==b.balance)c.update(b.id,{balance:v})}} className={inp+' !w-32'}/><button aria-label="Excluir" onClick={()=>confirm(`Excluir ${b.name}?`)&&c.remove(b.id)} className="text-slate-500 hover:text-loss"><Trash2 size={18}/></button></Card>)}</div></>}

function Mana({c,banks,flash}:{c:ReturnType<typeof useCollection<Sess>>;banks:ReturnType<typeof useCollection<Bank>>;flash:(t:'W'|'L')=>void}){
  const [f,setF]=useState({name:'',capital:'',N:'10',K:'6',quota:'1.9',bankId:''}),[err,setErr]=useState(''),[sel,setSel]=useState('')
  const create=async()=>{const e=validate(+f.capital,+f.N,+f.K,+f.quota);setErr(e);if(e)return
    const s=await c.add({name:f.name.trim()||`Ciclo ${c.items.length+1}`,capital:+f.capital,N:+f.N,K:+f.K,quota:+f.quota,results:[],bankId:f.bankId||undefined,createdAt:new Date().toISOString()});setSel(s.id)}
  const cur=c.items.find(s=>s.id===sel)||c.items[c.items.length-1]
  const sim=cur?simulate(cur.N,cur.K,cur.quota,cur.capital,cur.results):null
  const reg=(r:'W'|'L')=>{if(!cur||sim?.status!=='active')return;flash(r);c.update(cur.id,{results:[...cur.results,r]})}
  const bank=cur?.bankId?banks.items.find(b=>b.id===cur.bankId):undefined
  return <><H>Gerenciamento</H>
    <Card className="mb-4"><div className="grid grid-cols-2 md:grid-cols-3 gap-3"><Field label="Nome" value={f.name} onChange={(e:any)=>setF({...f,name:e.target.value})}/><Field label="Capital (R$)" type="number" value={f.capital} onChange={(e:any)=>setF({...f,capital:e.target.value})}/>
      <label className="block text-sm text-slate-400">Banca vinculada<select className={inp+' mt-1 text-slate-100'} value={f.bankId} onChange={e=>{const b=banks.items.find(x=>x.id===e.target.value);setF({...f,bankId:e.target.value,capital:b?String(b.balance):f.capital})}}><option value="">Nenhuma</option>{banks.items.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <Field label="Eventos (N)" type="number" value={f.N} onChange={(e:any)=>setF({...f,N:e.target.value})}/><Field label="Vitórias esperadas (K)" type="number" value={f.K} onChange={(e:any)=>setF({...f,K:e.target.value})}/><Field label="Cotação" type="number" step="0.01" value={f.quota} onChange={(e:any)=>setF({...f,quota:e.target.value})}/></div>
      {err&&<p className="text-loss text-sm mt-2">{err}</p>}<button className={btn+' mt-3'} onClick={create}>Criar ciclo</button></Card>
    {c.items.length>1&&<select className={inp+' mb-4'} value={cur?.id} onChange={e=>setSel(e.target.value)}>{c.items.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>}
    {cur&&sim?<Card><div className="flex items-center justify-between mb-3"><p className="font-bold">{cur.name} <span className="text-slate-500 font-normal text-sm">N={cur.N} · K={cur.K} · @{cur.quota}</span></p><button aria-label="Excluir ciclo" onClick={()=>confirm('Excluir ciclo?')&&c.remove(cur.id)} className="text-slate-500 hover:text-loss"><Trash2 size={18}/></button></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"><StatC label="Capital atual" value={brl(sim.cap)}/><StatC label="Alvo se atingir K" value={brl(sim.target)} tone="text-neon"/><StatC label="Restam" value={`${sim.n} eventos, ${sim.k} WIN`}/><StatC label={sim.status==='active'?'Próxima entrada':sim.status==='success'?'Meta atingida':'Ciclo encerrado'} value={sim.status==='active'?brl(sim.next):sim.status==='success'?'✔':'✖'} tone={sim.status==='failed'?'text-loss':'text-neon'}/></div>
      <div className="flex gap-2 mb-4"><button disabled={sim.status!=='active'} onClick={()=>reg('W')} className={btn+' flex-1'}>WIN</button><button disabled={sim.status!=='active'} onClick={()=>reg('L')} className="flex-1 rounded-xl bg-loss text-white font-bold py-2.5 active:scale-95 transition-transform disabled:opacity-40">LOSS</button><button aria-label="Desfazer" disabled={!cur.results.length} onClick={()=>c.update(cur.id,{results:cur.results.slice(0,-1),applied:false})} className="rounded-xl border border-white/10 px-3 disabled:opacity-40"><Undo2 size={18}/></button></div>
      {sim.status!=='active'&&bank&&!cur.applied&&<button className={btn+' mb-4'} onClick={()=>{banks.update(bank.id,{balance:+(bank.balance+sim.cap-cur.capital).toFixed(2)});c.update(cur.id,{applied:true})}}>Aplicar resultado na banca {bank.name}</button>}
      {cur.applied&&<p className="text-sm text-neon mb-4">Resultado aplicado na banca.</p>}
      {sim.rows.length>0&&<><Curve data={[{x:0,c:cur.capital},...sim.rows.map(r=>({x:r.i,c:+r.cap.toFixed(2)}))]} k="c"/>
      <div className="overflow-x-auto mt-3"><table className="w-full text-sm"><thead className="text-slate-500 text-left"><tr><th className="py-1">#</th><th>Faltam</th><th>Entrada</th><th>Resultado</th><th className="text-right">Capital</th></tr></thead><tbody>{sim.rows.map(r=><tr key={r.i} className="border-t border-white/5"><td className="py-1.5">{r.i}</td><td>{r.n}/{r.k}</td><td>{brl(r.stake)}</td><td className={r.result==='W'?'text-neon font-bold':'text-loss font-bold'}>{r.result==='W'?'WIN':'LOSS'}</td><td className="text-right">{brl(r.cap)}</td></tr>)}</tbody></table></div></>}</Card>:<Empty t="Crie um ciclo para começar."/>}</>}

function Comp({banks}:{banks:Bank[]}){
  const [bid,setBid]=useState(''),[v,setV]=useState('1000'),[r,setR]=useState('1'),[d,setD]=useState('30')
  const p=bid?banks.find(b=>b.id===bid)?.balance??0:+v,ok=p>0&&+r>=0&&Number.isInteger(+d)&&+d>=0&&+d<=3650,o=compound(p,+r,+d)
  return <><H>Juros compostos</H><Card className="grid md:grid-cols-4 gap-3 mb-4">
    <label className="block text-sm text-slate-400">Banca<select className={inp+' mt-1 text-slate-100'} value={bid} onChange={e=>setBid(e.target.value)}><option value="">Digitar valor</option>{banks.map(b=><option key={b.id} value={b.id}>{b.name} ({brl(b.balance)})</option>)}</select></label>
    <Field label="Valor inicial (R$)" type="number" disabled={!!bid} value={bid?String(p):v} onChange={(e:any)=>setV(e.target.value)}/><Field label="Taxa diária (%)" type="number" step="0.01" value={r} onChange={(e:any)=>setR(e.target.value)}/><Field label="Dias" type="number" value={d} onChange={(e:any)=>setD(e.target.value)}/></Card>
    {ok?<><div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4"><StatC label="Banca final" value={brl(o.final)} tone="text-neon"/><StatC label="Lucro total" value={brl(o.profit)}/><StatC label="Lucro diário médio" value={brl(o.avg)}/></div>
      <Card><Curve data={Array.from({length:Math.min(+d,365)+1},(_,i)=>{const day=Math.round(i*+d/Math.min(+d,365));return{x:day,c:+compound(p,+r,day).final.toFixed(2)}})} k="c"/></Card></>:<Empty t="Informe valor maior que zero, taxa ≥ 0 e dias entre 0 e 3650."/>}</>}

function Hist({sess}:{sess:Sess[]}){
  const rows=[...sess].reverse().flatMap(s=>simulate(s.N,s.K,s.quota,s.capital,s.results).rows.map(r=>({...r,s:s.name,id:s.id+r.i})).reverse())
  return <><H>Histórico</H><Card>{rows.length===0?<Empty t="Nenhuma entrada registrada."/>:rows.map(r=><div key={r.id} className="flex flex-wrap items-center justify-between gap-x-3 border-b border-white/5 last:border-0 py-2 text-sm"><span>{r.s} · #{r.i}</span><span>{brl(r.stake)}</span><span className={r.result==='W'?'text-neon font-bold':'text-loss font-bold'}>{r.result==='W'?'WIN':'LOSS'}</span><span className="text-slate-400">{brl(r.cap)}</span></div>)}</Card></>}

function Goals({c,banks}:{c:ReturnType<typeof useCollection<Goal>>;banks:Bank[]}){
  const [n,setN]=useState(''),[t,setT]=useState(''),[b,setB]=useState('')
  return <><H>Salário</H><Card className="grid md:grid-cols-4 gap-3 mb-4 items-end"><Field label="Descrição" value={n} onChange={(e:any)=>setN(e.target.value)}/><Field label="Valor alvo (R$)" type="number" value={t} onChange={(e:any)=>setT(e.target.value)}/>
    <label className="block text-sm text-slate-400">Banca<select className={inp+' mt-1 text-slate-100'} value={b} onChange={e=>setB(e.target.value)}><option value="">Selecione</option>{banks.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
    <button className={btn} onClick={()=>{if(n.trim()&&+t>0&&b){c.add({name:n.trim(),target:+t,bankId:b});setN('');setT('')}}}>Criar salário</button></Card>
    <div className="space-y-2">{c.items.length===0&&<Empty t="Nenhum salário definido. Crie um valor alvo para uma banca."/>}
      {c.items.map(g=>{const bal=banks.find(x=>x.id===g.bankId)?.balance??0,pc=Math.min(100,bal/g.target*100);return <Card key={g.id}><div className="flex justify-between mb-2"><p className="font-semibold">{g.name}</p><button aria-label="Excluir" onClick={()=>c.remove(g.id)} className="text-slate-500 hover:text-loss"><Trash2 size={16}/></button></div>
        <div className="h-2 rounded-full bg-bg overflow-hidden"><motion.div initial={{width:0}} animate={{width:`${pc}%`}} className="h-full bg-neon"/></div><p className="text-sm text-slate-400 mt-1">{brl(bal)} de {brl(g.target)} · {pc.toFixed(1)}%</p></Card>})}</div></>}

function Cfg({data}:{data:any}){
  const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='cltrader-dados.json';a.click()}
  return <><H>Configurações</H><Card className="space-y-3"><p className="text-sm text-slate-400">Armazenamento: <span className="text-slate-100">Local (neste aparelho)</span></p><p className="text-xs text-slate-500">Os dados ficam salvos neste navegador. Limpar os dados do navegador apaga tudo; use o backup abaixo para guardar uma cópia.</p>
    <button className={btn+' flex items-center gap-2'} onClick={dl}><Download size={16}/>Exportar backup</button><p className="text-xs text-slate-500">CLTRADER v1.0 — Gestão inteligente de bancas.</p></Card></>}

function HomeView({go,banks}:{go:(t:string)=>void;banks:Bank[]}){
  return <><div className="mb-6"><p className="text-slate-400 text-sm">Banca total</p><motion.p key={banks.length} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="text-3xl font-extrabold text-neon">{brl(banks.reduce((a,b)=>a+b.balance,0))}</motion.p></div>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{tiles.map(([id,l,I,d],i)=>
      <motion.button key={id} onClick={()=>go(id)} initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} transition={{delay:i*.06,type:'spring',stiffness:260,damping:18}} whileHover={{y:-4,scale:1.03}} whileTap={{scale:.92}} className="rounded-3xl border border-white/5 bg-card p-5 flex flex-col items-center gap-3 hover:border-neon/40 transition-colors">
        <motion.span animate={{y:[0,-5,0],rotate:[0,3,-3,0]}} transition={{repeat:Infinity,duration:3.2+i*.35,ease:'easeInOut'}} className="grid place-items-center w-16 h-16 rounded-2xl bg-neon/10 text-neon shadow-[0_0_24px_-8px_#2ee58a]"><I size={30}/></motion.span>
        <span className="font-bold">{l}</span><span className="text-xs text-slate-500 text-center">{d}</span></motion.button>)}</div></>}
