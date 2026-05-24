import { useState, useEffect, useRef } from "react";

// ── DATA ────────────────────────────────────────────────────────────────────
const USERS = [
  { id: 1, email: "admin@shop.com", password: "admin123", role: "admin", name: "Alex Admin" },
  { id: 2, email: "user@shop.com",  password: "user123",  role: "user",  name: "Sam Smith"  },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: "Obsidian Watch", category: "Accessories", price: 289, stock: 12, image: "⌚", desc: "Precision-crafted timepiece with sapphire crystal glass." },
  { id: 2, name: "Merino Coat",    category: "Clothing",    price: 349, stock: 5,  image: "🧥", desc: "100% merino wool, tailored silhouette, seasonal essential." },
  { id: 3, name: "Leather Wallet", category: "Accessories", price: 89,  stock: 30, image: "👜", desc: "Full-grain leather, slim profile, RFID-blocking lining." },
  { id: 4, name: "Candle Set",     category: "Home",        price: 55,  stock: 20, image: "🕯️", desc: "Hand-poured soy wax, three signature scents per set." },
  { id: 5, name: "Silk Scarf",     category: "Accessories", price: 119, stock: 8,  image: "🧣", desc: "Pure silk twill, hand-rolled edges, artisan print." },
  { id: 6, name: "Espresso Maker", category: "Kitchen",     price: 199, stock: 14, image: "☕", desc: "Bar-pressure extraction, brushed stainless finish." },
  { id: 7, name: "Linen Shirt",    category: "Clothing",    price: 95,  stock: 18, image: "👔", desc: "Breathable European linen, relaxed tailored fit." },
  { id: 8, name: "Book Stand",     category: "Home",        price: 42,  stock: 25, image: "📖", desc: "Solid oak, adjustable angle, desktop art object." },
];

const INITIAL_ORDERS = [
  { id: "ORD-1001", userId: 2, date: "2026-05-20", status: "Delivered",   items: [{name:"Merino Coat", qty:1, price:349}], total: 349 },
  { id: "ORD-1002", userId: 2, date: "2026-05-22", status: "In Transit",  items: [{name:"Leather Wallet", qty:2, price:89}], total: 178 },
  { id: "ORD-1003", userId: 2, date: "2026-05-24", status: "Processing",  items: [{name:"Candle Set", qty:1, price:55},{name:"Silk Scarf",qty:1,price:119}], total: 174 },
];

const STATUS_STEPS = ["Processing", "Confirmed", "Shipped", "In Transit", "Delivered"];

// ── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const CartIcon  = ({n}) => <span style={{position:"relative",display:"inline-flex"}}><Icon d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0"/>{n>0&&<span style={{position:"absolute",top:-6,right:-8,background:"#c9a84c",color:"#0f0f10",borderRadius:"50%",fontSize:10,fontWeight:700,width:17,height:17,display:"flex",alignItems:"center",justifyContent:"center"}}>{n}</span>}</span>;
const BoxIcon   = () => <Icon d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12"/>;
const UserIcon  = () => <Icon d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z"/>;
const LogoutIcon= () => <Icon d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9"/>;
const PlusIcon  = () => <Icon d="M12 5v14M5 12h14"/>;
const EditIcon  = () => <Icon d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>;
const TrashIcon = () => <Icon d="M3 6h18 M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6 M10 11v6 M14 11v6 M9 6V4h6v2"/>;
const CloseIcon = () => <Icon d="M18 6L6 18M6 6l12 12"/>;
const SearchIcon= () => <Icon d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"/>;

