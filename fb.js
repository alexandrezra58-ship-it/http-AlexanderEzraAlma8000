// One place for all Firebase imports. Keep your own firebase-config.js (it must export auth and db).
import { auth, db } from "./firebase-config.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export { auth, db };
