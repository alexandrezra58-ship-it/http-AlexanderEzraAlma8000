export const money = n => "GH₵" + Number(n).toLocaleString("en-GH", { maximumFractionDigits: 2 });
export const DEFAULT_CATEGORIES = [
  { id: "photo", label: "Photo Frames" }, { id: "wall", label: "Wall Art Frames" }, { id: "canvas", label: "Canvas Prints" }
];
export const DEFAULT_PRODUCTS = [
  { id: "p1", name: "Tabletop Photo Frame Set", cat: "photo", price: 250, stock: true, images: ["frames-table.jpg"],
    desc: "An elegant set of photo frames in different sizes, ideal for tables, shelves and mantels." },
  { id: "p2", name: "Rustic Blue & Wood Framed Art", cat: "wall", price: 320, stock: true, images: ["framed-art.jpg"],
    desc: "A statement wall piece with a hand-finished blue and wood frame that suits any living room." },
  { id: "p3", name: "Family Canvas Photo Print", cat: "canvas", price: 180, stock: true, images: ["canvas-print.jpg"],
    desc: "Turn your favourite family photo into a ready-to-hang canvas print." }
];
export async function loadProducts(fb) {
  try {
    const snap = await fb.getDocs(fb.collection(fb.db, "products"));
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (list.length) return list.sort((a, b) => ((a.createdAt && a.createdAt.seconds) || 0) - ((b.createdAt && b.createdAt.seconds) || 0));
  } catch (e) { console.warn("Using sample products:", e.code || e.message); }
  return DEFAULT_PRODUCTS;
}
export async function loadSetting(fb, name) {
  try { const s = await fb.getDoc(fb.doc(fb.db, "settings", name)); if (s.exists()) return s.data(); } catch (e) {}
  return null;
}
export async function loadCategories(fb) {
  const s = fb ? await loadSetting(fb, "categories") : null;
  return s && Array.isArray(s.list) && s.list.length ? s.list : DEFAULT_CATEGORIES;
}
