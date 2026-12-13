import { fb } from "./site.js";
import { loadSetting } from "./data.js";
import { DEFAULT_CONTACT, WHATSAPP_NUMBER } from "./site-config.js";
const c = { ...DEFAULT_CONTACT, whatsapp: WHATSAPP_NUMBER, ...((fb && await loadSetting(fb, "contact")) || {}) };
const $ = id => document.getElementById(id);
$("phoneLink").textContent = c.phone; $("phoneLink").href = "tel:" + c.phone.replace(/\s/g, "");
$("emailLink").textContent = c.email; $("emailLink").href = "mailto:" + c.email;
$("hours").textContent = c.hours;
if (c.whatsapp) { $("wa").hidden = false; $("wa").href = "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent("Hello Frame House, I have a question."); }

const form = $("enq"), msg = $("msg"), send = $("send");
form.addEventListener("submit", async ev => {
  ev.preventDefault(); msg.className = "msg"; msg.textContent = "";
  const name = $("name").value.trim(), email = $("email").value.trim(), phone = $("phone").value.trim(), text = $("text").value.trim();
  if (name.length < 2) return (msg.textContent = "Please type your name.");
  if (!/^\S+@\S+\.\S+$/.test(email)) return (msg.textContent = "Please type a valid email address.");
  if (text.length < 5) return (msg.textContent = "Please type your message.");
  if (!fb) return (msg.textContent = "Messages are not available right now. Please call or email us.");
  send.disabled = true;
  try {
    await fb.addDoc(fb.collection(fb.db, "enquiries"), { name, email, phone, message: text, createdAt: fb.serverTimestamp() });
    form.reset(); msg.className = "msg ok"; msg.textContent = "Thank you! Your message has been sent. We will reply soon.";
  } catch (e) { msg.textContent = "Could not send your message. Please call or email us."; console.warn(e.code || e.message); }
  send.disabled = false;
});
