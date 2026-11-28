import React, { useMemo, useState } from 'react'
import axios from 'axios'
import {
  LayoutDashboard, Utensils, ClipboardList, ChefHat, Users, Settings, Search,
  Bell, Plus, ArrowUpRight, Clock3, CheckCircle2, Truck, ShoppingBag,
  ChevronDown, MoreHorizontal, Flame, CircleDollarSign, PackageCheck,
  Menu as MenuIcon, X, Leaf, Coffee, Pizza, Salad, LogOut, RefreshCw
} from 'lucide-react'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const initialMenu = [
  { id: 1, name: 'Truffle Mushroom Risotto', category: 'Mains', price: 420, prep: 18, available: true, tag: 'Chef special', emoji: '🍄', color: 'lavender', description: 'Creamy arborio rice, wild mushrooms, parmesan and truffle oil.' },
  { id: 2, name: 'Smoky BBQ Paneer Burger', category: 'Mains', price: 289, prep: 12, available: true, tag: 'Bestseller', emoji: '🍔', color: 'peach', description: 'Chargrilled paneer, smoky barbecue glaze and house slaw.' },
  { id: 3, name: 'Garden Pesto Pasta', category: 'Mains', price: 349, prep: 15, available: true, tag: 'Vegetarian', emoji: '🍝', color: 'mint', description: 'Penne tossed in basil pesto with cherry tomatoes.' },
  { id: 4, name: 'Crispy Lotus Stem', category: 'Starters', price: 245, prep: 10, available: false, tag: 'Sold out', emoji: '🥢', color: 'sand', description: 'Crispy lotus stem with chilli honey and sesame.' },
  { id: 5, name: 'Citrus Mint Cooler', category: 'Drinks', price: 149, prep: 4, available: true, tag: 'Refreshing', emoji: '🍹', color: 'mint', description: 'Fresh lime, mint, soda and a hint of ginger.' },
  { id: 6, name: 'Belgian Chocolate Tart', category: 'Desserts', price: 199, prep: 6, available: true, tag: 'Sweet pick', emoji: '🍫', color: 'rose', description: 'Dark chocolate ganache in a crisp cocoa shell.' }
]
const initialOrders = [
  { id: 'BB-2048', customer: 'Aarav Mehta', items: '2 × BBQ Paneer Burger, 1 × Mint Cooler', total: 727, type: 'DINE_IN', table: 'T-04', status: 'PREPARING', time: '4 min ago', priority: 'Normal' },
  { id: 'BB-2047', customer: 'Diya Sharma', items: '1 × Garden Pesto Pasta, 1 × Chocolate Tart', total: 548, type: 'DELIVERY', table: '—', status: 'PLACED', time: '7 min ago', priority: 'Rush' },
  { id: 'BB-2046', customer: 'Kabir Rao', items: '1 × Truffle Mushroom Risotto', total: 420, type: 'TAKEAWAY', table: '—', status: 'READY', time: '12 min ago', priority: 'Normal' },
  { id: 'BB-2045', customer: 'Mira Iyer', items: '2 × Citrus Mint Cooler, 1 × Crispy Lotus Stem', total: 543, type: 'DINE_IN', table: 'T-09', status: 'CONFIRMED', time: '16 min ago', priority: 'Normal' }
]
const money = n => '₹' + Number(n).toLocaleString('en-IN')
const statusLabel = s => ({ PLACED:'New order', CONFIRMED:'Confirmed', PREPARING:'Preparing', READY:'Ready', OUT_FOR_DELIVERY:'On the way', DELIVERED:'Delivered', CANCELLED:'Cancelled' }[s] || s)
const nextStatus = s => ({ PLACED:'CONFIRMED', CONFIRMED:'PREPARING', PREPARING:'READY', READY:'OUT_FOR_DELIVERY', OUT_FOR_DELIVERY:'DELIVERED' }[s] || s)

