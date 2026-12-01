/* CHAMO TEA store settings — update sample products and prices here */
const STORE = {
  whatsapp: "94758812097", // Sri Lanka country code +94; local 0758812097
  currency: "LKR",
  bankDetails: "Please contact CHAMO TEA on WhatsApp for bank transfer details."
};

const PRODUCTS = [
  {id:1,name:"Classic Ceylon Black Tea",category:"black",tag:"Customer favourite",description:"A rich, full-bodied cup with a beautiful traditional character.",image:"https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=85",prices:{"100g":450,"250g":1050,"500g":1950,"1kg":3700}},
  {id:2,name:"Golden Breakfast Tea",category:"black",tag:"Everyday classic",description:"A satisfying, bright brew to make your mornings special.",image:"https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=85",prices:{"100g":500,"250g":1150,"500g":2150,"1kg":4100}},
  {id:3,name:"Pure Green Tea",category:"green",tag:"Fresh & light",description:"A delicate cup with a clean aroma and gentle finish.",image:"https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=900&q=85",prices:{"100g":650,"250g":1500,"500g":2850,"1kg":5500}},
  {id:4,name:"Ceylon Tea Leaves",category:"black",tag:"Tea garden pick",description:"A comforting daily tea with the familiar taste of home.",image:"https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=900&q=85",prices:{"100g":400,"250g":950,"500g":1800,"1kg":3450}},
  {id:5,name:"Premium Earl Grey",category:"special",tag:"Special blend",description:"A fragrant tea experience with a bright, citrusy character.",image:"https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=85",prices:{"100g":750,"250g":1750,"500g":3350,"1kg":6500}},
  {id:6,name:"Chamo Signature Blend",category:"special",tag:"CHAMO selection",description:"A special house selection for your favourite tea moments.",image:"https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85",prices:{"100g":600,"250g":1400,"500g":2650,"1kg":5100}}
];

const money = amount => `${STORE.currency} ${Number(amount).toLocaleString("en-LK")}`;
const getCart = () => { try { return JSON.parse(localStorage.getItem("chamoTeaCart")) || []; } catch { return []; } };
let cart = getCart();
let activeFilter = "all";
const $ = id => document.getElementById(id);

function saveCart(){ localStorage.setItem("chamoTeaCart",JSON.stringify(cart)); renderCart(); }
function selectedWeight(card){ return card.querySelector(".weight-select").value; }

function renderProducts(){
  const query = $("productSearch").value.trim().toLowerCase();
  const filtered = PRODUCTS.filter(p => (activeFilter==="all" || p.category===activeFilter) && (p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)));
  $("productGrid").innerHTML = filtered.length ? filtered.map(p => `
    <article class="product-card">
      <div class="product-photo"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.tag}</span></div>
      <div class="product-info"><h3>${p.name}</h3><p>${p.description}</p>
        <div class="product-bottom"><span class="price" id="price-${p.id}">${money(p.prices["100g"])}</span><span class="price-unit">/ 100g</span></div>
        <select class="weight-select" aria-label="Choose weight for ${p.name}" data-product="${p.id}">
          ${Object.entries(p.prices).map(([w,v])=>`<option value="${w}">${w} — ${money(v)}</option>`).join("")}
        </select>
        <button class="add-button" data-add="${p.id}">ADD TO CART +</button>
      </div>
    </article>`).join("") : `<p class="empty-cart">No tea found. Try another search.</p>`;
  document.querySelectorAll(".weight-select").forEach(sel => sel.addEventListener("change",e=>{
    const p=PRODUCTS.find(x=>x.id===Number(e.target.dataset.product));
    $("price-"+p.id).textContent=money(p.prices[e.target.value]);
    e.target.closest(".product-info").querySelector(".price-unit").textContent="/ "+e.target.value;
  }));
  document.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>{
    const card=btn.closest(".product-card"), p=PRODUCTS.find(x=>x.id===Number(btn.dataset.add)), weight=selectedWeight(card);
    const existing=cart.find(x=>x.id===p.id && x.weight===weight);
    if(existing) existing.qty++; else cart.push({id:p.id,weight,qty:1});
    saveCart(); showToast(`${p.name} added to your cart`);
  }));
}
function productPrice(item){return PRODUCTS.find(p=>p.id===item.id).prices[item.weight];}
function renderCart(){
  const count=cart.reduce((n,x)=>n+x.qty,0), total=cart.reduce((n,x)=>n+productPrice(x)*x.qty,0);
  $("cartCount").textContent=count; $("cartSubtotal").textContent=money(total); $("checkoutTotal").textContent=money(total);
  $("cartItems").innerHTML=cart.length ? cart.map((item,index)=>{
    const p=PRODUCTS.find(x=>x.id===item.id);
    return `<div class="cart-item"><img src="${p.image}" alt=""><div><h3>${p.name}</h3><small>${item.weight} · ${money(productPrice(item))}</small><div class="qty-control"><button data-qty="${index}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${index}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${index}">Remove</button></div>`;
  }).join("") : `<div class="empty-cart">Your cart is waiting for something lovely.<br>Explore our tea collection to get started.</div>`;
  document.querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.qty);cart[i].qty+=Number(b.dataset.change);if(cart[i].qty<1)cart.splice(i,1);saveCart();}));
  document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart.splice(Number(b.dataset.remove),1);saveCart();}));
}
function openCart(){ $("cartDrawer").classList.add("open");$("drawerBackdrop").classList.add("show");$("cartDrawer").setAttribute("aria-hidden","false"); }
function closeCart(){ $("cartDrawer").classList.remove("open");$("drawerBackdrop").classList.remove("show");$("cartDrawer").setAttribute("aria-hidden","true"); }
function openCheckout(){
  if(!cart.length){showToast("Your cart is empty");return;}
  closeCart();$("checkoutBackdrop").classList.add("show");document.body.style.overflow="hidden";
}
function closeCheckout(){$("checkoutBackdrop").classList.remove("show");document.body.style.overflow="";}
function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove("show"),2400);}

$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
$("productSearch").addEventListener("input",renderProducts);
$("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("drawerBackdrop").addEventListener("click",closeCart);
$("checkoutButton").addEventListener("click",openCheckout);$("closeCheckout").addEventListener("click",closeCheckout);
$("checkoutBackdrop").addEventListener("click",e=>{if(e.target===$("checkoutBackdrop"))closeCheckout();});
$("menuToggle").addEventListener("click",()=>{const nav=$("mainNav"),open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");}));

$("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();if(!cart.length){closeCheckout();showToast("Your cart is empty");return;}
  const data=new FormData(e.target), total=cart.reduce((n,x)=>n+productPrice(x)*x.qty,0);
  const lines=cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return `• ${p.name} — ${item.weight} × ${item.qty} = ${money(productPrice(item)*item.qty)}`;}).join("\n");
  const message=[
    "🌿 *NEW ORDER — CHAMO TEA*","",
    `*Customer:* ${data.get("name")}`,`*Phone:* ${data.get("phone")}`,
    data.get("email")?`*Email:* ${data.get("email")}`:null,
    `*Address:* ${data.get("address")}`,`*City:* ${data.get("city")}`,"",
    "*Order items:*",lines,"",`*Total:* ${money(total)}`,
    `*Payment:* ${data.get("payment")}`,
    data.get("payment")==="Bank Transfer"?`*Bank details:* ${STORE.bankDetails}`:null,
    "","Please confirm my order. Thank you!"
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`,"_blank","noopener");
  cart=[];saveCart();e.target.reset();closeCheckout();showToast("WhatsApp opened — please send your order message.");
});
$("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
