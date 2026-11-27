;(() => {
  document.querySelectorAll(".split>span").forEach((w) => {
    w.innerHTML = `<span>${w.innerHTML}</span>`
  })
  if (NR.reduced) return
  gsap.from(".split span>*", {
    yPercent: 110,
    duration: 1.2,
    stagger: 0.12,
    ease: "power4.out",
    delay: 0.2,
  })
  gsap.from(".hero .eyebrow,.hero .cta,.hint", {
    opacity: 0,
    y: 20,
    duration: 1,
    stagger: 0.15,
    delay: 0.8,
  })

  ScrollTrigger.create({
    trigger: "#hero",
    start: "top top",
    end: "bottom top",
    scrub: true,
    onUpdate: (s) => (NR.progress = s.progress),
  })
  gsap.to(".hero-copy", {
    yPercent: -30,
    opacity: 0,
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom 30%",
      scrub: true,
    },
  })
  document
    .querySelectorAll(".reveal")
    .forEach((el) =>
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      }),
    )
  document
    .querySelectorAll(".parallax")
    .forEach((el) =>
      gsap.fromTo(
        el,
        { yPercent: 6 },
        {
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: el, scrub: true },
        },
      ),
    )
  gsap.from(".steps li", {
    opacity: 0,
    y: 40,
    stagger: 0.15,
    scrollTrigger: { trigger: ".steps", start: "top 85%" },
  })
  gsap.from(".tile", {
    opacity: 0,
    scale: 0.85,
    stagger: 0.1,
    scrollTrigger: { trigger: ".grid", start: "top 90%" },
  })
  ScrollTrigger.matchMedia({
    "(min-width:861px)": () => {
      const tr = document.querySelector(".track")
      gsap.to(tr, {
        x: () => -(tr.scrollWidth - innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: "#collections",
          start: "top top",
          end: () => "+=" + (tr.scrollWidth - innerWidth),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })
    },
  })
})()
