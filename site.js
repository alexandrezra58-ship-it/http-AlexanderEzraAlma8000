// Loaded on every page: menu, sign-in status, cart count, toast messages.
import { cartCount } from "./cart.js";
import { ADMIN_EMAILS } from "./site-config.js";
import { h } from "./dom.js";

export let fb = null;
try { fb = await import("./fb.js"); } catch (e) { console.warn("Firebase not available:", e.message); }

export const isAdminUser = u => !!u && u.emailVerified === true && ADMIN_EMAILS.map(x => x.toLowerCase()).includes((u.email || "").toLowerCase());

export function toast(text) {
  let box = document.getElementById("toast");
  if (!box) { box = h("div", { id: "toast", role: "status", "aria-live": "polite" }); document.body.append(box); }
  box.textContent = text; box.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => box.classList.remove("show"), 3200);
}
export const refreshCartCount = () => { const c = document.getElementById("cartCount"); if (c) c.textContent = cartCount(); };
refreshCartCount();

const burger = document.getElementById("burger"), nav = document.getElementById("mainNav");
if (burger && nav) {
  burger.onclick = () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
}

const area = document.getElementById("authArea");
function render(user) {
  if (!area) return;
  area.textContent = "";
  if (!user) {
    area.append(h("a", { href: "signin.html" }, "Sign In"), h("a", { href: "signup.html" }, "Sign Up"));
    return;
  }
  const name = (user.displayName || user.email || "Account").split(" ")[0];
  if (isAdminUser(user)) area.append(h("a", { href: "admin.html" }, "Admin"));
  area.append(
    h("span", { class: "user-pill" }, user.photoURL ? h("img", { src: user.photoURL, alt: "" }) : null, name),
    h("a", { href: "#", onclick: async ev => { ev.preventDefault(); try { await fb.signOut(fb.auth); } catch (e) {} location.href = "index.html"; } }, "Sign Out"));
}
export const authReady = new Promise(resolve => {
  if (!fb) { render(null); resolve(null); return; }
  let first = true;
  fb.onAuthStateChanged(fb.auth, u => { render(u); if (first) { first = false; resolve(u); } });
});