// ── STYLES ───────────────────────────────────────────────────────────────────
const G = {
  bg:      "#0d0d0f",
  surface: "#18181c",
  border:  "#2a2a30",
  gold:    "#c9a84c",
  goldL:   "#e2c97e",
  text:    "#e8e4dc",
  muted:   "#7a7880",
  red:     "#c94c4c",
  green:   "#4cac72",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${G.bg}; color: ${G.text}; font-family: 'DM Mono', monospace; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: ${G.bg}; } ::-webkit-scrollbar-thumb { background: ${G.border}; border-radius: 2px; }
  input, textarea, select { font-family: 'DM Mono', monospace; }
  .fade-in { animation: fadeIn .35s ease; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn { from { transform:translateX(100%); } to { transform:translateX(0); } }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
`;

const btn = (variant = "primary", extra = {}) => ({
  padding: "10px 22px",
  border: variant === "outline" ? `1px solid ${G.gold}` : "none",
  borderRadius: 2,
  cursor: "pointer",
  fontFamily: "'DM Mono', monospace",
  fontSize: 12,
  letterSpacing: "0.08em",
  fontWeight: 500,
  transition: "all .2s",
  background: variant === "primary" ? G.gold : variant === "ghost" ? "transparent" : "transparent",
  color: variant === "primary" ? "#0d0d0f" : G.gold,
  ...extra,
});

const input = {
  width: "100%", padding: "10px 14px", background: G.surface,
  border: `1px solid ${G.border}`, borderRadius: 2, color: G.text,
  fontSize: 13, outline: "none", transition: "border .2s",
};

// ── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user,     setUser]     = useState(null);
  const [view,     setView]     = useState("login");   // login | shop | orders | admin | cart | order-detail
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders,   setOrders]   = useState(INITIAL_ORDERS);
  const [cart,     setCart]     = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("All");
  const [activeOrder, setActiveOrder] = useState(null);
  const [toast,    setToast]    = useState(null);
  const [adminTab, setAdminTab] = useState("products"); // products | orders

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const login = (email, password) => {
    const u = USERS.find(u => u.email === email && u.password === password);
    if (!u) return false;
    setUser(u);
    setView(u.role === "admin" ? "admin" : "shop");
    return true;
  };

  const logout = () => { setUser(null); setView("login"); setCart([]); };

  const addToCart = (product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id);
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));
  const updateQty = (id, delta) => setCart(prev =>
    prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i)
  );

  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const checkout = () => {
    const order = {
      id: `ORD-${1004 + orders.length}`,
      userId: user.id,
      date: new Date().toISOString().split("T")[0],
      status: "Processing",
      items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      total: cartTotal,
    };
    setOrders(prev => [...prev, order]);
    setCart([]);
    setCartOpen(false);
    showToast(`Order ${order.id} placed!`);
    setView("orders");
  };

  const myOrders = orders.filter(o => user?.role === "admin" || o.userId === user?.id);

  const categories = ["All", ...new Set(products.map(p => p.category))];

  const filtered = products.filter(p =>
    (category === "All" || p.category === category) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
  );

  // Admin helpers
  const [editProduct, setEditProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);

  const saveProduct = (prod) => {
    if (prod.id) {
      setProducts(prev => prev.map(p => p.id === prod.id ? prod : p));
      showToast("Product updated");
    } else {
      setProducts(prev => [...prev, { ...prod, id: Date.now() }]);
      showToast("Product added");
    }
    setShowProductForm(false);
    setEditProduct(null);
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast("Product removed", "error");
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    showToast("Order status updated");
  };

  return (
    <>
      <style>{css}</style>

      {/* TOAST */}
      {toast && (
        <div style={{
          position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          background: toast.type === "error" ? G.red : G.gold,
          color: "#0d0d0f", padding:"11px 22px", borderRadius:2, fontSize:12,
          fontWeight:500, letterSpacing:"0.06em", zIndex:9999, whiteSpace:"nowrap",
          boxShadow:"0 8px 32px rgba(0,0,0,.5)", animation:"fadeIn .3s ease",
        }}>{toast.msg}</div>
      )}

      {view === "login" && <LoginView onLogin={login} />}

      {user && view !== "login" && (
        <div style={{ minHeight:"100vh" }}>
          {/* NAV */}
          <nav style={{
            position:"sticky", top:0, zIndex:100,
            background:"rgba(13,13,15,.92)", backdropFilter:"blur(12px)",
            borderBottom:`1px solid ${G.border}`,
            display:"flex", alignItems:"center", justifyContent:"space-between",
            padding:"0 32px", height:60,
          }}>
            <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:22, fontWeight:600, color:G.gold, letterSpacing:"0.04em" }}>
              LUMIÈRE
            </span>
            <div style={{ display:"flex", gap:4 }}>
              {user.role === "user" && (
                <>
                  <NavBtn active={view==="shop"}   onClick={() => setView("shop")}>Shop</NavBtn>
                  <NavBtn active={view==="orders"} onClick={() => setView("orders")}>My Orders</NavBtn>
                </>
              )}
              {user.role === "admin" && (
                <NavBtn active={view==="admin"} onClick={() => setView("admin")}>Dashboard</NavBtn>
              )}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:16 }}>
              {user.role === "user" && (
                <button onClick={() => setCartOpen(true)} style={{ background:"none", border:"none", color:G.text, cursor:"pointer", padding:4 }}>
                  <CartIcon n={cartCount} />
                </button>
              )}
              <span style={{ fontSize:12, color:G.muted }}>{user.name}</span>
              <span style={{ fontSize:10, padding:"3px 8px", borderRadius:12, background: user.role==="admin" ? G.gold+"22" : G.surface, color: user.role==="admin" ? G.gold : G.muted, border:`1px solid ${user.role==="admin" ? G.gold+"44" : G.border}` }}>
                {user.role.toUpperCase()}
              </span>
              <button onClick={logout} style={{ background:"none", border:"none", color:G.muted, cursor:"pointer", padding:4, display:"flex" }} title="Logout">
                <LogoutIcon />
              </button>
            </div>
          </nav>

          {/* VIEWS */}
          {view === "shop" && (
            <ShopView
              products={filtered} categories={categories} category={category}
              setCategory={setCategory} search={search} setSearch={setSearch}
              onAdd={addToCart}
            />
          )}
          {view === "orders" && (
            <OrdersView
              orders={myOrders}
              onDetail={(o) => { setActiveOrder(o); setView("order-detail"); }}
            />
          )}
          {view === "order-detail" && activeOrder && (
            <OrderDetail
              order={activeOrder}
              onBack={() => setView("orders")}
              isAdmin={user.role === "admin"}
              onUpdateStatus={updateOrderStatus}
            />
          )}
          {view === "admin" && (
            <AdminView
              products={products} orders={orders}
              tab={adminTab} setTab={setAdminTab}
              onEdit={(p) => { setEditProduct(p); setShowProductForm(true); }}
              onDelete={deleteProduct}
              onNew={() => { setEditProduct(null); setShowProductForm(true); }}
              onOrderDetail={(o) => { setActiveOrder(o); setView("order-detail"); }}
              onUpdateStatus={updateOrderStatus}
            />
          )}

          {/* CART DRAWER */}
          {cartOpen && (
            <CartDrawer
              cart={cart} total={cartTotal}
              onClose={() => setCartOpen(false)}
              onRemove={removeFromCart}
              onQty={updateQty}
              onCheckout={checkout}
            />
          )}

          {/* PRODUCT FORM MODAL */}
          {showProductForm && (
            <ProductFormModal
              product={editProduct}
              onSave={saveProduct}
              onClose={() => { setShowProductForm(false); setEditProduct(null); }}
            />
          )}
        </div>
      )}
    </>
  );
}

// ── LOGIN ────────────────────────────────────────────────────────────────────
function LoginView({ onLogin }) {
  const [email, setEmail]   = useState("");
  const [pass,  setPass]    = useState("");
  const [err,   setErr]     = useState("");
  const [focus, setFocus]   = useState(null);

  const submit = () => {
    if (!onLogin(email, pass)) setErr("Invalid credentials");
    else setErr("");
  };

  return (
    <div style={{
      minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background: `radial-gradient(ellipse 80% 60% at 50% 0%, #1a1608 0%, ${G.bg} 70%)`,
    }}>
      <div className="fade-in" style={{ width:380, padding:"48px 40px", background:G.surface, border:`1px solid ${G.border}`, borderRadius:4 }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:34, fontWeight:300, color:G.gold, letterSpacing:"0.1em" }}>LUMIÈRE</h1>
          <p style={{ fontSize:11, color:G.muted, letterSpacing:"0.12em", marginTop:4 }}>CURATED GOODS</p>
        </div>

        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>EMAIL</label>
          <input
            style={{ ...input, borderColor: focus==="email" ? G.gold : G.border }}
            value={email} onChange={e => setEmail(e.target.value)}
            onFocus={() => setFocus("email")} onBlur={() => setFocus(null)}
            onKeyDown={e => e.key === "Enter" && submit()}
            placeholder="admin@shop.com"
          />
        </div>
        <div style={{ marginBottom:24 }}>
          <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>PASSWORD</label>
          <input
            type="password"
            style={{ ...input, borderColor: focus==="pass" ? G.gold : G.border }}
            value={pass} onChange={e => setPass(e.target.value)}
            onFocus={() => setFocus("pass")} onBlur={() => setFocus(null)}
            onKeyDown={e => e.key === "Enter" && submit()}
            placeholder="••••••••"
          />
        </div>

        {err && <p style={{ color:G.red, fontSize:11, marginBottom:14, textAlign:"center" }}>{err}</p>}

        <button onClick={submit} style={{ ...btn("primary"), width:"100%", padding:"13px 22px", fontSize:11, letterSpacing:"0.14em" }}>
          SIGN IN
        </button>

        <div style={{ marginTop:28, padding:"16px 0 0", borderTop:`1px solid ${G.border}` }}>
          <p style={{ fontSize:10, color:G.muted, letterSpacing:"0.06em", marginBottom:10 }}>DEMO ACCOUNTS</p>
          <div style={{ display:"flex", gap:10 }}>
            <DemoChip label="Admin" email="admin@shop.com" pass="admin123" onFill={(e,p) => { setEmail(e); setPass(p); }} />
            <DemoChip label="User"  email="user@shop.com"  pass="user123"  onFill={(e,p) => { setEmail(e); setPass(p); }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoChip({ label, email, pass, onFill }) {
  return (
    <button
      onClick={() => onFill(email, pass)}
      style={{ flex:1, padding:"8px 12px", background:`${G.gold}10`, border:`1px solid ${G.gold}33`,
        borderRadius:2, cursor:"pointer", color:G.gold, fontSize:11, letterSpacing:"0.06em" }}
    >{label}</button>
  );
}

// ── SHOP ─────────────────────────────────────────────────────────────────────
function ShopView({ products, categories, category, setCategory, search, setSearch, onAdd }) {
  return (
    <div style={{ maxWidth:1200, margin:"0 auto", padding:"40px 24px" }} className="fade-in">
      {/* header */}
      <div style={{ marginBottom:36 }}>
        <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:42, fontWeight:300, letterSpacing:"0.04em" }}>
          Our Collection
        </h2>
        <p style={{ color:G.muted, fontSize:12, marginTop:4 }}>Curated essentials, impeccable quality</p>
      </div>

      {/* search + filter */}
      <div style={{ display:"flex", gap:14, marginBottom:32, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ position:"relative", flex:"1 1 240px", maxWidth:360 }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:G.muted, display:"flex" }}>
            <SearchIcon />
          </span>
          <input
            style={{ ...input, paddingLeft:42 }}
            placeholder="Search products…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ ...btn(c === category ? "primary" : "ghost"), padding:"8px 16px", fontSize:11, letterSpacing:"0.08em" }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:20 }}>
        {products.map(p => <ProductCard key={p.id} product={p} onAdd={onAdd} />)}
      </div>
      {products.length === 0 && (
        <div style={{ textAlign:"center", padding:64, color:G.muted, fontSize:13 }}>No products found.</div>
      )}
    </div>
  );
}

