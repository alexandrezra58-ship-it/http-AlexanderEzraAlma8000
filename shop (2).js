import { fb, toast, refreshCartCount } from "./site.js";
import { loadProducts, loadCategories, money } from "./data.js";
import { addItem } from "./cart.js";
import { h, clear } from "./dom.js";

const grid = document.getElementById("grid"), tabs = document.getElementById("tabs"), search = document.getElementById("search");
const empty = document.getElementById("empty"), modal = document.getElementById("modal"), panel = document.getElementById("panel");
let products = [], cats = [], cat = "all";

function add(p) { addItem(p, 1); refreshCartCount(); toast(p.name + " added to your cart"); }

function drawTabs() {
  clear(tabs);
  [{ id: "all", label: "All Frames" }, ...cats].forEach(c =>
    tabs.append(h("button", { class: "tab" + (c.id === cat ? " active" : ""), type: "button", onclick: () => { cat = c.id; drawTabs(); drawGrid(); } }, c.label)));
}
function drawGrid() {
  clear(grid);
  const q = search.value.trim().toLowerCase();
  const list = products.filter(p => (cat === "all" || p.cat === cat) && (!q || (p.name + " " + (p.desc || "")).toLowerCase().includes(q)));
  empty.hidden = list.length > 0;
  list.forEach(p => {
    const out = p.stock === false;
    grid.append(h("div", { class: "card" },
      h("div", { class: "art" }, h("img", { src: (p.images && p.images[0]) || "logo.png", alt: p.name, loading: "lazy" }),
        h("span", { class: "badge" + (out ? " out" : "") }, out ? "Out of stock" : "In stock")),
      h("h3", {}, p.name), h("div", { class: "price" }, money(p.price)), h("p", { class: "desc" }, p.desc || ""),
      h("button", { class: "btn", type: "button", disabled: out, onclick: () => add(p) }, "Add to Cart"),
      h("a", { class: "btn light", href: "chat.html?product=" + encodeURIComponent(p.id) }, "Bargain"),
      h("button", { class: "btn light", type: "button", onclick: () => details(p) }, "View Details")));
  });
}
function details(p) {
  clear(panel);
  const imgs = (p.images && p.images.length) ? p.images : ["logo.png"];
  const main = h("img", { src: imgs[0], alt: p.name });
  const thumbs = h("div", { class: "thumbs" }, imgs.length > 1 ? imgs.map((s, i) => h("img", { src: s, alt: "Photo " + (i + 1), class: i ? "" : "on",
    onclick: ev => { main.src = s; thumbs.querySelectorAll("img").forEach(x => x.classList.remove("on")); ev.target.classList.add("on"); } })) : null);
  const out = p.stock === false, close = () => { modal.hidden = true; };
  panel.append(h("button", { class: "close", type: "button", "aria-label": "Close", onclick: close }, "×"),
    h("div", { class: "gallery" }, h("div", { class: "main" }, main), thumbs),
    h("div", {}, h("h2", {}, p.name), h("div", { class: "price", style: "color:var(--gold-dark);font-weight:700;font-size:1.3rem;margin:6px 0" }, money(p.price)),
      h("p", { class: "sub" }, p.desc || ""), h("p", {}, h("strong", {}, "Availability: "), out ? "Out of stock" : "In stock"),
      h("div", { style: "margin-top:16px;display:grid;gap:8px" },
        h("button", { class: "btn", type: "button", disabled: out, onclick: () => { add(p); close(); } }, "Add to Cart"),
        h("a", { class: "btn light", href: "chat.html?product=" + encodeURIComponent(p.id) }, "Bargain"))));
  modal.hidden = false;
}
modal.onclick = ev => { if (ev.target === modal) modal.hidden = true; };
document.addEventListener("keydown", ev => { if (ev.key === "Escape") modal.hidden = true; });
search.addEventListener("input", drawGrid);

products = await loadProducts(fb); cats = await loadCategories(fb);
drawTabs(); drawGrid();
