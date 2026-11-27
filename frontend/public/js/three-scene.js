;(() => {
  const cv = document.getElementById("scene")
  let r
  try {
    r = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: !NR.mobile,
      alpha: true,
    })
  } catch (e) {
    return
  }
  r.setPixelRatio(Math.min(devicePixelRatio, NR.mobile ? 1.5 : 2))
  r.shadowMap.enabled = !NR.mobile
  r.shadowMap.type = THREE.PCFSoftShadowMap
  const s = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  cam.position.set(0, 0, 9)

  s.add(new THREE.HemisphereLight(0xfff1dc, 0x5a1428, 0.9))
  const key = new THREE.DirectionalLight(0xffe2b0, 1.3)
  key.position.set(4, 6, 5)
  key.castShadow = true
  s.add(key)
  const glow = new THREE.PointLight(0xff3d8b, 2.2, 18)
  glow.position.set(-2, 1, 3)
  s.add(glow)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ opacity: 0.18 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -3
  floor.receiveShadow = true
  s.add(floor)
  const mk = (c, m = 0.3, ro = 0.4) =>
    new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: ro })
  const items = []
  function gift(x, y, z, sz, col, rib) {
    const g = new THREE.Group(),
      b = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.8, sz), mk(col))
    b.castShadow = true
    const a = new THREE.Mesh(
        new THREE.BoxGeometry(sz * 1.02, sz * 0.82, sz * 0.18),
        mk(rib, 0.8, 0.25),
      ),
      c = a.clone()
    c.rotation.y = Math.PI / 2
    const bow = new THREE.Mesh(
      new THREE.TorusKnotGeometry(sz * 0.12, sz * 0.04, 64, 8, 2, 3),
      mk(rib, 0.8, 0.25),
    )
    bow.position.y = sz * 0.5
    g.add(b, a, c, bow)
    g.position.set(x, y, z)
    g.userData = { b: y, s: Math.random() * 6, k: 0.4 + Math.random() * 0.4 }
    s.add(g)
    items.push(g)
  }
  gift(2.4, -0.6, 0, 1.5, 0x6b1830, 0xc8a15a)
  gift(4.2, -1.4, -1, 1.1, 0xf2e4cc, 0x7a2038)
  if (!NR.mobile) {
    gift(0.8, -1.9, -2, 1, 0xc8a15a, 0x5a1428)
    gift(5.6, -0.2, -2, 0.9, 0x8a2a45, 0xf2e4cc)
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.07, 16, 80),
    new THREE.MeshStandardMaterial({
      color: 0xff3d8b,
      emissive: 0xff3d8b,
      emissiveIntensity: 2,
    }),
  )
  s.add(ring)
  const t = document.createElement("canvas")
  t.width = 512
  t.height = 256
  const x = t.getContext("2d")
  x.font = "italic 150px Georgia,serif"
  x.textAlign = "center"
  x.textBaseline = "middle"
  x.shadowColor = "#ff3d8b"
  x.shadowBlur = 40
  x.fillStyle = "#fff"
  x.fillText("NR", 256, 128)
  x.fillText("NR", 256, 128)
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.3),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(t),
      transparent: true,
    }),
  )
  s.add(sign)
  function size() {
    const w = cv.clientWidth,
      h = cv.clientHeight
    r.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    NR.mobile = w < 860
    const px = NR.mobile ? 0.4 : 3.4
    ring.position.x = sign.position.x = px
  }
  size()
  addEventListener("resize", size)
  addEventListener("pointermove", (e) => {
    NR.mx = e.clientX / innerWidth - 0.5
    NR.my = e.clientY / innerHeight - 0.5
  })
  let vis = true
  new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(cv)
  const clock = new THREE.Clock()
  let cx = 0,
    cy = 0
  function loop() {
    requestAnimationFrame(loop)
    if (!vis) return
    const T = NR.reduced ? 0 : clock.getElapsedTime()
    items.forEach((g) => {
      g.position.y =
        g.userData.b + Math.sin(T * g.userData.k + g.userData.s) * 0.25
      g.rotation.y = T * 0.3 * g.userData.k
      g.rotation.x = Math.sin(T * 0.4 + g.userData.s) * 0.1
    })
    const sy = (NR.mobile ? 1.9 : 1.6) + Math.sin(T) * 0.08
    sign.position.y = ring.position.y = sy
    ring.rotation.y = T * 0.6
    cx += (NR.mx * 2 - cx) * 0.05
    cy += (-NR.my * 1.2 - cy) * 0.05
    cam.position.set(cx, cy - NR.progress * 3, 9 - NR.progress * 3.5)
    cam.lookAt(1.5 + cx * 0.3, -NR.progress * 3, 0)
    glow.intensity = 2.2 + Math.sin(T * 3) * 0.3
    r.render(s, cam)
  }
  loop()
})()
