import { fb, authReady, toast, refreshCartCount } from "./site.js";
import { loadProducts, money } from "./data.js";
import { addItem } from "./cart.js";
import { h, clear } from "./dom.js";

const form = document.getElementById("chatForm"), select = document.getElementById("product"), offerEl = document.getElementById("offer");
const msgEl = document.getElementById("message"), statusEl = document.getElementById("status"), history = document.getElementById("history");
const needSignin = document.getElementById("needSignin"), sendBtn = document.getElementById("sendBtn");
const products = await loadProducts(fb);
products.forEach(p => select.append(h("option", { value: p.id }, p.name + " — " + money(p.price))));
const wanted = new URLSearchParams(location.search).get("product");
if (wanted && products.some(p => p.id === wanted)) select.value = wanted;
const user = await authReady;
const find = id => products.find(p => p.id === id);

if (!fb || !user) { needSignin.hidden = false; }
else {
  form.hidden = false;
  let loaded = false;
  const q = fb.query(fb.collection(fb.db, "bargains"), fb.where("uid", "==", user.uid));
  fb.onSnapshot(q, snap => {
    if (loaded) snap.docChanges().forEach(c => { if (c.type === "modified") { const d = c.doc.data(); if (d.status !== "pending") toast("Frame House replied to your offer on " + d.productName); } });
    loaded = true;
    const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => ((a.createdAt && a.createdAt.seconds) || 9e15) - ((b.createdAt && b.createdAt.seconds) || 9e15));
    draw(docs);
  }, e => { statusEl.textContent = "Could not load your offers. Please try again later."; console.warn(e.code); });

  function reply(d) {
    if (d.status === "accepted") {
      const p = find(d.productId);
      return h("div", { class: "bubble shop" }, "Deal! We accept " + money(d.agreedPrice) + " for " + d.productName + "." + (d.adminNote ? "\n" + d.adminNote : ""), h("br"),
        h("button", { class: "btn small", type: "button", onclick: () => {
          addItem(p || { id: d.productId, name: d.productName, images: [] }, 1, { price: d.agreedPrice, bargainId: d.id }); refreshCartCount(); toast("Added at your agreed price"); } }, "Buy at " + money(d.agreedPrice)));
    }
    if (d.status === "rejected") return h("div", { class: "bubble shop" }, "Sorry, we can't accept that offer." + (d.adminNote ? "\n" + d.adminNote : "") + "\nYou are welcome to send a new offer.");
    if (d.status === "countered") return h("div", { class: "bubble shop" }, "Thank you for your offer. We can do " + money(d.counterPrice) + " for " + d.productName + "." + (d.adminNote ? "\n" + d.adminNote : ""), h("br"),
      h("button", { class: "btn small", type: "button", onclick: async () => {
        try { await fb.updateDoc(fb.doc(fb.db, "bargains", d.id), { status: "accepted", agreedPrice: d.counterPrice }); } catch (e) { toast("Could not accept. Please try again."); } } }, "Accept " + money(d.counterPrice)));
    return h("div", { class: "bubble shop" }, "Thank you! We have your offer and will reply soon.");
  }
  function draw(docs) {
    clear(history);
    docs.forEach(d => history.append(
      h("div", { class: "bubble me" }, d.productName + "\nOffer: " + money(d.offer) + (d.message ? "\n" + d.message : "")), reply(d)));
  }

  form.addEventListener("submit", async ev => {
    ev.preventDefault(); statusEl.textContent = ""; statusEl.className = "msg";
    const p = find(select.value), offer = Number(offerEl.value), text = msgEl.value.trim();
    if (!p) return (statusEl.textContent = "Please choose a product.");
    if (!(offer > 0)) return (statusEl.textContent = "Type your offer as a number, for example 100.");
    sendBtn.disabled = true;
    try {
      await fb.addDoc(fb.collection(fb.db, "bargains"), { uid: user.uid, name: user.displayName || "", email: user.email || "",
        productId: p.id, productName: p.name, listPrice: p.price, offer, message: text, status: "pending", createdAt: fb.serverTimestamp() });
      msgEl.value = ""; offerEl.value = ""; statusEl.className = "msg ok"; statusEl.textContent = "Offer sent.";
    } catch (e) { statusEl.textContent = "Could not send your offer. Please try again."; console.warn(e.code || e.message); }
    sendBtn.disabled = false;
  });
}
