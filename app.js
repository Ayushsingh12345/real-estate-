const cfg = window.NIVAS_CONFIG || {};
const hasDb = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY;
const db = hasDb ? supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

// Demo data: Supabase connect hone tak ye dikhega.
const DEMO = [
  {id:"1",title:"3 BHK with park view",city:"Noida",locality:"Sector 150",type:"Apartment",bedrooms:3,bathrooms:3,area_sqft:1650,price:14500000,image_url:"https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",is_featured:true},
  {id:"2",title:"Corner villa with garden",city:"Pune",locality:"Hinjewadi",type:"Villa",bedrooms:4,bathrooms:4,area_sqft:3200,price:38500000,image_url:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",is_featured:false},
  {id:"3",title:"2 BHK near metro",city:"Gurugram",locality:"Sector 82",type:"Apartment",bedrooms:2,bathrooms:2,area_sqft:1120,price:7800000,image_url:"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",is_featured:false},
  {id:"4",title:"East-facing residential plot",city:"Jaipur",locality:"Mansarovar",type:"Plot",bedrooms:0,bathrooms:0,area_sqft:2400,price:9600000,image_url:"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",is_featured:false}
];

let all = [];
const $ = s => document.querySelector(s);

const inr = n => n >= 1e7 ? `₹${(n/1e7).toFixed(2).replace(/\.?0+$/,"")} Cr` : `₹${(n/1e5).toFixed(0)} Lakh`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function card(p){
  const beds = p.bedrooms ? `<span>${p.bedrooms} Bed</span><span>${p.bathrooms} Bath</span>` : `<span>${esc(p.type)}</span>`;
  const img = p.image_url ? `style="background-image:url('${esc(p.image_url)}')"` : "";
  return `<article class="card">
    <div class="photo" ${img}>${p.is_featured ? '<span class="tag">Featured</span>' : ""}</div>
    <div class="card-body">
      <div class="price">${inr(p.price)}</div>
      <h3>${esc(p.title)}</h3>
      <div class="loc">${esc(p.locality)}, ${esc(p.city)}</div>
      <div class="specs">${beds}<span>${p.area_sqft} sq ft</span></div>
      <a class="btn" href="#contact" data-id="${esc(p.id)}" data-title="${esc(p.title)}">Ask about this home</a>
    </div></article>`;
}

function render(){
  const city = $("#f-city").value.trim().toLowerCase();
  const type = $("#f-type").value;
  const bhk = +$("#f-bhk").value || 0;
  const max = +$("#f-budget").value || Infinity;
  const list = all.filter(p =>
    (!city || `${p.city} ${p.locality}`.toLowerCase().includes(city)) &&
    (!type || p.type === type) && p.bedrooms >= bhk && p.price <= max);
  $("#count").textContent = list.length ? `${list.length} homes found` : "";
  $("#grid").innerHTML = list.length ? list.map(card).join("")
    : `<div class="empty">No homes match these filters. Try a wider budget or another city.</div>`;
}

async function load(){
  if (!db) { all = DEMO; return render(); }
  const { data, error } = await db.from("properties").select("*").eq("is_active", true).order("is_featured",{ascending:false}).order("created_at",{ascending:false});
  if (error) { console.error(error); all = DEMO; } else { all = data; }
  render();
}

$("#filters").addEventListener("submit", e => { e.preventDefault(); render(); });
$("#filters").addEventListener("input", render);

$("#grid").addEventListener("click", e => {
  const a = e.target.closest("a[data-id]"); if (!a) return;
  const f = $("#lead-form");
  f.property_id.value = a.dataset.id;
  f.message.value = `I’m interested in: ${a.dataset.title}`;
});

$("#lead-form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, msg = $("#form-msg"), btn = f.querySelector("button");
  const isUuid = /^[0-9a-f-]{36}$/i.test(f.property_id.value);
  const row = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim() || null,
                message: f.message.value.trim() || null, property_id: isUuid ? f.property_id.value : null };
  msg.className = "form-msg"; msg.textContent = "";
  if (!db) { msg.className = "form-msg err"; msg.textContent = "Supabase abhi connect nahi hai. js/config.js me keys daalo."; return; }
  btn.disabled = true;
  const { error } = await db.from("leads").insert(row);
  btn.disabled = false;
  if (error) { msg.className = "form-msg err"; msg.textContent = "Request send nahi hui. Please dobara try karo."; console.error(error); return; }
  f.reset(); msg.className = "form-msg ok"; msg.textContent = "Thanks! Hum aapko ek working day me call karenge.";
});

$("#yr").textContent = new Date().getFullYear();
load();
