const f = document.documentElement, n = document.querySelector("#primary-nav"), t = document.querySelector(".menu-toggle"), r = document.querySelector("#film-dialog"), a = r == null ? void 0 : r.querySelector("video"), d = document.querySelector("#year");
d && (d.textContent = String((/* @__PURE__ */ new Date()).getFullYear()));
if ("IntersectionObserver" in window) {
  f.classList.add("js");
  const e = new IntersectionObserver(
    (s, c) => {
      for (const o of s)
        o.isIntersecting && (o.target.classList.add("is-visible"), c.unobserve(o.target));
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );
  document.querySelectorAll("[data-reveal]").forEach((s) => e.observe(s));
}
function i(e, s = !1) {
  var c;
  !n || !t || (n.classList.toggle("is-open", e), t.setAttribute("aria-expanded", String(e)), t.setAttribute("aria-label", e ? "Close navigation" : "Open navigation"), document.body.classList.toggle("menu-open", e), e ? (c = n.querySelector("a")) == null || c.focus() : s && t.focus());
}
t == null || t.addEventListener("click", () => i(t.getAttribute("aria-expanded") !== "true"));
n == null || n.addEventListener("click", (e) => {
  e.target.closest("a") && i(!1);
});
window.addEventListener("resize", () => {
  window.innerWidth > 760 && (t == null ? void 0 : t.getAttribute("aria-expanded")) === "true" && i(!1);
});
var u;
(u = document.querySelector("[data-open-video]")) == null || u.addEventListener("click", () => {
  r && (r.showModal(), document.body.classList.add("dialog-open"));
});
var l;
(l = document.querySelector("[data-close-video]")) == null || l.addEventListener("click", () => r == null ? void 0 : r.close());
r == null || r.addEventListener("click", (e) => {
  e.target === r && r.close();
});
r == null || r.addEventListener("close", () => {
  a == null || a.pause(), document.body.classList.remove("dialog-open");
});
document.addEventListener("keydown", (e) => {
  if ((t == null ? void 0 : t.getAttribute("aria-expanded")) === "true" && (e.key === "Escape" && i(!1, !0), e.key === "Tab")) {
    const s = n == null ? void 0 : n.querySelector("a:first-child"), c = n == null ? void 0 : n.querySelector("a:last-child");
    e.shiftKey && document.activeElement === s ? (e.preventDefault(), t.focus()) : e.shiftKey && document.activeElement === t && c ? (e.preventDefault(), c.focus()) : !e.shiftKey && document.activeElement === c ? (e.preventDefault(), t.focus()) : !e.shiftKey && document.activeElement === t && s && (e.preventDefault(), s.focus());
  }
});
const y = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!y.matches && window.innerWidth >= 640) {
  const e = document.querySelector("#weave-canvas");
  e && import("./weave-DUqBomPb.js").then(({ startWeave: s }) => s(e)).catch(() => {
    e.style.display = "none";
  });
}