function ProductCard({ product, onAdd }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background:G.surface, border:`1px solid ${hov ? G.gold+"55" : G.border}`,
        borderRadius:4, overflow:"hidden", transition:"border .2s, transform .2s",
        transform: hov ? "translateY(-3px)" : "none",
        boxShadow: hov ? `0 12px 40px rgba(0,0,0,.4)` : "none",
      }}
    >
      <div style={{ height:160, display:"flex", alignItems:"center", justifyContent:"center",
        background:`linear-gradient(135deg, #1c1c20, #131316)`, fontSize:64 }}>
        {product.image}
      </div>
      <div style={{ padding:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
          <h3 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:20, fontWeight:400 }}>{product.name}</h3>
          <span style={{ color:G.gold, fontSize:15, fontWeight:500, whiteSpace:"nowrap", marginLeft:8 }}>${product.price}</span>
        </div>
        <p style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", marginBottom:8 }}>{product.category.toUpperCase()}</p>
        <p style={{ fontSize:12, color:"#a8a4a0", lineHeight:1.6, marginBottom:16 }}>{product.desc}</p>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:11, color: product.stock < 8 ? G.red : G.green }}>
            {product.stock < 8 ? `Only ${product.stock} left` : `In Stock (${product.stock})`}
          </span>
          <button onClick={() => onAdd(product)} style={{ ...btn("primary"), padding:"7px 16px", fontSize:11 }}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

