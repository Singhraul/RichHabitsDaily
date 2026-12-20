function numberValue(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function compoundInterest(principal, annualRate, years, contributions = 0, compoundsPerYear = 12) {
  principal = numberValue(principal);
  annualRate = numberValue(annualRate);
  years = numberValue(years);
  contributions = numberValue(contributions);
  const periodicRate = annualRate / 100 / compoundsPerYear;
  const periods = years * compoundsPerYear;
  const principalFuture = principal * Math.pow(1 + periodicRate, periods);
  const contributionFuture = periodicRate === 0
    ? contributions * periods
    : contributions * (Math.pow(1 + periodicRate, periods) - 1) / periodicRate;
  return principalFuture + contributionFuture;
}

function sipFuture(monthlyInvestment, annualRate, years) {
  monthlyInvestment = numberValue(monthlyInvestment);
  annualRate = numberValue(annualRate);
  years = numberValue(years);
  const periods = years * 12;
  const monthlyRate = annualRate / 100 / 12;
  return monthlyRate === 0
    ? monthlyInvestment * periods
    : monthlyInvestment * (Math.pow(1 + monthlyRate, periods) - 1) / monthlyRate;
}

function emiCalculator(principal, annualRate, years) {
  principal = numberValue(principal);
  annualRate = numberValue(annualRate);
  years = numberValue(years);
  const months = years * 12;
  if (principal <= 0 || months <= 0) return { emi: 0, total: 0, interest: 0 };
  const monthlyRate = annualRate / 100 / 12;
  const emi = monthlyRate === 0
    ? principal / months
    : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  return { emi, total: emi * months, interest: emi * months - principal };
}

function fdRdFuture(principal, monthly, annualRate, years, recurring, compoundsPerYear = 1) {
  principal = numberValue(principal);
  monthly = numberValue(monthly);
  annualRate = numberValue(annualRate);
  years = numberValue(years);
  compoundsPerYear = compoundsPerYear === 4 ? 4 : 1;
  if (!recurring) {
    const periodicRate = annualRate / 100 / compoundsPerYear;
    return principal * Math.pow(1 + periodicRate, compoundsPerYear * years);
  }
  const monthlyRate = Math.pow(1 + annualRate / 100 / compoundsPerYear, compoundsPerYear / 12) - 1;
  const periods = years * 12;
  return monthlyRate === 0
    ? monthly * periods
    : monthly * (Math.pow(1 + monthlyRate, periods) - 1) / monthlyRate;
}

function savingsGoalMonthly(target, saved, months, annualRate = 0) {
  target = numberValue(target);
  saved = numberValue(saved);
  months = numberValue(months);
  annualRate = numberValue(annualRate);
  if (months <= 0) return target > saved ? target - saved : 0;
  const remaining = Math.max(0, target - saved);
  const monthlyRate = annualRate / 100 / 12;
  if (remaining <= 0) return 0;
  if (monthlyRate === 0) return remaining / months;
  return remaining * monthlyRate * Math.pow(1 + monthlyRate, months)
    / (Math.pow(1 + monthlyRate, months) - 1);
}

function formatMoney(amount, currency) {
  amount = numberValue(amount);
  const locale = currency === "USD" ? "en-US" : "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

function setCurrencyButtons(currency) {
  document.querySelectorAll("[data-currency]").forEach(button => {
    button.classList.toggle("active", button.dataset.currency === currency);
  });
}

function setDefaultsForCurrency(currency) {
  const defaults = currency === "USD"
    ? { principal: "10000", monthly: "300", rate: "7", years: "10", expenses: "3000", income: "5000", loan: "20000" }
    : { principal: "500000", monthly: "10000", rate: "8", years: "10", expenses: "40000", income: "100000", loan: "1000000" };
  document.querySelectorAll("[data-default]").forEach(input => {
    if (document.activeElement !== input) input.value = defaults[input.dataset.default];
  });
}

function chartLine(values, width = 640, height = 190) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = values.length === 1 ? 0 : index * width / (values.length - 1);
    const y = height - ((value - min) / range) * (height - 18) - 9;
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Estimated growth chart"><defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#087f5b" stop-opacity=".25"/><stop offset="1" stop-color="#087f5b" stop-opacity="0"/></linearGradient></defs><polyline points="${points}" fill="none" stroke="#087f5b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polygon points="0,${height} ${points} ${width},${height}" fill="url(#chartFill)"/></svg>`;
}

function readNumber(id) {
  return numberValue(document.getElementById(id)?.value);
}

function initCurrency() {
  const stored = localStorage.getItem("rh-currency");
  const currency = stored === "USD" ? "USD" : "INR";
  setCurrencyButtons(currency);
  setDefaultsForCurrency(currency);
  document.querySelectorAll("[data-currency]").forEach(button => {
    button.addEventListener("click", () => {
      const next = button.dataset.currency;
      localStorage.setItem("rh-currency", next);
      setCurrencyButtons(next);
      setDefaultsForCurrency(next);
      document.querySelectorAll("[data-calculator]").forEach(form => form.dispatchEvent(new Event("input")));
    });
  });
  return currency;
}

function initShare() {
  document.querySelectorAll("[data-share]").forEach(button => {
    button.addEventListener("click", async () => {
      const url = window.location.href;
      const title = document.title;
      if (button.dataset.share === "native" && navigator.share) {
        try { await navigator.share({ title, url }); } catch {}
      } else if (button.dataset.share === "copy") {
        try {
          await navigator.clipboard.writeText(url);
          button.textContent = "Copied";
        } catch {
          window.prompt("Copy this link:", url);
        }
      } else if (button.dataset.share === "whatsapp") {
        window.open("https://wa.me/?text=" + encodeURIComponent(title + " " + url), "_blank", "noopener");
      } else if (button.dataset.share === "facebook") {
        window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), "_blank", "noopener");
      }
    });
  });
}

