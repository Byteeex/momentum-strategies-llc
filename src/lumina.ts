import "./lumina.css";

const header = document.querySelector<HTMLElement>("#site-header");
const nav = document.querySelector<HTMLElement>("#primary-nav");
const menuToggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const year = document.querySelector<HTMLElement>("#year");
if (year) year.textContent = String(new Date().getFullYear());

const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 30);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

function setMenu(open: boolean) {
  nav?.classList.toggle("is-open", open);
  header?.classList.toggle("is-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  if (open) nav?.querySelector<HTMLAnchorElement>("a")?.focus();
  else menuToggle?.focus();
}
menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") setMenu(false);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && menuToggle?.getAttribute("aria-expanded") === "true") setMenu(false);
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.07, rootMargin: "0px 0px -30px 0px" });
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach(el => reveal.observe(el));
}

const services = [
  { kicker: "01 / MARKET ENTRY", title: "Market entry & readiness", description: "Registrations, positioning, and systems." },
  { kicker: "02 / CAPTURE", title: "Opportunity capture", description: "Relevant opportunities and a focused bid pipeline." },
  { kicker: "03 / PROPOSALS", title: "Proposals & pricing", description: "Compliant responses and pricing." },
  { kicker: "04 / DELIVERY", title: "Post-award operations", description: "Execution, coordination, and billing." },
];
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>(".capability-tab"));
const panel = document.querySelector<HTMLElement>("#capability-panel");
const kicker = document.querySelector<HTMLElement>("#capability-kicker");
const title = document.querySelector<HTMLElement>("#capability-title");
const description = document.querySelector<HTMLElement>("#capability-description");
function selectService(index: number) {
  const service = services[index];
  if (!service || !panel || !kicker || !title || !description) return;
  tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tabs[index].id);
  panel.dataset.active = String(index);
  kicker.textContent = service.kicker;
  title.textContent = service.title;
  description.textContent = service.description;
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectService(index));
  tab.addEventListener("keydown", event => {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectService(next);
    tabs[next].focus();
  });
});

const canvas = document.querySelector<HTMLCanvasElement>("#architecture-canvas");
const story = document.querySelector<HTMLElement>(".story-experience");
if (canvas && story && !reducedMotion.matches && window.innerWidth > 760 && "IntersectionObserver" in window) {
  const mount = new IntersectionObserver((entries, observer) => {
    if (!entries[0]?.isIntersecting) return;
    observer.disconnect();
    void import("./weave").then(({ startArchitecture }) => startArchitecture(canvas, story)).catch(() => {
      canvas.style.display = "none";
    });
  }, { rootMargin: "350px" });
  mount.observe(story);
}
