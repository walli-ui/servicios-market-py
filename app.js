/* ================== CATÁLOGO BASE ================== */
const SERVICES = [
  { id:"svc-001", title:"Soporte Informático a Domicilio", category:"Soporte",
    cities:["Asunción","San Lorenzo","Fernando de la Mora","Capiatá"], price:120000, rating:4.8, duration:"1h",
    img:"https://images.unsplash.com/photo-1593642532973-d31b6557fa68?auto=format&fit=crop&w=1200&q=80",
    short:"Diagnóstico, limpieza de software y optimización.",
    description:"Incluye diagnóstico de problemas, limpieza de malware/adware, optimización de arranque y drivers."
  },
  { id:"svc-002", title:"Instalación de Software & Drivers", category:"Soporte",
    cities:["Asunción","San Lorenzo","Capiatá","Itauguá"], price:90000, rating:4.6, duration:"45m",
    img:"https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=1200&q=80",
    short:"Office, navegadores, impresoras y drivers.",
    description:"Instalación y configuración de suites de oficina, navegadores y periféricos."
  },
  { id:"svc-003", title:"Lavado Premium de Auto a Domicilio", category:"Automotriz",
    cities:["Asunción","San Lorenzo","Capiatá","Villa Elisa","San Bernardino"], price:150000, rating:4.7, duration:"1h 15m",
    img:"https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    short:"Exterior + interior + detailing rápido.", description:"Shampoo neutro, secado microfibra, limpieza interior y cristales."
  },
  { id:"svc-004", title:"Pulido de Faros", category:"Automotriz",
    cities:["Asunción","San Lorenzo","Capiatá","Itauguá","Caacupé"], price:80000, rating:4.5, duration:"40m",
    img:"https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80",
    short:"Recupera la transparencia de los faros.", description:"Lijado fino y pulido para eliminar opacidad y amarilleo."
  },
  { id:"svc-005", title:"Masaje Descontracturante", category:"Bienestar",
    cities:["Asunción","San Lorenzo","Encarnación","Caacupé"], price:180000, rating:4.9, duration:"1h",
    img:"https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=1200&q=80",
    short:"Alivio de tensiones y dolores musculares.", description:"Técnicas manuales enfocadas en contracturas."
  },
  { id:"svc-006", title:"Masaje Relajante con Aromaterapia", category:"Bienestar",
    cities:["Asunción","San Bernardino","Ypacaraí","Pirayú"], price:200000, rating:4.7, duration:"1h 15m",
    img:"https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80",
    short:"Rutina calmante con aceites esenciales.", description:"Reduce el estrés y mejora el descanso."
  }
];

/* ================== UTILIDADES / ESTADO ================== */
const $ = (sel) => document.querySelector(sel);
const formatGs = (n) => new Intl.NumberFormat("es-PY",{style:"currency",currency:"PYG",maximumFractionDigits:0}).format(n);

let state = { query:"", category:"Todos", city:"Todas", cart:[], view:"catalog" };
let isSending = false;

/* ================== NODOS ================== */
const grid = $("#grid");
const searchInput = $("#searchInput");
const chips = document.querySelectorAll(".chip");
const citySelect = $("#citySelect");
const cartBtn = $("#cartBtn");
const cartCount = $("#cartCount");
const cartDrawer = $("#cartDrawer");
const closeCart = $("#closeCart");
const cartItems = $("#cartItems");
const subtotalEl = $("#subtotal");
const goCheckout = $("#goCheckout");
const checkoutSection = $("#checkout");
const backToShop = $("#backToShop");
const checkoutForm = $("#checkoutForm");
const checkoutTotal = $("#checkoutTotal");
const cityListEl = $("#cityList");

const offerForm = $("#offerForm");
const categorySelect = $("#categorySelect");
const chipsBar = $("#chipsBar");

/* ================== CARD ================== */
function cardHTML(s){
  return `
  <article class="card fade-in-up">
    <img src="${s.img}" alt="${s.title}" />
    <div class="card-body">
      <h3 class="card-title">${s.title}</h3>
      <p class="card-meta">${s.duration} · ⭐ ${s.rating} · ${s.cities.slice(0,3).join(", ")}${s.cities.length>3?"…":""}</p>
      <p class="card-meta">${s.short}</p>
    </div>
    <div class="card-footer">
      <span class="price">${formatGs(s.price)}</span>
      <div class="row">
        <button class="btn-primary" data-add="${s.id}">Agregar</button>
      </div>
    </div>
  </article>`;
}

