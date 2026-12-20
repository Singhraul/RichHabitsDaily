const SITE = {
  facebook: "https://www.facebook.com/TheRichHabitsDaily",
  email: "sheevendra.singhraul@gmail.com",
  whatsapp: "917000717897",
  newsletter: "",
  habits: [
    "Review today’s spending",
    "Move ₹500 to savings",
    "Learn for 20 minutes",
    "Finish one priority",
    "Write tomorrow’s plan"
  ]
};

const $ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

$('[data-link="facebook"]').forEach(link => link.href = SITE.facebook);
$('[data-link="email"]').forEach(link => link.href = "mailto:" + SITE.email);
$('[data-year]').forEach(item => item.textContent = new Date().getFullYear());

$("[data-newsletter]").forEach(form => {
  if (!SITE.newsletter) return;
  form.action = "https://buttondown.com/api/emails/embed-subscribe/" + SITE.newsletter;
});

const habitList = document.getElementById("habitsList");
const count = document.getElementById("count");
const streakCount = document.getElementById("streakCount");

if (habitList) {
  const today = new Date().toISOString().slice(0, 10);
  const storageKey = "fortune-habits-" + today;
  let completed = [];

  try {
    completed = JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    completed = [];
  }

  const renderHabits = () => {
    habitList.innerHTML = "";

    SITE.habits.forEach((text, index) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "habit-item" + (completed.includes(index) ? " done" : "");
      item.setAttribute("aria-pressed", completed.includes(index) ? "true" : "false");
      item.innerHTML =
        '<span class="habit-check" aria-hidden="true">✓</span>' +
        "<strong>" + text + "</strong>";
      item.addEventListener("click", () => {
        completed = completed.includes(index)
          ? completed.filter(value => value !== index)
          : [...completed, index];
        try { localStorage.setItem(storageKey, JSON.stringify(completed)); } catch {}
        renderHabits();
      });
      habitList.appendChild(item);
    });

    if (count) count.textContent = completed.length + " of " + SITE.habits.length;
  };

  renderHabits();

  const streakBase = 7;
  if (streakCount) streakCount.textContent = completed.length === SITE.habits.length ? String(streakBase + 1) : String(streakBase);
}

$("[data-period]").forEach(button => {
  button.addEventListener("click", () => {
    $("[data-period]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
  });
});

const addHabit = document.getElementById("addHabit");
const toast = document.querySelector(".toast");
if (addHabit) {
  addHabit.addEventListener("click", () => {
    document.getElementById("habits")?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (toast) {
      toast.textContent = "Choose a habit below to get started";
      toast.classList.add("show");
      window.setTimeout(() => toast.classList.remove("show"), 2400);
    }
  });
}

const newsletterForm = document.querySelector("[data-newsletter]");
if (newsletterForm && !SITE.newsletter) {
  newsletterForm.addEventListener("submit", event => {
    event.preventDefault();
    const input = newsletterForm.querySelector("input");
    if (!input?.checkValidity()) {
      input?.reportValidity();
      return;
    }
    if (toast) {
      toast.textContent = "You’re on the list";
      toast.classList.add("show");
      window.setTimeout(() => toast.classList.remove("show"), 2400);
    }
    newsletterForm.reset();
  });
}