function initCalculator() {
  const form = document.querySelector("[data-calculator]");
  if (!form) return;
  const type = form.dataset.calculator;
  const currency = () => localStorage.getItem("rh-currency") === "USD" ? "USD" : "INR";

  const update = () => {
    let result;
    if (type === "sip") {
      const monthly = readNumber("monthly");
      const rate = readNumber("rate");
      const years = readNumber("years");
      const invested = monthly * years * 12;
      result = sipFuture(monthly, rate, years);
      document.getElementById("primaryResult").textContent = formatMoney(result, currency());
      document.getElementById("investedResult").textContent = formatMoney(invested, currency());
      document.getElementById("growthResult").textContent = formatMoney(Math.max(0, result - invested), currency());
      document.getElementById("chart").innerHTML = chartLine(Array.from({ length: 11 }, (_, index) => sipFuture(monthly, rate, years * index / 10)));
    } else if (type === "emi") {
      const loan = readNumber("loan");
      const rate = readNumber("rate");
      const years = readNumber("years");
      result = emiCalculator(loan, rate, years);
      document.getElementById("primaryResult").textContent = formatMoney(result.emi, currency()) + "/month";
      document.getElementById("investedResult").textContent = formatMoney(loan, currency());
      document.getElementById("growthResult").textContent = formatMoney(result.interest, currency());
      document.getElementById("chart").innerHTML = chartLine(Array.from({ length: 11 }, (_, index) => loan - (result.total / (years * 12)) * years * 12 * index / 10));
    } else if (type === "fd-rd") {
      const principal = readNumber("principal");
      const monthly = readNumber("monthly");
      const rate = readNumber("rate");
      const years = readNumber("years");
      const mode = document.getElementById("depositMode")?.value || "fd";
      const compounds = document.getElementById("compounding")?.value === "quarterly" ? 4 : 1;
      result = fdRdFuture(principal, monthly, rate, years, mode === "rd", compounds);
      const invested = mode === "rd" ? monthly * years * 12 : principal;
      document.getElementById("primaryResult").textContent = formatMoney(result, currency());
      document.getElementById("investedResult").textContent = formatMoney(invested, currency());
      document.getElementById("growthResult").textContent = formatMoney(Math.max(0, result - invested), currency());
      document.getElementById("chart").innerHTML = chartLine(Array.from({ length: 11 }, (_, index) => fdRdFuture(principal, monthly, rate, years * index / 10, mode === "rd", compounds)));
    } else if (type === "savings-goal") {
      const target = readNumber("target");
      const saved = readNumber("saved");
      const rate = readNumber("rate");
      const dateInput = document.getElementById("targetDate")?.value;
      const targetDate = dateInput ? new Date(dateInput + "T00:00:00") : null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let months = 0;
      if (targetDate && targetDate > today) {
        months = (targetDate.getFullYear() - today.getFullYear()) * 12
          + targetDate.getMonth() - today.getMonth();
        if (targetDate.getDate() > today.getDate()) months += 1;
      }
      const monthly = targetDate && targetDate > today
        ? savingsGoalMonthly(target, saved, months, rate)
        : 0;
      document.getElementById("primaryResult").textContent = formatMoney(monthly, currency()) + "/month";
      document.getElementById("investedResult").textContent = formatMoney(saved, currency());
      document.getElementById("growthResult").textContent = months + " months";
      document.getElementById("chart").innerHTML = chartLine(Array.from({ length: 11 }, (_, index) => Math.min(target, saved + monthly * months * index / 10)));
    } else if (type === "compound") {
      const principal = readNumber("principal");
      const monthly = readNumber("monthly");
      const rate = readNumber("rate");
      const years = readNumber("years");
      const invested = principal + monthly * years * 12;
      result = compoundInterest(principal, rate, years, monthly, 12);
      document.getElementById("primaryResult").textContent = formatMoney(result, currency());
      document.getElementById("investedResult").textContent = formatMoney(invested, currency());
      document.getElementById("growthResult").textContent = formatMoney(Math.max(0, result - invested), currency());
      document.getElementById("chart").innerHTML = chartLine(Array.from({ length: 11 }, (_, index) => compoundInterest(principal, rate, years * index / 10, monthly, 12)));
    } else if (type === "emergency") {
      const expenses = readNumber("expenses");
      const months = readNumber("months");
      const target = expenses * months;
      const saved = readNumber("saved");
      const remaining = Math.max(0, target - saved);
      document.getElementById("primaryResult").textContent = formatMoney(target, currency());
      document.getElementById("investedResult").textContent = formatMoney(saved, currency());
      document.getElementById("growthResult").textContent = formatMoney(remaining, currency());
      document.getElementById("chart").innerHTML = chartLine([saved, target]);
    } else if (type === "budget") {
      const income = readNumber("income");
      const needs = income * .5;
      const wants = income * .3;
      const savings = income * .2;
      document.getElementById("primaryResult").textContent = formatMoney(income, currency());
      document.getElementById("investedResult").textContent = formatMoney(needs, currency());
      document.getElementById("growthResult").textContent = formatMoney(wants, currency());
      if (document.getElementById("savingsResult")) {
        document.getElementById("savingsResult").textContent = formatMoney(savings, currency());
      }
      document.getElementById("chart").innerHTML = chartLine([needs, wants, savings]);
    }
  };
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
}

if (typeof document !== "undefined") {
  initCurrency();
  initShare();
  initCalculator();
}

if (typeof module !== "undefined") {
  module.exports = { compoundInterest, sipFuture, emiCalculator, fdRdFuture, savingsGoalMonthly, formatMoney };
}