/* ================== GRID ================== */
function categoryHasAnyServices(cat){
  if (cat==="Todos") return true;
  return SERVICES.some(s => s.category===cat);
}

function renderGrid(){
  if(!grid) return;

  const q = state.query.toLowerCase().trim();
  const filtered = SERVICES.filter(s=>{
    const byCat  = state.category==="Todos" || s.category===state.category;
    const byCity = state.city==="Todas" || s.cities.includes(state.city);
    const byQ    = !q
      || s.title.toLowerCase().includes(q)
      || s.short.toLowerCase().includes(q)
      || s.description.toLowerCase().includes(q)
      || s.category.toLowerCase().includes(q);
    return byCat && byCity && byQ;
  });

  if (filtered.length===0){
    const catEmpty = state.category!=="Todos" && !categoryHasAnyServices(state.category);
    grid.innerHTML = catEmpty
      ? `
        <article class="card fade-in-up" style="padding:16px;">
          <h3 class="card-title">Próximamente: ${state.category}</h3>
          <p class="card-meta">Aún no contamos con esos servicios, pero próximamente lo habrá.</p>
          <p class="card-meta">También podés ofrecerlos con el formulario de abajo.</p>
          <div style="margin-top:8px;"><a class="btn-primary" href="#offerForm">Agrega tu servicio</a></div>
        </article>`
      : `
        <article class="card fade-in-up" style="padding:16px;">
          <h3 class="card-title">Sin resultados</h3>
          <p class="card-meta">Probá cambiar la búsqueda, categoría o ciudad.</p>
        </article>`;
    return;
  }

  grid.innerHTML = filtered.map(cardHTML).join("");
  grid.querySelectorAll("[data-add]").forEach(btn=>{
    btn.addEventListener("click",()=>addToCart(btn.dataset.add));
  });
}

/* ================== SIDEBAR CIUDADES ================== */
function renderCitySummary(){
  if(!cityListEl) return;
  const countByCity = {};
  SERVICES.forEach(s => s.cities.forEach(c => { countByCity[c] = (countByCity[c]||0)+1; }));
  const entries = Object.entries(countByCity).sort((a,b)=>a[0].localeCompare(b[0]));
  const total = SERVICES.length;

  cityListEl.innerHTML = [
    `<li><button type="button" class="city-link ${state.city==="Todas"?"active":""}" data-city="Todas">Todas <span class="muted">(${total})</span></button></li>`,
    ...entries.map(([city,count])=>`<li><button type="button" class="city-link ${state.city===city?"active":""}" data-city="${city}">${city} <span class="muted">(${count})</span></button></li>`)
  ].join("");
}

function setCity(city){
  state.city = city;
  if (citySelect) citySelect.value = city;
  renderGrid(); renderCitySummary();
  document.querySelector(".content")?.scrollIntoView({behavior:"smooth",block:"start"});
}

/* ================== CARRITO ================== */
function addToCart(id){
  const found = state.cart.find(i=>i.id===id);
  if(found) found.qty += 1; else state.cart.push({id, qty:1});
  updateCartUI();
}
function removeFromCart(id){ state.cart = state.cart.filter(i=>i.id!==id); updateCartUI(); }
function incQty(id){ const it = state.cart.find(i=>i.id===id); if(it) it.qty+=1; updateCartUI(); }
function decQty(id){ const it = state.cart.find(i=>i.id===id); if(!it) return; it.qty=Math.max(1,it.qty-1); updateCartUI(); }
function getSubtotal(){ return state.cart.reduce((acc,it)=>acc + (SERVICES.find(s=>s.id===it.id)?.price||0)*it.qty, 0); }

function cartItemHTML(it){
  const s = SERVICES.find(x=>x.id===it.id);
  return `
  <div class="item">
    <img src="${s.img}" alt="${s.title}">
    <div>
      <div><strong>${s.title}</strong></div>
      <div class="card-meta">${formatGs(s.price)} · ${s.duration}</div>
      <div class="qty">
        <button class="btn-icon" data-dec="${it.id}">−</button>
        <span>${it.qty}</span>
        <button class="btn-icon" data-inc="${it.id}">+</button>
      </div>
    </div>
    <div><button class="btn-icon" data-del="${it.id}">Eliminar</button></div>
  </div>`;
}

