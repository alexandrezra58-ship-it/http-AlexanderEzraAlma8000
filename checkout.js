import { fb, authReady, toast, refreshCartCount } from "./site.js";
import { PAYSTACK_PUBLIC_KEY } from "./site-config.js";
import { getCart, cartTotal, clearCart } from "./cart.js";
import { money } from "./data.js";
import { h, clear } from "./dom.js";

const box = document.getElementById("checkoutBox");
const user = await authReady;
const items = getCart();

function loadPaystack() {
  return new Promise((ok, no) => {
    if (window.PaystackPop) return ok();
    const s = document.createElement("script"); s.src = "https://js.paystack.co/v1/inline.js"; s.onload = ok; s.onerror = no; document.head.append(s);
  });
}

if (!items.length) {
  box.append(h("p", { class: "empty" }, "Your cart is empty."), h("a", { class: "btn", href: "shop.html" }, "Go to the Shop"));
} else if (!fb || !user) {
  box.append(h("div", { class: "note" }, "Please ", h("a", { class: "lnk", href: "signin.html" }, "sign in"), " or ",
    h("a", { class: "lnk", href: "signup.html" }, "create an account"), " to place your order. Your cart will be waiting."));
} else {
  const f = (id, label, attrs) => [h("label", { for: id }, label), h("input", { id, ...attrs })];
  const msg = h("div", { class: "msg", role: "alert" });
  const pay = h("select", { id: "pay" },
    h("option", { value: "momo" }, "Mobile Money (MTN, Vodafone, AirtelTigo)"), h("option", { value: "card" }, "Card payment"),
    h("option", { value: "cod" }, "Pay on delivery"));
  const btn = h("button", { class: "btn", type: "submit" }, "Place Order");
  const form = h("form", { class: "form", novalidate: true },
    f("cname", "Customer name", { value: user.displayName || "", autocomplete: "name" }),
    f("cphone", "Contact number", { type: "tel", autocomplete: "tel", placeholder: "0501234567" }),
    h("label", { for: "addr" }, "Delivery address"), h("textarea", { id: "addr", rows: 3, autocomplete: "street-address" }),
    h("label", { for: "pay" }, "Payment method"), pay, btn, msg);
  const summary = h("div", { class: "note" }, h("strong", {}, "Your order"),
    items.map(i => h("div", {}, i.name + " × " + i.qty + " — " + money(i.price * i.qty))),
    h("div", { class: "total" }, "Total: " + money(cartTotal())));
  box.append(summary, form);

  form.addEventListener("submit", async ev => {
    ev.preventDefault(); msg.textContent = ""; msg.className = "msg";
    const name = form.cname.value.trim(), phone = form.cphone.value.trim(), address = form.addr.value.trim(), method = pay.value;
    if (name.length < 2) return (msg.textContent = "Please type your name.");
    if (phone.replace(/\D/g, "").length < 9) return (msg.textContent = "Please type a valid contact number.");
    if (address.length < 5) return (msg.textContent = "Please type your delivery address.");
    btn.disabled = true;
    const total = cartTotal();
    const online = method !== "cod" && !!PAYSTACK_PUBLIC_KEY;
    try {
      const ref = await fb.addDoc(fb.collection(fb.db, "orders"), {
        uid: user.uid, email: user.email || "", name, phone, address, paymentMethod: method, total,
        items: items.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, bargainId: i.bargainId || "" })),
        status: "pending", paymentStatus: method === "cod" ? "pay-on-delivery" : online ? "awaiting-payment" : "awaiting-instructions",
        createdAt: fb.serverTimestamp()
      });
      const done = extra => {
        clearCart(); refreshCartCount(); clear(box);
        box.append(h("div", { class: "note" }, h("h2", {}, "Thank you, " + name.split(" ")[0] + "!"),
          h("p", {}, "Your order ", h("strong", {}, ref.id.slice(0, 8).toUpperCase()), " has been received. Total: " + money(total) + "."),
          h("p", {}, extra), h("p", { style: "margin-top:14px" }, h("a", { class: "btn", href: "shop.html" }, "Continue Shopping"))));
      };
      if (online) {
        await loadPaystack();
        window.PaystackPop.setup({
          key: PAYSTACK_PUBLIC_KEY, email: user.email, amount: Math.round(total * 100), currency: "GHS", ref: "FH" + Date.now(),
          callback: r => { fb.updateDoc(ref, { paymentRef: r.reference, paymentStatus: "paid-unverified" }).catch(() => {}); done("Payment received. We will confirm your delivery shortly."); },
          onClose: () => { btn.disabled = false; toast("Payment window closed. Your order is saved. Tap Place Order to pay."); }
        }).openIframe();
      } else if (method === "cod") done("You will pay when your order is delivered. We will call you to confirm delivery.");
      else done("We will contact you shortly with payment instructions and to confirm delivery.");
    } catch (e) { console.warn(e); msg.textContent = "Could not place your order. Please check your internet and try again."; btn.disabled = false; }
  });
}
