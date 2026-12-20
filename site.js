/* ===== EDIT THIS BLOCK ONLY ===== */
const SITE = {
  url: "https://singhraul.github.io/RichHabitsDaily",   // your final site address
  facebook: "https://www.facebook.com/TheRichHabitsDaily",
  email: "sheevendra.singhraul@gmail.com",
  whatsapp: "917000717897",           // country code + number, digits only
  phone: "+91 70007 17897",
  newsletter: "",                    // add your buttondown.com username later. Empty = signup hidden
  goatcounter: "",                    // free analytics code from goatcounter.com. Empty = off
  habits: [
    "Track every rupee or dollar you spend",
    "Read or learn for 20 minutes",
    "Save something, even a small amount",
    "Do the most important task first",
    "Write down one thing you’re grateful for"
  ]
};
/* ================================ */

const $ = (s, r = document) => [...r.querySelectorAll(s)];
$('[data-link="facebook"]').forEach(a => a.href = SITE.facebook);
$('[data-link="email"]').forEach(a => a.href = "mailto:" + SITE.email);
$('[data-text="phone"]').forEach(e => e.textContent = SITE.phone);
$('[data-text="email"]').forEach(e => e.textContent = SITE.email);
$('[data-link="whatsapp"]').forEach(a => SITE.whatsapp ? (a.href = "https://wa.me/" + SITE.whatsapp) : a.remove());
$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
$('[data-newsletter]').forEach(f => {
  if (!SITE.newsletter) { f.closest(".signup")?.remove(); $('a[href="#join"]').forEach(a => a.remove()); return; }
  f.action = "https://buttondown.com/api/emails/embed-subscribe/" + SITE.newsletter;
});
if (SITE.goatcounter) {
  const s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = "https://" + SITE.goatcounter + ".goatcounter.com/count";
  document.head.appendChild(s);
}

/* Daily checklist with streak (the reason people come back) */
const list = document.getElementById("habits");
if (list) {
  const iso = d => d.toISOString().slice(0, 10);
  const today = iso(new Date());
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const saved = read("rh-" + today);

  SITE.habits.forEach((text, i) => {
    const li = document.createElement("li");
    li.innerHTML = '<label><input type="checkbox"><span class="box"></span><span class="txt"></span></label>';
    li.querySelector(".txt").textContent = text;
    const input = li.querySelector("input");
    input.checked = saved.includes(i);
    input.addEventListener("change", update);
    list.appendChild(li);
  });

  function streak(days) {
    let n = 0, d = new Date();
    if (!days.includes(iso(d))) d.setDate(d.getDate() - 1);
    while (days.includes(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function update() {
    const boxes = $("input", list);
    const done = boxes.map((b, i) => b.checked ? i : -1).filter(i => i >= 0);
    write("rh-" + today, done);
    let days = read("rh-days").filter(d => d !== today);
    if (done.length === boxes.length) days.push(today);
    write("rh-days", days);
    document.getElementById("count").textContent = done.length + " of " + boxes.length;
    const n = streak(days);
    document.getElementById("streak").textContent = n > 0
      ? n + "-day streak. Come back tomorrow to keep it going."
      : "Finish all five to start a streak.";
  }
  update();
}
