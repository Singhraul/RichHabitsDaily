/* ===== EDIT THIS BLOCK ONLY ===== */
const SITE = {
  url: "https://singhraul.github.io/RichHabitsDaily",
  facebook: "https://www.facebook.com/TheRichHabitsDaily",
  email: "sheevendra.singhraul@gmail.com",
  phone: "+91 70007 17897",
  whatsapp: "917000717897",
  newsletter: "",
  goatcounter: ""
};
/* ================================ */

const $ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

$('[data-link="facebook"]').forEach(link => link.href = SITE.facebook);
$('[data-link="email"]').forEach(link => link.href = "mailto:" + SITE.email);
$('[data-text="phone"]').forEach(item => item.textContent = SITE.phone);
$('[data-text="email"]').forEach(item => item.textContent = SITE.email);
$('[data-link="whatsapp"]').forEach(link => link.href = "https://wa.me/" + SITE.whatsapp);
$('[data-year]').forEach(item => item.textContent = new Date().getFullYear());

const themeKey = "rh-theme";
const storedTheme = localStorage.getItem(themeKey);
if (storedTheme === "dark" || (!storedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.body.classList.add("dark");
}
const headerInner = document.querySelector(".header-inner");
if (headerInner) {
  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "theme-button";
  themeButton.setAttribute("aria-label", "Toggle dark mode");
  themeButton.textContent = document.body.classList.contains("dark") ? "Light" : "Dark";
  themeButton.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark");
    localStorage.setItem(themeKey, dark ? "dark" : "light");
    themeButton.textContent = dark ? "Light" : "Dark";
  });
  headerInner.appendChild(themeButton);
}

const menuButton = document.querySelector(".menu-button");
const mobileMenu = document.querySelector(".mobile-nav");
if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    mobileMenu.hidden = open;
  });
}

const newsletterForms = $("[data-newsletter]");
newsletterForms.forEach(form => {
  if (!SITE.newsletter) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const toast = document.querySelector(".toast");
      if (toast) {
        toast.textContent = "Newsletter signup is coming soon.";
        toast.classList.add("show");
        window.setTimeout(() => toast.classList.remove("show"), 2600);
      }
    });
  } else {
    form.action = "https://buttondown.com/api/emails/embed-subscribe/" + SITE.newsletter;
  }
});

if (SITE.goatcounter) {
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = "https://" + SITE.goatcounter + ".goatcounter.com/count";
  document.head.appendChild(script);
}

const habitList = document.getElementById("habitList");
if (habitList) {
  const habits = ["Review one expense", "Move money to savings", "Learn for 10 minutes"];
  const today = new Date().toISOString().slice(0, 10);
  const key = "rh-daily-" + today;
  let completed = [];
  try { completed = JSON.parse(localStorage.getItem(key) || "[]"); } catch { completed = []; }

  const render = () => {
    habitList.innerHTML = "";
    habits.forEach((habit, index) => {
      const label = document.createElement("label");
      label.className = "habit-item";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = completed.includes(index);
      input.addEventListener("change", () => {
        completed = input.checked
          ? [...completed, index]
          : completed.filter(value => value !== index);
        try { localStorage.setItem(key, JSON.stringify(completed)); } catch {}
        render();
      });
      const box = document.createElement("span");
      box.className = "habit-box";
      box.setAttribute("aria-hidden", "true");
      box.textContent = "✓";
      const text = document.createElement("span");
      text.textContent = habit;
      label.append(input, box, text);
      habitList.appendChild(label);
    });
    document.getElementById("habitCount").textContent = completed.length + " of " + habits.length;
    document.getElementById("habitProgress").style.width = (completed.length / habits.length * 100) + "%";
  };
  render();
}
