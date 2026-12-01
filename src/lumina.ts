import "./lumina.css";

const header = document.querySelector<HTMLElement>("#site-header");
const nav = document.querySelector<HTMLElement>("#primary-nav");
const menuToggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const year = document.querySelector<HTMLElement>("#year");
if (year) year.textContent = String(new Date().getFullYear());

function setMenu(open: boolean, restoreFocus = false) {
  nav?.classList.toggle("is-open", open);
  header?.classList.toggle("is-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  if (restoreFocus) menuToggle?.focus();
}
menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") setMenu(false, true);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && menuToggle?.getAttribute("aria-expanded") === "true") setMenu(false);
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktop = window.matchMedia("(min-width: 761px)");
const chapters = {
  capitol: document.querySelector<HTMLElement>('[data-scroll-chapter="capitol"]'),
  services: document.querySelector<HTMLElement>('[data-scroll-chapter="services"]'),
  technology: document.querySelector<HTMLElement>('[data-scroll-chapter="technology"]'),
};
const editorial = document.querySelector<HTMLElement>(".editorial");
const video = document.querySelector<HTMLVideoElement>("#capitol-video");
const heroContent = document.querySelector<HTMLElement>(".hero-content");
const capitolMedia = document.querySelector<HTMLElement>(".capitol-video");
const servicesMain = document.querySelector<HTMLElement>(".services-photo-main");
const servicesDetail = document.querySelector<HTMLElement>(".services-photo-detail");
const servicesMedia = document.querySelector<HTMLElement>(".services-media");
const servicesContent = document.querySelector<HTMLElement>(".services-content");
const serviceItems = Array.from(document.querySelectorAll<HTMLElement>("[data-service-step]"));
const crm = document.querySelector<HTMLElement>(".crm-screen");
const techIntro = document.querySelector<HTMLElement>(".tech-intro");
const techCaption = document.querySelector<HTMLElement>(".tech-caption");
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".primary-nav a"));

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const smooth = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

function chapterProgress(chapter: HTMLElement | null): number {
  if (!chapter) return 0;
  const rect = chapter.getBoundingClientRect();
  const travel = Math.max(1, rect.height - window.innerHeight);
  return clamp(-rect.top / travel);
}

let videoRequested = false;
let videoAvailable = false;
let desiredTime = 0;

function requestVideo() {
  if (!video || videoRequested || reducedMotion.matches || !desktop.matches) return;
  videoRequested = true;
  video.preload = "auto";
  video.load();
}
video?.addEventListener("loadeddata", () => {
  videoAvailable = true;
  video.classList.add("is-ready");
  syncVideo();
});
video?.addEventListener("error", () => {
  videoAvailable = false;
  video.classList.remove("is-ready");
});
function syncVideo() {
  if (!video || !videoAvailable || !Number.isFinite(video.duration)) return;
  const target = clamp(desiredTime, 0, Math.max(0, video.duration - .06));
  if (Math.abs(video.currentTime - target) < .075 || video.seeking) return;
  try { video.currentTime = target; } catch { /* Poster remains visible. */ }
}
video?.addEventListener("seeked", syncVideo);

function setActiveService(index: number) {
  serviceItems.forEach((item, i) => {
    const active = i === index;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-hidden", String(!active));
  });
}
setActiveService(0);

function updateNavigation() {
  const contact = document.querySelector<HTMLElement>("#contact");
  const light = !!editorial && editorial.getBoundingClientRect().top <= 90 && (!contact || contact.getBoundingClientRect().top > 90);
  header?.classList.toggle("is-light", light);
  header?.classList.toggle("is-scrolled", window.scrollY > 22 && !light);
  const sectionIds = ["capabilities", "technology", "results", "about"];
  let current = "";
  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top < window.innerHeight * .48) current = id;
  }
  navLinks.forEach(link => {
    if (link.hash === "#" + current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function updateChapters() {
  updateNavigation();
  if (reducedMotion.matches) {
    serviceItems.forEach(item => { item.removeAttribute("aria-hidden"); item.classList.add("is-active"); });
    return;
  }
  const capitol = chapterProgress(chapters.capitol);
  chapters.capitol?.style.setProperty("--end", String(smooth(.78, 1, capitol)));
  chapters.capitol?.style.setProperty("--video-opacity", String(smooth(.03, .18, capitol)));
  if (chapters.capitol) {
    const rect = chapters.capitol.getBoundingClientRect();
    if (rect.bottom > -300 && rect.top < window.innerHeight + 500) requestVideo();
  }
  if (heroContent) {
    heroContent.style.opacity = String(1 - smooth(.45, .86, capitol));
    heroContent.style.transform = `translate(-50%, calc(-47% - ${Math.round(capitol * 38)}px))`;
  }
  if (capitolMedia) capitolMedia.style.transform = `translate3d(${((capitol - .5) * 1.7).toFixed(2)}%,0,0) scale(1.045)`;
  if (video && videoAvailable) {
    desiredTime = capitol * Math.min(11.8, video.duration || 11.8);
    syncVideo();
  }

  if (desktop.matches) {
    const services = chapterProgress(chapters.services);
    setActiveService(Math.min(3, Math.floor(services * 4)));
    if (servicesMedia) servicesMedia.style.opacity = String(smooth(0, .12, services) * (1 - smooth(.85, 1, services)));
    if (servicesContent) servicesContent.style.opacity = String(1 - smooth(.86, 1, services));
    if (servicesMain) servicesMain.style.transform = `translate3d(${(-services * 3).toFixed(2)}%,0,0) scale(1.09)`;
    if (servicesDetail) {
      servicesDetail.style.opacity = String(smooth(.38, .57, services) * (1 - smooth(.82, 1, services) * .4));
      servicesDetail.style.transform = `translate3d(0,${Math.round((1 - smooth(.32, .65, services)) * 55)}px,0)`;
    }
    const technology = chapterProgress(chapters.technology);
    chapters.technology?.style.setProperty("--out", String(smooth(.89, 1, technology)));
    const arrive = smooth(.02, .35, technology);
    const depart = smooth(.75, 1, technology);
    const rotateY = -18 * (1 - arrive);
    const rotateX = 7 * (1 - arrive);
    const scale = .76 + .24 * arrive - .07 * depart;
    const moveX = -3 * smooth(.42, .65, technology) * (1 - depart);
    const moveY = 42 * (1 - arrive) - 20 * depart;
    if (crm) {
      crm.style.opacity = String(.2 + .8 * smooth(0, .13, technology));
      crm.style.transform = `translate3d(${moveX.toFixed(2)}%,${moveY.toFixed(0)}px,0) rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }
    if (techIntro) {
      techIntro.style.opacity = String(1 - smooth(.16, .45, technology));
      techIntro.style.transform = `translateX(-50%) translateY(${Math.round(-technology * 19)}px)`;
    }
    if (techCaption) techCaption.style.opacity = String(smooth(.4, .62, technology) * (1 - smooth(.88, 1, technology)));
  } else {
    serviceItems.forEach(item => { item.removeAttribute("aria-hidden"); item.classList.add("is-active"); });
  }
}

let scheduled = false;
function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { scheduled = false; updateChapters(); });
}
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
reducedMotion.addEventListener("change", () => window.location.reload());
desktop.addEventListener("change", scheduleUpdate);

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: .08, rootMargin: "0px 0px -30px 0px" });
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach(element => reveal.observe(element));
}
updateChapters();
