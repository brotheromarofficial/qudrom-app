// Add your featured videos here, e.g. {id:"11-character YouTube ID", title:"Title"}
const FEATURED_VIDEOS = [];

const CATEGORIES = [
  ["mawaidha","🎙️",["Mawaidha","Sermons","المواعظ"]],
  ["qaswida","🥁",["Qaswida","Qaswida","القصائد"]],
  ["nasheed","🎵",["Nasheed","Nasheed","الأناشيد"]],
  ["barzanji","📖",["Maulid Barzanji","Maulid Barzanji","مولد البرزنجي"]],
  ["durar","✨",["Sumtu Durar","Simtud Durar","سمط الدرر"]],
  ["dua","🤲",["Dua","Dua","الأدعية"]]
];
const LANGS = ["sw","en","ar"];
const TEXT = {
  welcome:["Karibu QUDROM","Welcome to QUDROM","أهلاً بكم في قدروم"],
  tagline:["Mawaidha, qaswida na dua mahali pamoja","Sermons, qaswida and dua in one place","مواعظ وقصائد وأدعية في مكان واحد"],
  categories:["Makundi","Categories","الأقسام"],
  featured:["Video maalum","Featured videos","فيديوهات مختارة"],
  none:["Hakuna video maalum bado.","No featured videos yet.","لا توجد فيديوهات مختارة بعد."],
  test:["Jaribu video: bandika kiungo cha YouTube","Try a video: paste a YouTube link","جرّب فيديو: الصق رابط يوتيوب"],
  play:["Cheza","Play","تشغيل"],
  bad:["Kiungo si sahihi. Nakili kiungo kamili cha YouTube.","That link didn’t work. Copy the full YouTube link.","الرابط غير صحيح. انسخ رابط يوتيوب كاملاً."],
  home:["Mwanzo","Home","الرئيسية"],
  back:["Rudi mwanzo","Back to home","العودة للرئيسية"],
  empty:["Maudhui bado hayajaongezwa.","No content has been added yet.","لم يُضف أي محتوى بعد."]
};

const $ = s => document.querySelector(s);
let lang = 0;
try { lang = Math.max(0, LANGS.indexOf(localStorage.getItem("lang"))); } catch (e) {}

function el(tag, props = {}) { return Object.assign(document.createElement(tag), props); }

function player(id, title) {
  const f = el("iframe", {title, allowFullscreen: true});
  f.allow = "encrypted-media; picture-in-picture; fullscreen";
  f.referrerPolicy = "strict-origin-when-cross-origin";
  f.src = "https://www.youtube-nocookie.com/embed/" + id + "?playsinline=1";
  return f;
}

function youtubeId(link) {
  const m = link.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  return m && m[1];
}

function closeMenu() { $("#menu").hidden = $("#shade").hidden = true; }

function route() {
  const cat = CATEGORIES.find(c => "#" + c[0] === location.hash);
  $("#home").hidden = !!cat;
  $("#category").hidden = !cat;
  if (cat) {
    $("#catTitle").textContent = cat[2][lang];
    $("#player").replaceChildren(); // stop the video
  }
  closeMenu();
  scrollTo(0, 0);
}

function render() {
  document.documentElement.lang = LANGS[lang];
  document.documentElement.dir = lang === 2 ? "rtl" : "ltr";
  $("#lang").value = LANGS[lang];
  document.querySelectorAll("[data-t]").forEach(n => n.textContent = TEXT[n.dataset.t][lang]);
  $("#error").textContent = "";

  $("#cards").replaceChildren(...CATEGORIES.map(([id, icon, names]) => {
    const a = el("a", {href: "#" + id});
    a.append(el("span", {textContent: icon}), names[lang]);
    return a;
  }));
  $("#menu").replaceChildren(
    el("a", {href: "#", textContent: TEXT.home[lang]}),
    ...CATEGORIES.map(c => el("a", {href: "#" + c[0], textContent: c[2][lang]}))
  );
  $("#videos").replaceChildren(...(FEATURED_VIDEOS.length
    ? FEATURED_VIDEOS.map(v => player(v.id, v.title))
    : [el("p", {textContent: TEXT.none[lang]})]));
  route();
}

$("#menuBtn").onclick = () => $("#menu").hidden = $("#shade").hidden = false;
$("#shade").onclick = closeMenu;
$("#menu").onclick = closeMenu;
$("#lang").onchange = e => {
  lang = LANGS.indexOf(e.target.value);
  try { localStorage.setItem("lang", e.target.value); } catch (err) {}
  render();
};
$("#play").onclick = () => {
  const id = youtubeId($("#link").value);
  $("#error").textContent = id ? "" : TEXT.bad[lang];
  $("#player").replaceChildren(...(id ? [player(id, "YouTube")] : []));
};
addEventListener("hashchange", route);
render();
