const KEY = "fh_cart2";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
const write = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} };
export const getCart = read;
export function addItem(p, qty = 1, extra = {}) {
  const l = read(), key = p.id + "|" + (extra.bargainId || "");
  const f = l.find(i => i.key === key);
  if (f) f.qty += qty;
  else l.push({ key, id: p.id, name: p.name, price: extra.price != null ? extra.price : p.price,
    img: (p.images && p.images[0]) || "", qty, bargainId: extra.bargainId || "" });
  write(l);
}
export function setQty(key, q) { const l = read(), i = l.find(x => x.key === key); if (!i) return; i.qty = Math.max(1, Math.min(99, q)); write(l); }
export const removeItem = key => write(read().filter(i => i.key !== key));
export const clearCart = () => write([]);
export const cartCount = () => read().reduce((s, i) => s + i.qty, 0);
export const cartTotal = () => read().reduce((s, i) => s + i.qty * i.price, 0);