// ── CART DRAWER ───────────────────────────────────────────────────────────────
function CartDrawer({ cart, total, onClose, onRemove, onQty, onCheckout }) {
  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:200 }} />
      <div style={{
        position:"fixed", top:0, right:0, bottom:0, width:400, maxWidth:"100vw",
        background:G.surface, border:`1px solid ${G.border}`, zIndex:201,
        display:"flex", flexDirection:"column", animation:"slideIn .25s ease",
      }}>
        <div style={{ padding:"20px 24px", borderBottom:`1px solid ${G.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:24, fontWeight:400 }}>Your Cart</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", color:G.muted, cursor:"pointer", display:"flex" }}><CloseIcon /></button>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"16px 24px" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign:"center", padding:48, color:G.muted, fontSize:13 }}>Your cart is empty.</div>
          ) : cart.map(item => (
            <div key={item.id} style={{ display:"flex", gap:12, paddingBottom:16, marginBottom:16, borderBottom:`1px solid ${G.border}` }}>
              <div style={{ width:52, height:52, background:G.bg, borderRadius:2, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, flexShrink:0 }}>
                {item.image}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:14, fontFamily:"'Cormorant Garamond', serif" }}>{item.name}</span>
                  <span style={{ color:G.gold, fontSize:13 }}>${item.price * item.qty}</span>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:8 }}>
                  <button onClick={() => onQty(item.id,-1)} style={{ ...btn("outline"), padding:"2px 10px", fontSize:14 }}>−</button>
                  <span style={{ fontSize:13, minWidth:20, textAlign:"center" }}>{item.qty}</span>
                  <button onClick={() => onQty(item.id,+1)} style={{ ...btn("outline"), padding:"2px 10px", fontSize:14 }}>+</button>
                  <button onClick={() => onRemove(item.id)} style={{ background:"none", border:"none", color:G.muted, cursor:"pointer", marginLeft:"auto", display:"flex", padding:4 }}><TrashIcon /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding:"20px 24px", borderTop:`1px solid ${G.border}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <span style={{ color:G.muted, fontSize:13 }}>Total</span>
            <span style={{ color:G.gold, fontSize:20, fontFamily:"'Cormorant Garamond', serif" }}>${total.toFixed(2)}</span>
          </div>
          <button
            onClick={onCheckout} disabled={cart.length === 0}
            style={{ ...btn("primary"), width:"100%", padding:"13px", fontSize:11, letterSpacing:"0.1em", opacity: cart.length===0 ? 0.4 : 1 }}
          >
            CHECKOUT
          </button>
        </div>
      </div>
    </>
  );
}