function App() {
  const [page, setPage] = useState('Overview')
  const [role, setRole] = useState('Admin')
  const [menu, setMenu] = useState(initialMenu)
  const [orders, setOrders] = useState(initialOrders)
  const [cart, setCart] = useState([])
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [modal, setModal] = useState(false)
  const [newItem, setNewItem] = useState({ name:'', category:'Mains', price:'', prep:'12', description:'' })
  const [mobileNav, setMobileNav] = useState(false)
  const [token, setToken] = useState(localStorage.getItem('bb_token') || '')
  const [login, setLogin] = useState({ email:'admin@bistrobyte.com', password:'Admin@123' })
  const [busy, setBusy] = useState(false)

  const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 2600) }
  const categories = ['All', 'Starters', 'Mains', 'Drinks', 'Desserts']
  const visibleMenu = useMemo(() => menu.filter(m => (category === 'All' || m.category === category) && m.name.toLowerCase().includes(query.toLowerCase())), [menu, category, query])
  const revenue = orders.filter(o => o.status !== 'CANCELLED').reduce((a,o) => a + o.total, 0)
  const addCart = item => { if (!item.available) return notify('This item is currently sold out.'); setCart(c => [...c, item]); notify(`${item.name} added to order`) }
  const changeStatus = async id => {
    const order = orders.find(o => o.id === id)
    const status = nextStatus(order.status)
    try { if (token && !String(id).startsWith('BB-')) await axios.patch(`${API}/api/orders/${id}/status`, { status }, { headers:{ Authorization:`Bearer ${token}` } }) } catch {}
    setOrders(os => os.map(o => o.id === id ? {...o, status, time:'Just now'} : o))
    notify(`Order ${id} moved to ${statusLabel(status)}`)
  }
  const placeOrder = async () => {
    if (!cart.length) return notify('Add an item to your order first.')
    const total = cart.reduce((s,i)=>s+i.price,0)
    const order = { id:`BB-${2050 + orders.length}`, customer:'You', items:cart.map(i=>i.name).join(', '), total, type:'DINE_IN', table:'T-12', status:'PLACED', time:'Just now', priority:'Normal' }
    try {
      if (token) {
        const response = await axios.post(`${API}/api/orders`, { type:'DINE_IN', items:cart.map(i=>({ menuItemId:i.id, quantity:1 })) }, { headers:{ Authorization:`Bearer ${token}` } })
        order.id = response.data.id
      }
    } catch { notify('Backend not connected — order saved in demo mode.') }
    setOrders(os=>[order,...os]); setCart([]); notify('Order placed successfully!')
  }
  const doLogin = async e => {
    e.preventDefault(); setBusy(true)
    try {
      const r = await axios.post(`${API}/api/auth/login`, login)
      localStorage.setItem('bb_token', r.data.token); setToken(r.data.token); setRole(r.data.role === 'ADMIN' ? 'Admin' : r.data.role === 'KITCHEN_STAFF' ? 'Kitchen' : 'Customer'); notify('Signed in successfully')
    } catch { notify('Demo mode: use the role selector to explore dashboards.') }
    setBusy(false)
  }
  const nav = [
    { group:'WORKSPACE', items:[['Overview',LayoutDashboard],['Orders',ClipboardList],['Menu management',Utensils],['Kitchen display',ChefHat]] },
    { group:'MANAGE', items:[['Customers',Users],['Settings',Settings]] }
  ]
  const navItems = role === 'Customer' ? [['Discover menu',Utensils],['My orders',ClipboardList]] : role === 'Kitchen' ? [['Kitchen display',ChefHat],['Orders',ClipboardList]] : nav.flatMap(g=>g.items)
  const title = page === 'Overview' ? 'Good afternoon, Abhi' : page
  const subtitle = page === 'Overview' ? 'Here’s what’s happening at your restaurant today.' : 'Manage your restaurant operations in one place.'
  const orderRows = orders.filter(o => page === 'Kitchen display' ? !['DELIVERED','CANCELLED'].includes(o.status) : true)

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Utensils size={21}/></div><div><b>Bistro<span>Byte</span></b><small>HOSPITALITY OS</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="restaurant-switch"><div className="restaurant-avatar">B</div><div><b>BistroByte Kitchen</b><small>Vijayawada · Main branch</small></div><ChevronDown size={15}/></div>
      <div className="nav-wrap">{navItems.map(([name,Icon])=><button key={name} className={`nav-link ${page===name?'active':''}`} onClick={()=>{setPage(name);setMobileNav(false)}}><Icon size={18}/><span>{name}</span>{name==='Orders'&&<em>{orders.length}</em>}</button>)}</div>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ChefHat size={17}/></div><b>Need a hand?</b><p>Visit the operations guide for quick help.</p><button onClick={()=>notify('Operations guide coming soon')}>View guide <ArrowUpRight size={13}/></button></div><div className="profile"><div className="profile-avatar">AM</div><div><b>Abhi Mehta</b><small>{role} account</small></div><MoreHorizontal size={18}/></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="hamburger" onClick={()=>setMobileNav(true)}><MenuIcon/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="live-pill"><i/> Systems operational</div><button className="icon-btn" onClick={()=>notify('You are all caught up')}><Bell size={18}/><i/></button><div className="top-avatar">AM</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">SATURDAY, 28 NOVEMBER 2026 <span>•</span> SERVICE OVERVIEW</div><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-actions"><select value={role} onChange={e=>{setRole(e.target.value);setPage(e.target.value==='Kitchen'?'Kitchen display':e.target.value==='Customer'?'Discover menu':'Overview')}}><option>Admin</option><option>Kitchen</option><option>Customer</option></select><button className="primary-btn" onClick={()=>setModal(true)}><Plus size={17}/> Add menu item</button></div></div>

        {page==='Overview' && <>
          <section className="hero-strip"><div><div className="hero-kicker"><span/> LIVE OPERATIONS</div><h2>Your kitchen is in sync.</h2><p>Orders, menus and kitchen execution — all working together.</p><button onClick={()=>setPage('Kitchen display')}>Open kitchen display <ArrowUpRight size={15}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="food-plate">🍽️</div><div className="floating-tag"><span className="pulse"/> 12 min avg. prep</div></div></section>
          <section className="stats-grid">
            <Stat icon={ClipboardList} label="Total orders" value={orders.length+124} change="+12.8%" note="vs. yesterday" tone="blue"/>
            <Stat icon={CircleDollarSign} label="Today's revenue" value={money(revenue+28450)} change="+8.2%" note="vs. yesterday" tone="green"/>
            <Stat icon={Clock3} label="In preparation" value={orders.filter(o=>o.status==='PREPARING').length+6} change="Live" note="kitchen queue" tone="orange"/>
            <Stat icon={PackageCheck} label="Menu availability" value={`${menu.filter(m=>m.available).length}/${menu.length}`} change="Healthy" note="items available" tone="purple"/>
          </section>
          <div className="section-row"><div><h3>Live order activity</h3><p>Keep an eye on the latest customer orders.</p></div><button className="text-btn" onClick={()=>setPage('Orders')}>View all orders <ArrowUpRight size={15}/></button></div>
          <OrderTable orders={orders.slice(0,4)} onAdvance={changeStatus}/>
          <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h3>Popular menu items</h3><p>Top picks from your menu</p></div><button className="dots" onClick={()=>setPage('Menu management')}><MoreHorizontal/></button></div>{menu.slice(0,4).map((m,i)=><div className="popular-row" key={m.id}><div className={`mini-food ${m.color}`}>{m.emoji}</div><div className="popular-name"><b>{m.name}</b><small>{m.category}</small></div><b>{money(m.price)}</b><span className="sold">{[42,36,28,19][i]} sold</span></div>)}</section><section className="panel"><div className="panel-head"><div><h3>Kitchen pulse</h3><p>Today's execution snapshot</p></div><span className="live-label"><i/> LIVE</span></div><div className="pulse-score"><div><strong>92<span>%</span></strong><small>On-time readiness</small></div><div className="ring"><span>92%</span></div></div><div className="pulse-line"><span>Average prep time</span><b>12m 40s</b></div><div className="pulse-line"><span>Orders waiting</span><b>3 orders</b></div><div className="pulse-line"><span>Completed today</span><b>86 orders</b></div></section></div>
        </>}

        {(page==='Menu management'||page==='Discover menu') && <><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search dishes..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filters">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="menu-grid">{visibleMenu.map(item=><div className="menu-card" key={item.id}><div className={`food-art ${item.color}`}><span>{item.emoji}</span><label className={item.available?'available':'unavailable'}>{item.available?'Available':'Sold out'}</label><button onClick={()=>notify(item.description)}><MoreHorizontal/></button></div><div className="menu-card-body"><div className="menu-meta"><span>{item.category}</span><span>· {item.prep} min</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="menu-card-foot"><b>{money(item.price)}</b>{role==='Customer'?<button disabled={!item.available} onClick={()=>addCart(item)}><Plus size={15}/> Add</button>:<button className="outline-btn" onClick={()=>setMenu(ms=>ms.map(m=>m.id===item.id?{...m,available:!m.available}:m))}>{item.available?'Mark sold out':'Make available'}</button>}</div></div></div>)}</div>{role==='Customer'&&<div className="cart-bar"><div><b>{cart.length} items in your order</b><small>{money(cart.reduce((s,i)=>s+i.price,0))} · Dine-in</small></div><button className="primary-btn" onClick={placeOrder}>Place order <ArrowUpRight size={16}/></button></div>}</>}

        {(page==='Orders'||page==='Kitchen display'||page==='My orders') && <><div className="order-filters"><div className="filter-chip active">All orders <b>{orders.length}</b></div><div className="filter-chip">New <b>{orders.filter(o=>o.status==='PLACED').length}</b></div><div className="filter-chip">Preparing <b>{orders.filter(o=>o.status==='PREPARING').length}</b></div><div className="filter-chip">Ready <b>{orders.filter(o=>o.status==='READY').length}</b></div><button className="refresh-btn" onClick={()=>notify('Order list refreshed')}><RefreshCw size={15}/> Refresh</button></div>{page==='Kitchen display'&&<div className="kitchen-banner"><ChefHat/><div><b>Kitchen execution board</b><span>Advance each ticket as the kitchen completes its stage.</span></div><div className="live-label"><i/> LIVE QUEUE</div></div>}<OrderTable orders={orderRows} onAdvance={changeStatus} kitchen={page==='Kitchen display'}/></>}

        {page==='Customers'&&<div className="empty-panel"><Users size={34}/><h3>Customer directory</h3><p>Customer profiles will appear here as customers register and place orders.</p></div>}
        {page==='Settings'&&<div className="panel settings-panel"><h3>Workspace settings</h3><p>Restaurant profile · Branch configuration · User roles · API connection</p><label>API Gateway URL</label><input value={API} readOnly/><button className="outline-btn" onClick={()=>notify('Gateway URL copied from configuration')}>Connection settings</button><p className="muted">Demo interface: connect the Spring Boot services to enable live data.</p></div>}
      </div>
      <footer>© 2026 BistroByte Hospitality <span>Built for smarter restaurant operations</span></footer>
    </main>
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();setMenu(ms=>[{...newItem,id:Date.now(),price:Number(newItem.price),prep:Number(newItem.prep),available:true,emoji:'🍽️',color:'sand',tag:'New'},...ms]);setModal(false);setNewItem({name:'',category:'Mains',price:'',prep:'12',description:''});notify('Menu item added')}}><div className="modal-head"><div><span className="eyebrow">MENU MANAGEMENT</span><h2>Add a menu item</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X/></button></div><label>Dish name<input required value={newItem.name} onChange={e=>setNewItem({...newItem,name:e.target.value})} placeholder="e.g. Classic Margherita"/></label><div className="form-row"><label>Category<select value={newItem.category} onChange={e=>setNewItem({...newItem,category:e.target.value})}><option>Mains</option><option>Starters</option><option>Drinks</option><option>Desserts</option></select></label><label>Price (₹)<input required type="number" min="1" value={newItem.price} onChange={e=>setNewItem({...newItem,price:e.target.value})}/></label></div><label>Preparation time (minutes)<input type="number" min="1" value={newItem.prep} onChange={e=>setNewItem({...newItem,prep:e.target.value})}/></label><label>Description<textarea value={newItem.description} onChange={e=>setNewItem({...newItem,description:e.target.value})} placeholder="Describe the dish..."/></label><button className="primary-btn full" type="submit">Save menu item <ArrowUpRight size={16}/></button></form></div>}
  </div>
}

