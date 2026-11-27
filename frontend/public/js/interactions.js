;(() => {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)]
  const bg = $(".burger"),
    menu = $("#menu")
  bg.onclick = () => {
    const o = menu.classList.toggle("open")
    bg.setAttribute("aria-expanded", o)
    o ? NR.lenis.stop() : NR.lenis.start()
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) bg.click()
  })

  $$("main section[id]").forEach((sec) =>
    new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting)
          $$("#menu a").forEach((a) =>
            a.classList.toggle("on", a.getAttribute("href") === "#" + sec.id),
          )
      },
      { threshold: 0.4 },
    ).observe(sec),
  )
  const cur = $(".cursor")
  if (matchMedia("(hover:hover)").matches && !NR.reduced) {
    addEventListener("pointermove", (e) => {
      cur.style.opacity = 1
      cur.style.transform = `translate(${e.clientX - cur.offsetWidth / 2}px,${e.clientY - cur.offsetHeight / 2}px)`
    })
    $$("a,button,.card,.tile").forEach((el) => {
      el.addEventListener("pointerenter", () => cur.classList.add("big"))
      el.addEventListener("pointerleave", () => cur.classList.remove("big"))
    })
  }
  if (!NR.reduced)
    $$(".tilt").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const b = c.getBoundingClientRect(),
          x = (e.clientX - b.left) / b.width - 0.5,
          y = (e.clientY - b.top) / b.height - 0.5
        c.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`
      })
      c.addEventListener("pointerleave", () => (c.style.transform = ""))
    })
  const inp = $("#giftName"),
    pv = $("#preview")
  inp.addEventListener(
    "input",
    () => (pv.textContent = inp.value.trim() || "NR"),
  )
  $$(".swatches button").forEach(
    (b) =>
      (b.onclick = () =>
        document.documentElement.style.setProperty("--glow", b.dataset.c)),
  )
  const nb = $("#flick")
  nb.onclick = () => {
    const off = $(".neonsec").classList.toggle("off")
    nb.setAttribute("aria-pressed", !off)
  }
  const items = window.NR_ITEMS || [
      "Custom Neon Signs",
      "Engraved Wallets",
      "Name Jewellery",
      "Gift Hampers",
    ],
    tabs = $(".tabs"),
    panel = $("#panel")
  items.forEach((n, i) => {
    const b = document.createElement("button")
    b.setAttribute("role", "tab")
    b.textContent = n
    b.onclick = () => pick(i)
    tabs.append(b)
  })
  function pick(i) {
    $$(".tabs button").forEach((b, j) =>
      b.setAttribute("aria-selected", i === j),
    )
    if (!NR.reduced)
      gsap.fromTo(
        panel,
        { opacity: 0, y: 20, rotateX: -8 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.6, ease: "power3.out" },
      )
    panel.textContent = items[i]
  }
  pick(0)
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault()
    const f = e.target
    let ok = true
    ;[f.n, f.m].forEach((x) => {
      const bad = !x.value.trim()
      x.classList.toggle("err", bad)
      if (bad) ok = false
    })
    if (!ok) return NR.toast("Please fill in both fields.")
    const v = {
        name: f.n.value.trim(),
        phone: f.p.value.trim(),
        message: f.m.value.trim(),
      },
      b = f.querySelector("button"),
      w = NR.WHATSAPP ? open("", "_blank") : null
    b.disabled = true
    fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    })
      .then((r) => {
        if (!r.ok) throw 0
        f.reset()
        if (w) {
          w.opener = null
          w.location = `https://wa.me/${NR.WHATSAPP}?text=${encodeURIComponent(`Hi, I'm ${v.name}. ${v.message}`)}`
        }
        NR.toast("Thank you! Your idea has been sent.")
      })
      .catch(() => {
        w && w.close()
        NR.toast("Could not send right now. Please try again.")
      })
      .finally(() => (b.disabled = false))
  })
})()