// ── ORDERS ────────────────────────────────────────────────────────────────────
function OrdersView({ orders, onDetail }) {
  const statusColor = (s) =>
    s === "Delivered" ? G.green : s === "In Transit" || s === "Shipped" ? G.gold : G.muted;

  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"40px 24px" }} className="fade-in">
      <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:40, fontWeight:300, marginBottom:8 }}>My Orders</h2>
      <p style={{ color:G.muted, fontSize:12, marginBottom:32 }}>Track your recent purchases</p>

      {orders.length === 0 ? (
        <div style={{ textAlign:"center", padding:64, color:G.muted, border:`1px solid ${G.border}`, borderRadius:4 }}>
          No orders yet. Start shopping!
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {[...orders].reverse().map(o => (
            <div key={o.id}
              onClick={() => onDetail(o)}
              style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, padding:"20px 24px",
                cursor:"pointer", transition:"border .2s", display:"flex", justifyContent:"space-between", alignItems:"center" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = G.gold+"55"}
              onMouseLeave={e => e.currentTarget.style.borderColor = G.border}
            >
              <div>
                <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:6 }}>
                  <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:18 }}>{o.id}</span>
                  <span style={{ fontSize:10, padding:"2px 10px", borderRadius:12, background:`${statusColor(o.status)}20`, color:statusColor(o.status), border:`1px solid ${statusColor(o.status)}40` }}>
                    {o.status}
                  </span>
                </div>
                <p style={{ fontSize:12, color:G.muted }}>{o.date} · {o.items.length} item{o.items.length>1?"s":""}</p>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ color:G.gold, fontSize:20, fontFamily:"'Cormorant Garamond', serif" }}>${o.total}</div>
                <div style={{ fontSize:11, color:G.muted, marginTop:2 }}>View details →</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── ORDER DETAIL ──────────────────────────────────────────────────────────────
