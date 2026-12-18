import { useMemo, useRef, useState } from 'react'
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, BriefcaseBusiness,
  CalendarDays, ChartNoAxesCombined, ChevronDown, ChevronRight, CircleHelp,
  CreditCard, Download, Ellipsis, FileDown, FileUp, Home, Landmark, Menu,
  Plus, Search, Settings, ShieldCheck, SlidersHorizontal, Sparkles, Target,
  TrendingUp, Wallet, X, Banknote, Users, Vault, Check, ArrowRight
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'

type Account = { id: string; name: string; type: string; balance: number; icon: string; color: string }
type Tx = { id: string; title: string; category: string; accountId: string; type: 'income'|'expense'|'transfer'; amount: number; date: string; note?: string }
const seedAccounts: Account[] = [
  { id:'personal', name:'Личный счёт', type:'Основной банк', balance:425000, icon:'landmark', color:'gold' },
  { id:'family', name:'Семейный счёт', type:'Общий бюджет', balance:310000, icon:'users', color:'sage' },
  { id:'cash', name:'Наличные', type:'На руках', balance:24500, icon:'banknote', color:'sand' },
  { id:'stash', name:'Заначка', type:'Резервный фонд', balance:525000, icon:'vault', color:'olive' },
]
const seedTx: Tx[] = [
  {id:'t1',title:'Заработная плата',category:'Доход',accountId:'personal',type:'income',amount:85000,date:'Сегодня, 09:42'},
  {id:'t2',title:'Продукты',category:'Повседневные расходы',accountId:'personal',type:'expense',amount:2500,date:'Сегодня, 11:18'},
  {id:'t3',title:'Пополнение резерва',category:'Накопления',accountId:'stash',type:'transfer',amount:15000,date:'Вчера, 18:30'},
  {id:'t4',title:'Семейные покупки',category:'Покупки',accountId:'family',type:'expense',amount:4300,date:'Вчера, 16:05'},
]
const chartData = [
  {month:'Июл',value:920000},{month:'Авг',value:965000},{month:'Сен',value:940000},
  {month:'Окт',value:1010000},{month:'Ноя',value:1105000},{month:'Дек',value:1284500},
]
const money = (n:number) => new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(n)
const read = <T,>(key:string, fallback:T):T => {
  try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback }
}
function AccountIcon({kind,size=20}:{kind:string,size?:number}) {
  const props={size,strokeWidth:1.6}
  if(kind==='users') return <Users {...props}/>
  if(kind==='banknote') return <Banknote {...props}/>
  if(kind==='vault') return <Vault {...props}/>
  return <Landmark {...props}/>
}
function App() {
  const [accounts,setAccounts]=useState<Account[]>(()=>read('mybank.accounts',seedAccounts))
  const [tx,setTx]=useState<Tx[]>(()=>read('mybank.transactions',seedTx))
  const [page,setPage]=useState('overview')
  const [active,setActive]=useState('personal')
  const [modal,setModal]=useState<'transaction'|'transfer'|'account'|null>(null)
  const [filter,setFilter]=useState('all')
  const [query,setQuery]=useState('')
  const [toast,setToast]=useState('')
  const [form,setForm]=useState({title:'',amount:'',category:'Повседневные расходы',accountId:'personal',type:'expense' as 'income'|'expense',from:'personal',to:'stash',name:''})
  const fileRef=useRef<HTMLInputElement>(null)
  const total=accounts.reduce((s,a)=>s+a.balance,0)
  const current=accounts.find(a=>a.id===active) || accounts[0]
  const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2600)}
  const persistAccounts=(next:Account[])=>{setAccounts(next);localStorage.setItem('mybank.accounts',JSON.stringify(next))}
  const persistTx=(next:Tx[])=>{setTx(next);localStorage.setItem('mybank.transactions',JSON.stringify(next))}
  const nav=[{id:'overview',label:'Обзор',icon:Home},{id:'accounts',label:'Счета',icon:Wallet},{id:'activity',label:'Операции',icon:ArrowLeftRight},{id:'goals',label:'Цели',icon:Target},{id:'analytics',label:'Аналитика',icon:ChartNoAxesCombined}]
  const filtered=useMemo(()=>tx.filter(t=>(filter==='all'||t.type===filter)&&(`${t.title} ${t.category}`).toLowerCase().includes(query.toLowerCase())),[tx,filter,query])
  const openTx=()=>{setForm({...form,accountId:active,type:'expense',title:'',amount:''});setModal('transaction')}
  const saveTx=()=>{
    const amount=Number(form.amount)
    if(!form.title.trim()||!amount||amount<=0){notify('Проверьте описание и сумму');return}
    const acc=accounts.find(a=>a.id===form.accountId)
    if(!acc || (form.type==='expense'&&acc.balance<amount)){notify('Недостаточно средств на счёте');return}
    persistAccounts(accounts.map(a=>a.id===acc.id?{...a,balance:a.balance+(form.type==='income'?amount:-amount)}:a))
    persistTx([{id:crypto.randomUUID(),title:form.title,category:form.category,accountId:form.accountId,type:form.type,amount,date:new Date().toLocaleString('ru-RU',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})},...tx])
    setModal(null);notify('Операция добавлена')
  }
  const saveTransfer=()=>{
    const amount=Number(form.amount),from=accounts.find(a=>a.id===form.from),to=accounts.find(a=>a.id===form.to)
    if(!amount||amount<=0||!from||!to||from.id===to.id){notify('Проверьте счета и сумму');return}
    if(from.balance<amount){notify('Недостаточно средств');return}
    persistAccounts(accounts.map(a=>a.id===from.id?{...a,balance:a.balance-amount}:a.id===to.id?{...a,balance:a.balance+amount}:a))
    persistTx([{id:crypto.randomUUID(),title:`Перевод: ${from.name} → ${to.name}`,category:'Внутренний перевод',accountId:from.id,type:'transfer',amount,date:new Date().toLocaleString('ru-RU',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})},...tx])
    setModal(null);notify('Перевод выполнен')
  }
  const saveAccount=()=>{
    if(!form.name.trim()){notify('Введите название счёта');return}
    const next=[...accounts,{id:crypto.randomUUID(),name:form.name,type:'Дополнительный счёт',balance:0,icon:'landmark',color:'gold'}]
    persistAccounts(next);setForm({...form,name:''});setModal(null);notify('Счёт создан')
  }
  const exportBackup=()=>{
    const blob=new Blob([JSON.stringify({accounts,transactions:tx,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='mybank-backup.json';a.click();URL.revokeObjectURL(url);notify('Резервная копия скачана')
  }
  const importCsv=(file:File)=>{
    const reader=new FileReader()
    reader.onload=()=>{const text=String(reader.result||'');const lines=text.split(/\r?\n/).filter(Boolean);let count=0
      const next=[...tx]
      lines.slice(1).forEach((line,i)=>{const cells=line.split(/[;,]/).map(x=>x.replace(/^"|"$/g,'').trim());if(cells.length<3)return
        const [date,title,rawAmount,rawType]=cells;const amount=Math.abs(Number(rawAmount.replace(',','.').replace(/[^\d.-]/g,'')))
        if(!title||!amount)return
        const type=(rawType?.toLowerCase().includes('доход')||Number(rawAmount.replace(',','.'))>0)?'income':'expense'
        next.unshift({id:`import-${Date.now()}-${i}`,title,category:'Импорт',accountId:active,type,amount,date:date||'Импорт'})
        count++
      })
      if(count){persistTx(next);notify(`Импортировано операций: ${count}`)}else notify('Не удалось распознать строки CSV')
    };reader.readAsText(file,'UTF-8')
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Landmark size={21}/></div><div><div className="brand-name">MYBANK<span>®</span></div><div className="brand-sub">PRIVATE FINANCIAL</div></div></div>
      <div className="profile"><div className="avatar">M</div><div><strong>Мой профиль</strong><small>PERSONAL ACCOUNT</small></div><Ellipsis size={18}/></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{nav.map(item=><button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>setPage(item.id)}><item.icon size={18}/><span>{item.label}</span>{page===item.id&&<i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={17}/><div><b>Ваши финансы под контролем</b><small>Локальное хранение данных</small></div></div><button className="nav-item" onClick={()=>setPage('settings')}><Settings size={18}/>Настройки</button><button className="nav-item"><CircleHelp size={18}/>Помощь</button></div>
      <div className="sidebar-foot">MYBANK © 2026 <span>PRIVATE BY DESIGN</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">MYBANK <ChevronRight size={13}/> <span>{nav.find(n=>n.id===page)?.label||'Настройки'}</span></div><div className="top-actions"><div className="date"><CalendarDays size={15}/>{new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}</div><button className="icon-btn" aria-label="Уведомления"><Bell size={18}/><i/></button><div className="top-avatar">M</div></div></header>
      <div className="content">
        {page==='overview'&&<>
          <div className="page-heading"><div><div className="eyebrow">ФИНАНСОВАЯ СВОДКА <span> / OVERVIEW</span></div><h1>Добро пожаловать.</h1><p>Ваша финансовая картина — в одном месте.</p></div><button className="btn btn-primary" onClick={openTx}><Plus size={17}/>Добавить операцию</button></div>
          <section className="hero-card"><div className="hero-top"><div><div className="eyebrow light">ОБЩИЙ КАПИТАЛ <span> / TOTAL BALANCE</span></div><div className="total-value">{money(total)}</div><div className="hero-note"><span className="status-dot"/>Все ваши счета и наличные</div></div><div className="hero-emblem"><Landmark size={39} strokeWidth={1}/><span>MB</span></div></div><div className="hero-bottom"><div><small>ФИНАНСОВЫХ СЧЕТОВ</small><b>{accounts.length.toString().padStart(2,'0')}</b></div><div><small>ВАЛЮТА</small><b>RUB <span>₽</span></b></div><div><small>СТАТУС</small><b className="positive">● Активен</b></div><button className="hero-link" onClick={()=>setPage('accounts')}>Управление счетами <ArrowRight size={15}/></button></div></section>
          <div className="section-head"><div><div className="eyebrow">YOUR ACCOUNTS</div><h2>Мои счета</h2></div><button className="text-link" onClick={()=>setPage('accounts')}>Все счета <ArrowRight size={15}/></button></div>
          <div className="accounts-grid">{accounts.map((a,i)=><button className={`account-card ${i===0?'featured':''}`} key={a.id} onClick={()=>{setActive(a.id);setPage('accounts')}}><div className="account-card-top"><div className={`account-icon ${a.color}`}><AccountIcon kind={a.icon}/></div><Ellipsis size={18}/></div><div className="account-type">{a.type}</div><div className="account-name">{a.name}</div><div className="account-balance">{money(a.balance)}</div><div className="account-card-foot"><span>RUB · ₽</span><span className="card-arrow"><ArrowUpRight size={16}/></span></div></button>)}</div>
          <div className="lower-grid"><section className="panel chart-panel"><div className="panel-head"><div><div className="eyebrow">CAPITAL GROWTH</div><h2>Динамика капитала</h2></div><button className="select-lite">Последние 6 месяцев <ChevronDown size={14}/></button></div><div className="chart-legend"><span/> Общий капитал <b>Демо-динамика</b></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:12,right:8,left:-20,bottom:0}}><defs><linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#B99A69" stopOpacity={.22}/><stop offset="100%" stopColor="#B99A69" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#28302C" vertical={false}/><XAxis dataKey="month" tick={{fill:'#89918A',fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#89918A',fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000000).toFixed(1)}м`}/><Tooltip contentStyle={{background:'#1B211E',border:'1px solid #394039',borderRadius:10,color:'#F1EDE5'}} formatter={(v:number)=>money(v)}/><Area type="monotone" dataKey="value" stroke="#B99A69" strokeWidth={2.2} fill="url(#goldFill)"/></AreaChart></ResponsiveContainer></div></section>
          <section className="panel activity-panel"><div className="panel-head"><div><div className="eyebrow">RECENT ACTIVITY</div><h2>Последние операции</h2></div><button className="icon-btn" onClick={()=>setPage('activity')}><ArrowUpRight size={17}/></button></div><div className="activity-list">{tx.slice(0,4).map(t=><TransactionRow key={t.id} t={t} accounts={accounts}/>)}</div><button className="full-link" onClick={()=>setPage('activity')}>Вся история операций <ArrowRight size={15}/></button></section></div>
        </>}
        {page==='accounts'&&<><div className="page-heading"><div><div className="eyebrow">ACCOUNT MANAGEMENT</div><h1>Мои счета</h1><p>Управляйте личными и общими средствами.</p></div><button className="btn btn-primary" onClick={()=>{setForm({...form,name:''});setModal('account')}}><Plus size={17}/>Новый счёт</button></div><div className="account-summary"><div><small>СОВОКУПНЫЙ БАЛАНС</small><b>{money(total)}</b></div><div><small>КОЛИЧЕСТВО СЧЕТОВ</small><b>{accounts.length}</b></div></div><div className="accounts-grid large">{accounts.map(a=><button className={`account-card ${active===a.id?'selected':''}`} key={a.id} onClick={()=>setActive(a.id)}><div className="account-card-top"><div className={`account-icon ${a.color}`}><AccountIcon kind={a.icon}/></div><span className="tiny-tag">{active===a.id?'ВЫБРАН':'RUB'}</span></div><div className="account-type">{a.type}</div><div className="account-name">{a.name}</div><div className="account-balance">{money(a.balance)}</div><div className="account-card-foot"><span>Нажмите для выбора</span><span className="card-arrow"><ArrowUpRight size={16}/></span></div></button>)}</div><div className="panel selected-account"><div><div className="eyebrow">SELECTED ACCOUNT</div><h2>{current.name}</h2><p>{current.type} · Баланс {money(current.balance)}</p></div><div className="inline-actions"><button className="btn btn-secondary" onClick={()=>{setForm({...form,accountId:active});setModal('transaction')}}><Plus size={16}/>Операция</button><button className="btn btn-secondary" onClick={()=>setModal('transfer')}><ArrowLeftRight size={16}/>Перевести</button></div></div></>}
        {page==='activity'&&<><div className="page-heading"><div><div className="eyebrow">TRANSACTION HISTORY</div><h1>Операции</h1><p>Полная история движения средств.</p></div><button className="btn btn-primary" onClick={openTx}><Plus size={17}/>Добавить операцию</button></div><div className="panel"><div className="filters"><div className="searchbox"><Search size={16}/><input placeholder="Поиск операций" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-tabs">{[['all','Все'],['income','Доходы'],['expense','Расходы'],['transfer','Переводы']].map(([v,l])=><button className={filter===v?'chosen':''} onClick={()=>setFilter(v)} key={v}>{l}</button>)}</div></div><div className="transaction-table"><div className="table-header"><span>ОПЕРАЦИЯ</span><span>СЧЁТ</span><span>ДАТА</span><span>СУММА</span></div>{filtered.map(t=><TransactionRow key={t.id} t={t} accounts={accounts} detailed/>)}{filtered.length===0&&<div className="empty">Операции не найдены</div>}</div></div></>}
        {page==='goals'&&<><div className="page-heading"><div><div className="eyebrow">FINANCIAL PLANNING</div><h1>Финансовые цели</h1><p>Планируйте крупные покупки и формируйте резерв.</p></div></div><div className="goal-grid"><div className="panel goal-card"><div className="goal-icon"><Vault/></div><div className="eyebrow">EMERGENCY FUND</div><h2>Финансовая подушка</h2><div className="goal-amount">{money(525000)} <small>из {money(700000)}</small></div><div className="progress"><i style={{width:'75%'}}/></div><div className="goal-foot"><span>75% выполнено</span><span>Осталось {money(175000)}</span></div></div><div className="panel goal-card"><div className="goal-icon"><Target/></div><div className="eyebrow">PERSONAL GOAL</div><h2>Большая цель</h2><div className="goal-amount">{money(180000)} <small>из {money(500000)}</small></div><div className="progress"><i style={{width:'36%'}}/></div><div className="goal-foot"><span>36% выполнено</span><span>Осталось {money(320000)}</span></div></div></div><div className="note-box"><Sparkles size={18}/><span>Цели пока демонстрационные. В следующей версии их можно будет создавать, редактировать и привязывать к счетам.</span></div></>}
        {page==='analytics'&&<><div className="page-heading"><div><div className="eyebrow">FINANCIAL INTELLIGENCE</div><h1>Аналитика</h1><p>Сводные показатели вашего капитала.</p></div></div><div className="stats-grid"><Stat label="Общий капитал" value={money(total)} icon={<Wallet/>}/><Stat label="Счетов" value={String(accounts.length)} icon={<CreditCard/>}/><Stat label="Операций" value={String(tx.length)} icon={<Activity/>}/><Stat label="Доходы в истории" value={money(tx.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0))} icon={<TrendingUp/>}/></div><div className="panel"><div className="panel-head"><div><div className="eyebrow">BALANCE DISTRIBUTION</div><h2>Распределение средств</h2></div></div>{accounts.map(a=><div className="distribution" key={a.id}><div><span>{a.name}</span><b>{money(a.balance)}</b></div><div className="progress"><i style={{width:`${total?Math.max(0,a.balance/total*100):0}%`}}/></div></div>)}</div></>}
        {page==='settings'&&<><div className="page-heading"><div><div className="eyebrow">PREFERENCES & SECURITY</div><h1>Настройки</h1><p>Управление данными и параметрами MyBank.</p></div></div><div className="panel settings-list"><div className="setting-row"><div className="setting-icon"><ShieldCheck/></div><div><b>Локальное хранение</b><p>Данные хранятся в этом браузере на устройстве.</p></div><span className="setting-state">АКТИВНО</span></div><div className="setting-row"><div className="setting-icon"><FileDown/></div><div><b>Резервная копия</b><p>Сохранить счета и историю в JSON-файл.</p></div><button className="btn btn-secondary" onClick={exportBackup}><Download size={15}/>Экспорт</button></div><div className="setting-row"><div className="setting-icon"><FileUp/></div><div><b>Импорт банковской выписки</b><p>Загрузить CSV-файл. Операции будут добавлены к выбранному счёту.</p></div><button className="btn btn-secondary" onClick={()=>fileRef.current?.click()}><FileUp size={15}/>Импорт CSV</button><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={e=>e.target.files?.[0]&&importCsv(e.target.files[0])}/></div></div><div className="note-box"><ShieldCheck size={18}/><span>Это демонстрационный финансовый инструмент. Он не подключён к банкам и не заменяет банковскую выписку или бухгалтерский учёт.</span></div></>}
      </div>
      <footer className="footer"><span>MYBANK © 2026</span><span>PRIVATE FINANCIAL MANAGEMENT</span><span>MADE FOR YOUR PEACE OF MIND</span></footer>
    </main>
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
    {modal&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(null)}><div className="modal"><div className="modal-head"><div><div className="eyebrow">MYBANK / ACTION</div><h2>{modal==='transaction'?'Новая операция':modal==='transfer'?'Перевод между счетами':'Новый счёт'}</h2></div><button className="icon-btn" onClick={()=>setModal(null)}><X size={18}/></button></div>
      {modal==='transaction'&&<><label>Тип операции</label><div className="type-switch"><button className={form.type==='expense'?'on':''} onClick={()=>setForm({...form,type:'expense'})}>Расход</button><button className={form.type==='income'?'on':''} onClick={()=>setForm({...form,type:'income'})}>Доход</button></div><label>Название</label><input className="field" placeholder="Например, Продукты" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/><label>Сумма, ₽</label><input className="field" type="number" min="1" placeholder="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/><label>Счёт</label><select className="field" value={form.accountId} onChange={e=>setForm({...form,accountId:e.target.value})}>{accounts.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select><label>Категория</label><select className="field" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Повседневные расходы','Жильё','Транспорт','Покупки','Развлечения','Здоровье','Работа','Подарки','Другое'].map(c=><option key={c}>{c}</option>)}</select><button className="btn btn-primary modal-submit" onClick={saveTx}>Сохранить операцию <ArrowRight size={16}/></button></>}
      {modal==='transfer'&&<><label>Откуда</label><select className="field" value={form.from} onChange={e=>setForm({...form,from:e.target.value})}>{accounts.map(a=><option value={a.id} key={a.id}>{a.name} · {money(a.balance)}</option>)}</select><label>Куда</label><select className="field" value={form.to} onChange={e=>setForm({...form,to:e.target.value})}>{accounts.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select><label>Сумма, ₽</label><input className="field" type="number" min="1" placeholder="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/><div className="transfer-note"><ArrowLeftRight size={16}/>Внутренний перевод не меняет общий капитал.</div><button className="btn btn-primary modal-submit" onClick={saveTransfer}>Выполнить перевод <ArrowRight size={16}/></button></>}
      {modal==='account'&&<><label>Название счёта</label><input className="field" placeholder="Например, Путешествия" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><p className="modal-hint">Новый счёт будет создан с нулевым балансом.</p><button className="btn btn-primary modal-submit" onClick={saveAccount}>Создать счёт <ArrowRight size={16}/></button></>}
    </div></div>}
  </div>
}
function TransactionRow({t,accounts,detailed=false}:{t:Tx;accounts:Account[];detailed?:boolean}) {
  const account=accounts.find(a=>a.id===t.accountId)
  const positive=t.type==='income'
  return <div className={`transaction-row ${detailed?'detailed':''}`}><div className="tx-main"><div className={`tx-icon ${positive?'in':t.type==='transfer'?'move':'out'}`}>{positive?<ArrowDownLeft size={17}/>:t.type==='transfer'?<ArrowLeftRight size={16}/>:<ArrowUpRight size={17}/>}</div><div><b>{t.title}</b><small>{t.category}</small></div></div>{detailed&&<div className="tx-account">{account?.name||'—'}</div>}<div className="tx-date">{t.date}</div><div className={`tx-amount ${positive?'positive':t.type==='transfer'?'muted':'negative'}`}>{positive?'+':t.type==='transfer'?'':'−'}{money(t.amount)}</div></div>
}
function Stat({label,value,icon}:{label:string;value:string;icon:React.ReactNode}) {
  return <div className="panel stat-card"><div className="stat-icon">{icon}</div><small>{label}</small><b>{value}</b></div>
}
export default App
