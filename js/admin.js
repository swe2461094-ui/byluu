const ADMIN_PASSWORD = "admin123"; // Өөрчилж болно
const STATUSES = ["Шинэ", "Бэлтгэж байна", "Хүргэлтэнд", "Хүргэгдсэн", "Цуцлагдсан"];
const STATUS_CLASS = {
  "Шинэ": "st-new", "Бэлтгэж байна": "st-making", "Хүргэлтэнд": "st-delivery",
  "Хүргэгдсэн": "st-done", "Цуцлагдсан": "st-cancel"
};

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString("mn-MN") + "₮";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function getOrders() {
  try { return JSON.parse(localStorage.getItem("orders")) || []; }
  catch { return []; }
}
function setOrders(o) { localStorage.setItem("orders", JSON.stringify(o)); }

function showDash() {
  $("loginView").classList.add("hidden");
  $("dashView").classList.remove("hidden");
  $("logout").classList.remove("hidden");
  render();
}

function render() {
  const all = getOrders();
  const filter = $("filterStatus").value;
  const list = all.filter(o => filter === "Бүгд" || o.status === filter).slice().reverse();

  $("sTotal").textContent = all.length;
  $("sNew").textContent = all.filter(o => o.status === "Шинэ").length;
  $("sDone").textContent = all.filter(o => o.status === "Хүргэгдсэн").length;
  $("sRevenue").textContent = fmt(all.filter(o => o.status !== "Цуцлагдсан").reduce((s, o) => s + o.total, 0));

  $("noOrders").classList.toggle("hidden", list.length > 0);
  $("ordersBody").innerHTML = list.map(o => `
    <tr>
      <td><strong>${esc(o.id)}</strong><br><small>${new Date(o.createdAt).toLocaleString("mn-MN")}</small></td>
      <td>${esc(o.customer.name)}<br>${esc(o.customer.phone)}<br><small>${esc(o.customer.address)}</small></td>
      <td>${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join("<br>")}
        ${o.note ? `<br><small>📝 ${esc(o.note)}</small>` : ""}</td>
      <td>${esc(o.deliveryDate)}<br><small>${esc(o.payment)}</small></td>
      <td>${fmt(o.total)}</td>
      <td>
        <span class="badge ${STATUS_CLASS[o.status]}">${esc(o.status)}</span><br>
        <select data-status="${esc(o.id)}">
          ${STATUSES.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td><button class="btn danger" data-del="${esc(o.id)}">Устгах</button></td>
    </tr>`).join("");
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  if ($("password").value === ADMIN_PASSWORD) {
    sessionStorage.setItem("admin", "1");
    showDash();
  } else {
    $("loginError").textContent = "Нууц үг буруу байна.";
  }
});

$("logout").addEventListener("click", () => {
  sessionStorage.removeItem("admin");
  location.reload();
});

$("filterStatus").addEventListener("change", render);

document.addEventListener("change", e => {
  if (e.target.dataset.status) {
    const orders = getOrders();
    const o = orders.find(x => x.id === e.target.dataset.status);
    if (o) { o.status = e.target.value; setOrders(orders); render(); }
  }
});

document.addEventListener("click", e => {
  if (e.target.dataset.del && confirm("Энэ захиалгыг устгах уу?")) {
    setOrders(getOrders().filter(o => o.id !== e.target.dataset.del));
    render();
  }
});

if (sessionStorage.getItem("admin") === "1") showDash();
