// ===== Туслах функцүүд =====
const fmt = n => n.toLocaleString("mn-MN") + "₮";
const $ = id => document.getElementById(id);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

let cart = load("cart", []);          // [{id, qty}]
let activeCat = "Бүгд";
let query = "";

// ===== Бүтээгдэхүүн =====
function renderCategories() {
  const cats = ["Бүгд", ...new Set(PRODUCTS.map(p => p.cat))];
  $("categories").innerHTML = cats.map(c =>
    `<button class="chip ${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}

function renderProducts() {
  const list = PRODUCTS.filter(p =>
    (activeCat === "Бүгд" || p.cat === activeCat) &&
    p.name.toLowerCase().includes(query.toLowerCase())
  );
  $("empty").classList.toggle("hidden", list.length > 0);
  $("products").innerHTML = list.map(p => `
    <div class="card">
      <div class="card-img">${p.emoji}</div>
      <div class="card-body">
        <span class="card-cat">${p.cat}</span>
        <div class="card-title">${p.name}</div>
        <div class="card-desc">${p.desc}</div>
        <div class="card-foot">
          <span class="price">${fmt(p.price)}</span>
          <button class="btn primary" data-add="${p.id}">Сагсанд нэмэх</button>
        </div>
      </div>
    </div>`).join("");
}

// ===== Сагс =====
function cartTotal() {
  return cart.reduce((s, i) => s + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0);
}

function addToCart(id) {
  const item = cart.find(i => i.id === id);
  if (item) item.qty++; else cart.push({ id, qty: 1 });
  save("cart", cart);
  renderCart();
  openCart();
}

function changeQty(id, d) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  save("cart", cart);
  renderCart();
}

function renderCart() {
  $("cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
  $("cartTotal").textContent = fmt(cartTotal());
  if (cart.length === 0) {
    $("cartItems").innerHTML = '<p class="empty">Сагс хоосон байна.</p>';
    return;
  }
  $("cartItems").innerHTML = cart.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return `
      <div class="cart-item">
        <div class="em">${p.emoji}</div>
        <div class="info">
          <div>${p.name}</div>
          <small>${fmt(p.price)}</small>
          <div class="qty">
            <button data-dec="${p.id}">−</button>
            <span>${i.qty}</span>
            <button data-inc="${p.id}">+</button>
          </div>
        </div>
        <strong>${fmt(p.price * i.qty)}</strong>
      </div>`;
  }).join("");
}

function openCart() {
  $("cartPanel").classList.add("open");
  $("overlay").classList.remove("hidden");
}
function closeCart() {
  $("cartPanel").classList.remove("open");
  $("overlay").classList.add("hidden");
}

// ===== Захиалга =====
function openCheckout() {
  if (cart.length === 0) { alert("Сагс хоосон байна!"); return; }
  closeCart();
  const d = new Date(); d.setDate(d.getDate() + 1);
  const dateInput = document.querySelector('[name="date"]');
  dateInput.min = d.toISOString().split("T")[0];
  $("checkoutTotal").textContent = fmt(cartTotal() + DELIVERY_FEE);
  $("formError").textContent = "";
  $("checkoutModal").classList.remove("hidden");
}

function submitOrder(e) {
  e.preventDefault();
  const f = e.target;
  const name = f.name.value.trim();
  const phone = f.phone.value.trim();
  const address = f.address.value.trim();
  const date = f.date.value;

  if (!name || !phone || !address || !date) {
    $("formError").textContent = "Шаардлагатай талбаруудыг бөглөнө үү.";
    return;
  }
  if (!/^[0-9]{8}$/.test(phone)) {
    $("formError").textContent = "Утасны дугаар 8 оронтой тоо байх ёстой.";
    return;
  }

  const orders = load("orders", []);
  const id = "ORD-" + String(orders.length + 1).padStart(4, "0");
  orders.push({
    id,
    createdAt: new Date().toISOString(),
    customer: { name, phone, address },
    deliveryDate: date,
    note: f.note.value.trim(),
    payment: f.payment.value,
    items: cart.map(i => {
      const p = PRODUCTS.find(x => x.id === i.id);
      return { id: p.id, name: p.name, price: p.price, qty: i.qty };
    }),
    total: cartTotal() + DELIVERY_FEE,
    status: "Шинэ"
  });
  save("orders", orders);

  cart = [];
  save("cart", cart);
  renderCart();
  f.reset();
  $("checkoutModal").classList.add("hidden");
  $("orderId").textContent = id;
  $("successModal").classList.remove("hidden");
}

// ===== Event-үүд =====
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.add) addToCart(+t.dataset.add);
  if (t.dataset.inc) changeQty(+t.dataset.inc, 1);
  if (t.dataset.dec) changeQty(+t.dataset.dec, -1);
  if (t.dataset.cat) { activeCat = t.dataset.cat; renderCategories(); renderProducts(); }
});
$("search").addEventListener("input", e => { query = e.target.value; renderProducts(); });
$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
$("checkoutBtn").addEventListener("click", openCheckout);
$("closeCheckout").addEventListener("click", () => $("checkoutModal").classList.add("hidden"));
$("closeSuccess").addEventListener("click", () => $("successModal").classList.add("hidden"));
$("orderForm").addEventListener("submit", submitOrder);

renderCategories();
renderProducts();
renderCart();
