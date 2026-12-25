import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyBeVJpZtfi1bOTfbMXX-9984q83I76BXoQ",
  authDomain: "qudrom-app.firebaseapp.com",
  projectId: "qudrom-app",
  storageBucket: "qudrom-app.firebasestorage.app",
  messagingSenderId: "152793429287",
  appId: "1:152793429287:web:5cf488c4301151e22ce502"
});
const auth = getAuth(app);
const db = getFirestore(app);
const content = collection(db, "content");

Object.assign(TEXT, {
  admin:["Msimamizi","Admin","المشرف"],
  email:["Barua pepe","Email","البريد الإلكتروني"],
  password:["Nenosiri","Password","كلمة المرور"],
  signin:["Ingia","Sign in","تسجيل الدخول"],
  signout:["Toka","Sign out","تسجيل الخروج"],
  category:["Kundi","Category","القسم"],
  yt:["Kiungo cha YouTube (si lazima)","YouTube link (optional)","رابط يوتيوب (اختياري)"],
  body:["Maandishi (si lazima)","Text (optional)","النص (اختياري)"],
  published:["Imechapishwa","Published","منشور"],
  draft:["Rasimu","Draft","مسودة"],
  save:["Hifadhi","Save","حفظ"],
  clear:["Futa fomu","Clear form","مسح النموذج"],
  edit:["Hariri","Edit","تعديل"],
  publish:["Chapisha","Publish","نشر"],
  unpublish:["Ondoa hewani","Unpublish","إلغاء النشر"],
  remove:["Futa","Delete","حذف"],
  sure:["Ufute kabisa?","Delete permanently?","هل تريد الحذف نهائياً؟"],
  saved:["Imehifadhiwa","Saved","تم الحفظ"],
  loading:["Inapakia…","Loading…","جارٍ التحميل…"],
  wrong:["Imeshindikana kuingia. Angalia barua pepe, nenosiri na mtandao.","Sign-in failed. Check your email, password and connection.","تعذر الدخول. تحقق من البريد وكلمة المرور والاتصال."],
  fail:["Imeshindikana. Angalia mtandao na ruhusa za msimamizi.","That didn’t work. Check your connection and admin permission.","تعذر التنفيذ. تحقق من الاتصال وصلاحية المشرف."]
});

let items = [], editing = null, request = 0;
const say = key => $("#msg").textContent = key ? TEXT[key][lang] : "";
const titleOf = d => d[["titleSw","titleEn","titleAr"][lang]] || d.titleSw;

async function showCategory() {
  const mine = ++request;
  const cat = location.hash.slice(1);
  $("#items").replaceChildren();
  if (!CATEGORIES.some(c => c[0] === cat)) return;
  $("#empty").hidden = false;
  $("#empty").textContent = TEXT.loading[lang];
  try {
    const snap = await getDocs(query(content, where("published", "==", true), where("category", "==", cat)));
    if (mine !== request) return;
    const docs = snap.docs.map(d => d.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    $("#empty").textContent = TEXT.empty[lang];
    $("#empty").hidden = docs.length > 0;
    $("#items").replaceChildren(...docs.map(d => {
      const box = el("article", {className: "box"});
      box.append(el("h3", {textContent: titleOf(d)}));
      if (d.youtubeId) box.append(player(d.youtubeId, titleOf(d)));
      if (d.text) box.append(el("p", {className: "text", dir: "auto", textContent: d.text}));
      return box;
    }));
  } catch (e) {
    if (mine === request) $("#empty").textContent = TEXT.fail[lang];
  }
}

function drawList() {
  $("#list").replaceChildren(...items.map(d => {
    const box = el("article", {className: "box"});
    const name = CATEGORIES.find(c => c[0] === d.category)?.[2][lang] || d.category;
    box.append(el("h3", {textContent: titleOf(d)}), el("p", {textContent: name + " (" + TEXT[d.published ? "published" : "draft"][lang] + ")"}));
    const button = (key, action) => box.append(el("button", {textContent: TEXT[key][lang], onclick: action}), " ");
    button("edit", () => {
      editing = d.id;
      $("#fCat").value = d.category;
      $("#fSw").value = d.titleSw;
      $("#fEn").value = d.titleEn;
      $("#fAr").value = d.titleAr;
      $("#fLink").value = d.youtubeId ? "https://youtu.be/" + d.youtubeId : "";
      $("#fText").value = d.text;
      $("#fPub").checked = d.published;
      $("#editor").scrollIntoView();
    });
    button(d.published ? "unpublish" : "publish", () =>
      change(() => updateDoc(doc(db, "content", d.id), {published: !d.published, updatedAt: serverTimestamp()})));
    button("remove", () => {
      if (confirm(TEXT.sure[lang])) change(async () => {
        await deleteDoc(doc(db, "content", d.id));
        if (editing === d.id) $("#editor").reset();
      });
    });
    return box;
  }));
}

async function loadAdmin() {
  if (!auth.currentUser) return;
  try {
    const snap = await getDocs(content); // the rules allow this for the admin only
    items = snap.docs.map(d => ({id: d.id, ...d.data()}));
    $("#dash").hidden = false;
    drawList();
  } catch (e) {
    $("#dash").hidden = true;
    say("fail");
    await signOut(auth);
  }
}

async function change(action) {
  say("loading");
  try { await action(); say("saved"); await loadAdmin(); }
  catch (e) { say("fail"); }
}

function view() {
  const isAdmin = location.hash === "#admin";
  $("#admin").hidden = !isAdmin;
  if (isAdmin) {
    $("#home").hidden = true;
    $("#player").replaceChildren();
  }
  const chosen = $("#fCat").value;
  $("#fCat").replaceChildren(...CATEGORIES.map(c => el("option", {value: c[0], textContent: c[2][lang]})));
  if (chosen) $("#fCat").value = chosen;
  say("");
  drawList();
  showCategory();
}

$("#login").onsubmit = async e => {
  e.preventDefault();
  say("loading");
  try {
    await signInWithEmailAndPassword(auth, $("#email").value.trim(), $("#password").value);
    $("#password").value = "";
  } catch (err) { say("wrong"); }
};
$("#logout").onclick = () => signOut(auth);
$("#editor").onreset = () => editing = null;
$("#editor").onsubmit = e => {
  e.preventDefault();
  const link = $("#fLink").value.trim();
  const id = link ? youtubeId(link) : "";
  if (link && !id) return $("#msg").textContent = TEXT.bad[lang];
  const data = {
    category: $("#fCat").value,
    titleSw: $("#fSw").value.trim(),
    titleEn: $("#fEn").value.trim(),
    titleAr: $("#fAr").value.trim(),
    youtubeId: id,
    text: $("#fText").value,
    published: $("#fPub").checked,
    updatedAt: serverTimestamp()
  };
  change(async () => {
    if (editing) await updateDoc(doc(db, "content", editing), data);
    else await addDoc(content, {...data, createdAt: serverTimestamp()});
    $("#editor").reset();
  });
};

onAuthStateChanged(auth, user => {
  $("#login").hidden = !!user;
  if (user) { say(""); loadAdmin(); }
  else {
    items = [];
    $("#dash").hidden = true;
    $("#editor").reset();
    drawList();
  }
});

addEventListener("hashchange", view);
$("#lang").addEventListener("change", view);
render();
view();