function OrderDetail({ order, onBack, isAdmin, onUpdateStatus }) {
  const stepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div style={{ maxWidth:760, margin:"0 auto", padding:"40px 24px" }} className="fade-in">
      <button onClick={onBack} style={{ ...btn("ghost"), padding:"6px 0", marginBottom:24, color:G.muted, fontSize:12 }}>
        ← Back to Orders
      </button>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:32 }}>
        <div>
          <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:34, fontWeight:300 }}>{order.id}</h2>
          <p style={{ color:G.muted, fontSize:12, marginTop:4 }}>Placed on {order.date}</p>
        </div>
        {isAdmin && (
          <div>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>UPDATE STATUS</label>
            <select
              value={order.status}
              onChange={e => onUpdateStatus(order.id, e.target.value)}
              style={{ ...input, width:"auto", padding:"8px 12px", fontSize:12 }}
            >
              {STATUS_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* tracker */}
      <div style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, padding:"28px 32px", marginBottom:24 }}>
        <h3 style={{ fontSize:12, letterSpacing:"0.1em", color:G.muted, marginBottom:24 }}>ORDER TRACKING</h3>
        <div style={{ position:"relative" }}>
          <div style={{ position:"absolute", top:12, left:12, right:12, height:2, background:G.border }} />
          <div style={{
            position:"absolute", top:12, left:12, height:2,
            width: `${(stepIdx / (STATUS_STEPS.length-1)) * (100 - (24/760*100))}%`,
            background:`linear-gradient(90deg, ${G.gold}, ${G.goldL})`, transition:"width .5s ease"
          }} />
          <div style={{ display:"flex", justifyContent:"space-between", position:"relative" }}>
            {STATUS_STEPS.map((s, i) => {
              const done = i <= stepIdx;
              return (
                <div key={s} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10, flex:1 }}>
                  <div style={{
                    width:24, height:24, borderRadius:"50%", border:`2px solid ${done ? G.gold : G.border}`,
                    background: done ? G.gold : G.surface, transition:"all .3s", display:"flex", alignItems:"center", justifyContent:"center"
                  }}>
                    {done && <span style={{ color:"#0d0d0f", fontSize:12, fontWeight:700 }}>✓</span>}
                  </div>
                  <span style={{ fontSize:10, color: done ? G.gold : G.muted, letterSpacing:"0.06em", textAlign:"center", lineHeight:1.3 }}>{s}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* items */}
      <div style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, padding:"24px 28px" }}>
        <h3 style={{ fontSize:12, letterSpacing:"0.1em", color:G.muted, marginBottom:16 }}>ORDER ITEMS</h3>
        {order.items.map((item, i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"12px 0", borderBottom: i < order.items.length-1 ? `1px solid ${G.border}` : "none" }}>
            <div>
              <span style={{ fontSize:15, fontFamily:"'Cormorant Garamond', serif" }}>{item.name}</span>
              <span style={{ color:G.muted, fontSize:12, marginLeft:10 }}>× {item.qty}</span>
            </div>
            <span style={{ color:G.gold }}>${item.price * item.qty}</span>
          </div>
        ))}
        <div style={{ display:"flex", justifyContent:"space-between", paddingTop:16, marginTop:8, borderTop:`1px solid ${G.border}` }}>
          <span style={{ fontSize:12, color:G.muted, letterSpacing:"0.08em" }}>TOTAL</span>
          <span style={{ color:G.gold, fontSize:22, fontFamily:"'Cormorant Garamond', serif" }}>${order.total}</span>
        </div>
      </div>
    </div>
  );
}

