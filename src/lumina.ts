import "./lumina.css";

const root = document.documentElement;
const nav = document.querySelector<HTMLElement>("#primary-nav");
const menuToggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const heroVideo = document.querySelector<HTMLVideoElement>(".hero-video");
const year = document.querySelector<HTMLElement>("#year");

if (year) year.textContent = String(new Date().getFullYear());

const agencySet = document.querySelector<HTMLElement>(".agency-set");
const agencyTrack = agencySet?.parentElement;
if (agencySet && agencyTrack) {
  const duplicate = agencySet.cloneNode(true) as HTMLElement;
  duplicate.setAttribute("aria-hidden", "true");
  agencyTrack.append(duplicate);
  agencyTrack.classList.add("is-ready");
}

if ("IntersectionObserver" in window) {
  root.classList.add("js");
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
  );
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => observer.observe(element));
}

function setMenuOpen(open: boolean, restoreFocus = false) {
  if (!nav || !menuToggle) return;
  nav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  document.body.classList.toggle("menu-open", open);
  if (open) nav.querySelector<HTMLAnchorElement>("a")?.focus();
  else if (restoreFocus) menuToggle.focus();
}

menuToggle?.addEventListener("click", () => setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true"));
nav?.addEventListener("click", (event) => {
  if ((event.target as HTMLElement).closest("a")) setMenuOpen(false);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && menuToggle?.getAttribute("aria-expanded") === "true") setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (menuToggle?.getAttribute("aria-expanded") !== "true") return;
  if (event.key === "Escape") setMenuOpen(false, true);
  if (event.key === "Tab") {
    const firstLink = nav?.querySelector<HTMLAnchorElement>("a:first-child");
    const lastLink = nav?.querySelector<HTMLAnchorElement>("a:last-child");
    if (event.shiftKey && document.activeElement === firstLink) {
      event.preventDefault();
      menuToggle.focus();
    } else if (event.shiftKey && document.activeElement === menuToggle && lastLink) {
      event.preventDefault();
      lastLink.focus();
    } else if (!event.shiftKey && document.activeElement === lastLink) {
      event.preventDefault();
      menuToggle.focus();
    } else if (!event.shiftKey && document.activeElement === menuToggle && firstLink) {
      event.preventDefault();
      firstLink.focus();
    }
  }
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
if (heroVideo && motionPreference.matches) {
  heroVideo.autoplay = false;
  heroVideo.pause();
}
if (!motionPreference.matches && window.innerWidth >= 640) {
  const canvas = document.querySelector<HTMLCanvasElement>("#weave-canvas");
  if (canvas) {
    void import("./weave").then(({ startWeave }) => startWeave(canvas)).catch(() => {
      canvas.style.display = "none";
    });
  }
}