function updateCartUI(){
  cartCount.textContent = state.cart.reduce((a,i)=>a+i.qty,0);
  cartItems.innerHTML = state.cart.map(cartItemHTML).join("");
  cartItems.querySelectorAll("[data-inc]").forEach(b=>b.addEventListener("click",()=>incQty(b.dataset.inc)));
  cartItems.querySelectorAll("[data-dec]").forEach(b=>b.addEventListener("click",()=>decQty(b.dataset.dec)));
  cartItems.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>removeFromCart(b.dataset.del)));
  const sub = getSubtotal();
  subtotalEl.textContent = formatGs(sub);
  checkoutTotal.textContent = formatGs(sub);
  goCheckout.disabled = state.cart.length===0;
}

/* ================== FORM OFRECER SERVICIO ================== */
function addCategoryChipIfMissing(cat){
  if (!chipsBar) return;
  if (document.querySelector(`.chip[data-cat="${cat}"]`)) return;
  const btn = document.createElement("button");
  btn.className="chip"; btn.dataset.cat=cat; btn.textContent=cat;
  btn.addEventListener("click", ()=>{
    state.category = cat;
    document.querySelectorAll(".chip").forEach(c=>c.classList.remove("chip-active"));
    btn.classList.add("chip-active");
    renderGrid();
  });
  chipsBar.appendChild(btn);
}

function defaultImgFor(category){
  if (category==="Soporte")     return "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop";
  if (category==="Automotriz")  return "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?q=80&w=1200&auto=format&fit=crop";
  if (category==="Bienestar")   return "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1200&auto=format&fit=crop";
  return "https://images.unsplash.com/photo-1520975922203-b364b66df0d9?q=80&w=1200&auto=format&fit=crop";
}

offerForm.addEventListener("submit", async (e)=>{
  e.preventDefault();
  if (isSending) return;

  const data = new FormData(offerForm);
  const baseCat = (data.get("category")||"").toString();
  const newCat  = (data.get("newCategory")||"").toString().trim();
  const category = newCat!=="" ? newCat : baseCat;

  if (newCat!==""){
    if (newCat.length<3 || newCat.length>40 || /todos/i.test(newCat)){
      alert("Nombre de categoría inválido (3–40 caracteres y evitar 'Todos').");
      offerForm.querySelector('input[name="newCategory"]').focus();
      return;
    }
    const opt = document.createElement("option"); opt.value=newCat; opt.textContent=newCat;
    categorySelect.appendChild(opt); categorySelect.value=newCat;
    addCategoryChipIfMissing(newCat);
  }

  const payload = {
    title: data.get("title"),
    category,
    city: data.get("city"),
    price: Number(data.get("price")),
    duration: data.get("duration"),
    short: data.get("short"),
    img: defaultImgFor(category),
    submittedAt: new Date().toISOString(),
    source: location.href
  };

  // DEMO: agregar al catálogo local
  SERVICES.push({
    id:"svc-"+Math.random().toString(36).slice(2,8),
    title: payload.title, category: payload.category, cities:[payload.city],
    price: payload.price, rating:4.6, duration: payload.duration,
    img: payload.img, short: payload.short, description: payload.short
  });

  renderGrid(); renderCitySummary();
  offerForm.reset();
  if (newCat) categorySelect.value = newCat;
  alert("¡Tu servicio fue enviado para revisión! (Demo: agregado al catálogo local)");
});

/* ================== EVENTOS GLOBALES ================== */
document.addEventListener("click", (e)=>{
  const btn = e.target.closest("[data-city]");
  if (btn) setCity(btn.dataset.city);
});

searchInput.addEventListener("input", e=>{ state.query=e.target.value; renderGrid(); });

chips.forEach(chip=>{
  chip.addEventListener("click", ()=>{
    state.category = chip.dataset.cat;
    chips.forEach(c=>c.classList.remove("chip-active"));
    chip.classList.add("chip-active");
    renderGrid();
  });
});

citySelect.addEventListener("change", e=> setCity(e.target.value));

cartBtn.addEventListener("click", ()=> cartDrawer.classList.add("open"));
closeCart.addEventListener("click", ()=> cartDrawer.classList.remove("open"));
cartDrawer.addEventListener("click", (e)=>{ if(e.target===cartDrawer) cartDrawer.classList.remove("open"); });

goCheckout.addEventListener("click", ()=>{
  state.view="checkout"; cartDrawer.classList.remove("open");
  checkoutSection.classList.remove("hidden"); window.scrollTo({top:0,behavior:"smooth"});
});
backToShop.addEventListener("click", ()=>{
  state.view="catalog"; checkoutSection.classList.add("hidden");
});

/* ================== INICIALIZACIÓN ================== */
renderGrid();
updateCartUI();
renderCitySummary();