// ── ADMIN ─────────────────────────────────────────────────────────────────────
function AdminView({ products, orders, tab, setTab, onEdit, onDelete, onNew, onOrderDetail, onUpdateStatus }) {
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const statusColor = (s) =>
    s === "Delivered" ? G.green : s === "In Transit" || s === "Shipped" ? G.gold : G.muted;

  return (
    <div style={{ maxWidth:1200, margin:"0 auto", padding:"40px 24px" }} className="fade-in">
      <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:40, fontWeight:300, marginBottom:32 }}>Admin Dashboard</h2>

      {/* stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16, marginBottom:36 }}>
        {[
          { label:"TOTAL REVENUE",  value:`$${revenue}`,        icon:"💰" },
          { label:"TOTAL ORDERS",   value:orders.length,         icon:"📦" },
          { label:"TOTAL PRODUCTS", value:products.length,       icon:"🏷️" },
          { label:"LOW STOCK",      value:products.filter(p=>p.stock<8).length, icon:"⚠️" },
        ].map(s => (
          <div key={s.label} style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, padding:"20px 24px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <p style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", marginBottom:8 }}>{s.label}</p>
                <p style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:30, color:G.gold }}>{s.value}</p>
              </div>
              <span style={{ fontSize:24 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* tabs */}
      <div style={{ display:"flex", gap:0, borderBottom:`1px solid ${G.border}`, marginBottom:24 }}>
        {["products","orders"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"10px 24px", background:"none", border:"none", cursor:"pointer",
            fontSize:11, letterSpacing:"0.1em", color: tab===t ? G.gold : G.muted,
            borderBottom: tab===t ? `2px solid ${G.gold}` : "2px solid transparent",
            transition:"all .2s", textTransform:"uppercase",
          }}>{t}</button>
        ))}
      </div>

      {tab === "products" && (
        <>
          <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:16 }}>
            <button onClick={onNew} style={{ ...btn("primary"), display:"flex", alignItems:"center", gap:8 }}>
              <PlusIcon /> Add Product
            </button>
          </div>
          <div style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ borderBottom:`1px solid ${G.border}` }}>
                  {["","Product","Category","Price","Stock","Actions"].map(h => (
                    <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, letterSpacing:"0.1em", color:G.muted, fontWeight:400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: i<products.length-1 ? `1px solid ${G.border}` : "none" }}>
                    <td style={{ padding:"14px 16px", fontSize:24 }}>{p.image}</td>
                    <td style={{ padding:"14px 16px", fontFamily:"'Cormorant Garamond', serif", fontSize:16 }}>{p.name}</td>
                    <td style={{ padding:"14px 16px", fontSize:11, color:G.muted }}>{p.category}</td>
                    <td style={{ padding:"14px 16px", color:G.gold, fontSize:14 }}>${p.price}</td>
                    <td style={{ padding:"14px 16px", fontSize:13, color: p.stock<8 ? G.red : G.green }}>{p.stock}</td>
                    <td style={{ padding:"14px 16px" }}>
                      <div style={{ display:"flex", gap:8 }}>
                        <button onClick={() => onEdit(p)} style={{ ...btn("outline"), padding:"5px 12px", fontSize:11, display:"flex", alignItems:"center", gap:6 }}>
                          <EditIcon /> Edit
                        </button>
                        <button onClick={() => onDelete(p.id)} style={{ ...btn("ghost"), padding:"5px 12px", fontSize:11, color:G.red, border:`1px solid ${G.red}44`, display:"flex", alignItems:"center", gap:6 }}>
                          <TrashIcon /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "orders" && (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[...orders].reverse().map(o => (
            <div key={o.id} style={{ background:G.surface, border:`1px solid ${G.border}`, borderRadius:4, padding:"16px 24px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:18, minWidth:110 }}>{o.id}</span>
                <span style={{ fontSize:11, color:G.muted }}>{o.date}</span>
                <span style={{ fontSize:10, padding:"2px 10px", borderRadius:12, background:`${statusColor(o.status)}20`, color:statusColor(o.status), border:`1px solid ${statusColor(o.status)}40` }}>
                  {o.status}
                </span>
              </div>
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <span style={{ color:G.gold, fontSize:16 }}>${o.total}</span>
                <select
                  value={o.status}
                  onChange={e => onUpdateStatus(o.id, e.target.value)}
                  onClick={e => e.stopPropagation()}
                  style={{ ...input, width:"auto", padding:"6px 10px", fontSize:11 }}
                >
                  {["Processing","Confirmed","Shipped","In Transit","Delivered"].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => onOrderDetail(o)} style={{ ...btn("outline"), padding:"6px 14px", fontSize:11 }}>Details</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── PRODUCT FORM MODAL ────────────────────────────────────────────────────────
function ProductFormModal({ product, onSave, onClose }) {
  const [form, setForm] = useState(product || { name:"", category:"", price:"", stock:"", image:"🛍️", desc:"" });
  const set = (k, v) => setForm(f => ({ ...f, [k]:v }));

  const submit = () => {
    if (!form.name || !form.category || !form.price) return;
    onSave({ ...form, price: Number(form.price), stock: Number(form.stock) });
  };

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.7)", zIndex:300 }} />
      <div style={{
        position:"fixed", top:"50%", left:"50%", transform:"translate(-50%,-50%)",
        width:500, maxWidth:"90vw", background:G.surface, border:`1px solid ${G.border}`,
        borderRadius:4, padding:"32px 36px", zIndex:301,
      }} className="fade-in">
        <h3 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:28, fontWeight:300, marginBottom:24 }}>
          {product ? "Edit Product" : "New Product"}
        </h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>PRODUCT NAME</label>
            <input style={input} value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Silk Scarf" />
          </div>
          <div>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>CATEGORY</label>
            <input style={input} value={form.category} onChange={e => set("category", e.target.value)} placeholder="Accessories" />
          </div>
          <div>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>EMOJI ICON</label>
            <input style={input} value={form.image} onChange={e => set("image", e.target.value)} placeholder="🛍️" />
          </div>
          <div>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>PRICE ($)</label>
            <input style={input} type="number" value={form.price} onChange={e => set("price", e.target.value)} placeholder="99" />
          </div>
          <div>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>STOCK</label>
            <input style={input} type="number" value={form.stock} onChange={e => set("stock", e.target.value)} placeholder="20" />
          </div>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:10, color:G.muted, letterSpacing:"0.1em", display:"block", marginBottom:6 }}>DESCRIPTION</label>
            <textarea style={{ ...input, resize:"vertical", minHeight:72, lineHeight:1.6 }} value={form.desc} onChange={e => set("desc", e.target.value)} placeholder="Brief product description…" />
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:24 }}>
          <button onClick={onClose} style={{ ...btn("ghost"), color:G.muted }}>Cancel</button>
          <button onClick={submit} style={btn("primary")}>{product ? "Save Changes" : "Add Product"}</button>
        </div>
      </div>
    </>
  );
}

// ── NAV BUTTON ────────────────────────────────────────────────────────────────
function NavBtn({ children, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:"none", border:"none", cursor:"pointer",
      padding:"6px 16px", fontSize:12, letterSpacing:"0.08em",
      color: active ? G.gold : G.muted,
      borderBottom: active ? `1px solid ${G.gold}` : "1px solid transparent",
      transition:"all .2s", fontFamily:"'DM Mono', monospace",
    }}>{children}</button>
  );
}
