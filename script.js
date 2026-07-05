const header = document.querySelector("[data-header]");
const revealItems = document.querySelectorAll(".section-reveal");

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealItems.forEach((item) => revealObserver.observe(item));

document.querySelectorAll("[data-compare]").forEach((card) => {
  const media = card.querySelector(".compare-media");
  const range = card.querySelector("input[type='range']");

  const sync = () => {
    const value = Number(range.value);
    const beforeLabelLeft = Math.max(12, value / 2);
    const afterLabelLeft = Math.min(88, value + (100 - value) / 2);

    media.style.setProperty("--split", `${value}%`);
    media.style.setProperty("--before-label-left", `${beforeLabelLeft}%`);
    media.style.setProperty("--after-label-left", `${afterLabelLeft}%`);
    media.classList.toggle("is-before", value >= 96);
    media.classList.toggle("is-after", value <= 4);
  };

  sync();
  range.addEventListener("input", sync);
});

const calculator = document.querySelector("[data-calculator]");
const result = document.querySelector("[data-result]");

const formatRub = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);

const updateCalc = () => {
  const data = new FormData(calculator);
  const area = Math.max(Number(data.get("area")) || 0, 20);
  const rate = Number(data.get("type")) || 12990;
  const objectFactor = data.get("object") === "house" ? 1.12 : data.get("object") === "apart" ? 1.06 : 1;
  const total = Math.round((area * rate * objectFactor) / 500) * 500;
  result.textContent = `Ориентир: ${formatRub(total)}. Точная смета после замера.`;
};

const scrollToLeadForm = () => {
  const target = document.querySelector("#lead-title");
  if (!target) return;

  const headerOffset = window.matchMedia("(max-width: 720px)").matches ? 26 : 118;
  const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top, behavior: "smooth" });
};

if (calculator) {
  calculator.addEventListener("input", updateCalc);
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    updateCalc();
    scrollToLeadForm();
  });
  updateCalc();
}

const leadForm = document.querySelector("[data-lead-form]");
const formNote = document.querySelector("[data-form-note]");

if (leadForm) {
  leadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(leadForm);
    const message = [
      "Здравствуйте! Хочу рассчитать ремонт.",
      `Имя: ${data.get("name") || "-"}`,
      `Телефон: ${data.get("phone") || "-"}`,
      `Тип объекта: ${data.get("object") || "-"}`,
      `Комментарий: ${data.get("message") || "-"}`,
    ].join("\n");

    formNote.textContent = "Открываем WhatsApp с готовым сообщением...";
    window.open(`https://wa.me/74951204567?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
