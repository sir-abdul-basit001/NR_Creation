// Demo config: set your real WhatsApp number (digits only, with country code).
window.NR = {
  WHATSAPP: window.NR_WA || "",
  progress: 0,
  mx: 0,
  my: 0,
  reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
  mobile: innerWidth < 860,
}
document.documentElement.classList.add("js")
gsap.registerPlugin(ScrollTrigger)
const lenis = new Lenis({ duration: 1.15, smoothWheel: !NR.reduced })
lenis.on("scroll", ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
NR.lenis = lenis

document.querySelectorAll("[data-nav]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault()
    const m = document.getElementById("menu")
    if (m.classList.contains("open")) {
      m.classList.remove("open")
      document.querySelector(".burger").setAttribute("aria-expanded", "false")
      lenis.start()
    }
    lenis.scrollTo(a.getAttribute("href"), { offset: 0 })
  }),
)
NR.toast = (m) => {
  const t = document.getElementById("toast")
  t.textContent = m
  t.classList.add("show")
  clearTimeout(NR._t)
  NR._t = setTimeout(() => t.classList.remove("show"), 3200)
}