function Stat({icon:Icon,label,value,change,note,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><span className="stat-label">{label}</span><strong>{value}</strong><div className="stat-foot"><b>{change}</b><span>{note}</span></div></div> }
function OrderTable({orders,onAdvance,kitchen=false}) {
  return <div className="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ORDER DETAILS</th><th>TYPE</th><th>TOTAL</th><th>STATUS</th><th>TIME</th><th></th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b className="order-id">{o.id}</b>{o.priority==='Rush'&&<small className="rush">RUSH</small>}</td><td><b>{o.customer}</b><small>{o.table!=='—'?`Table ${o.table}`:'Guest order'}</small></td><td className="detail-cell">{o.items}</td><td><span className="type-pill">{o.type==='DINE_IN'?<Utensils size={13}/>:o.type==='DELIVERY'?<Truck size={13}/>:<ShoppingBag size={13}/>} {o.type.replace('_',' ')}</span></td><td><b>{money(o.total)}</b></td><td><span className={`status ${o.status.toLowerCase()}`}><i/>{statusLabel(o.status)}</span></td><td className="time-cell">{o.time}</td><td><button className="advance-btn" onClick={()=>onAdvance(o.id)} disabled={['DELIVERED','CANCELLED'].includes(o.status)}>{o.status==='READY'?'Dispatch':o.status==='OUT_FOR_DELIVERY'?'Complete':'Advance'} <ArrowUpRight size={13}/></button></td></tr>)}</tbody></table>{!orders.length&&<div className="empty-panel">No orders to display.</div>}</div>
}
export default App
