import { refreshCartCount } from "./site.js";
import { getCart, setQty, removeItem, cartTotal } from "./cart.js";
import { money } from "./data.js";
import { h, clear } from "./dom.js";
const box = document.getElementById("cartBox");
function draw() {
  clear(box); refreshCartCount();
  const items = getCart();
  if (!items.length) { box.append(h("p", { class: "empty" }, "Your cart is empty."), h("a", { class: "btn", href: "shop.html" }, "Go to the Shop")); return; }
  box.append(h("div", { class: "tablewrap" }, h("table", { class: "t" },
    h("thead", {}, h("tr", {}, ["", "Item", "Price", "Quantity", "Subtotal", ""].map(t => h("th", {}, t)))),
    h("tbody", {}, items.map(i => h("tr", {},
      h("td", {}, h("img", { class: "cartimg", src: i.img || "logo.png", alt: "" })),
      h("td", {}, i.name, i.bargainId ? h("div", { class: "sub", style: "margin:0;font-size:.85rem" }, "Negotiated price") : null),
      h("td", {}, money(i.price)),
      h("td", {}, h("span", { class: "qty" },
        h("button", { type: "button", "aria-label": "Decrease", onclick: () => { setQty(i.key, i.qty - 1); draw(); } }, "−"), String(i.qty),
        h("button", { type: "button", "aria-label": "Increase", onclick: () => { setQty(i.key, i.qty + 1); draw(); } }, "+"))),
      h("td", {}, money(i.price * i.qty)),
      h("td", {}, h("button", { class: "btn danger small", type: "button", onclick: () => { removeItem(i.key); draw(); } }, "Remove")))))
  )), h("div", { class: "total" }, "Total: " + money(cartTotal())),
  h("a", { class: "btn", href: "checkout.html" }, "Proceed to Checkout"), " ", h("a", { class: "btn light", href: "shop.html" }, "Keep Shopping"));
}
draw();
