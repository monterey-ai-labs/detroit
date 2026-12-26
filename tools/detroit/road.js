import * as T from 'three'
export function build() {
  const root = new T.Group()
  let sd = 90127
  const rnd = () => {
    sd = (sd * 16807) % 2147483647
    return (sd - 1) / 2147483646
  }
  const sm = (a, b, x) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e)
  const DS = T.DoubleSide,
    PI = Math.PI
  const paint = new T.MeshPhysicalMaterial({
    color: 0x6a0410,
    metalness: 0.55,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.025,
  })
  const chrome = new T.MeshStandardMaterial({ color: 0xf4f4f4, metalness: 1, roughness: 0.06, side: DS })
  const glass = new T.MeshPhysicalMaterial({
    color: 0x0a0e14,
    roughness: 0.02,
    metalness: 0.1,
    transparent: true,
    opacity: 0.83,
    clearcoat: 1,
  })
  const dark = new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.5, metalness: 0.4, side: DS })
  const rubber = new T.MeshStandardMaterial({ color: 0x121212, roughness: 0.82, side: DS })
  const leather = new T.MeshStandardMaterial({ color: 0x1c110d, roughness: 0.55 })
  const headM = new T.MeshBasicMaterial({ color: new T.Color(7, 5.6, 3.6) })
  const tailM = new T.MeshBasicMaterial({ color: new T.Color(5, 0.12, 0.06) })
  const dashM = new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.1, 0.35) })
  const reflM = new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.1, 0.18) })
  const tile = new T.MeshStandardMaterial({ color: 0x405067, roughness: 0.32, metalness: 0.05 })
  const concrete = new T.MeshStandardMaterial({ color: 0x6d6a66, roughness: 0.85 })
  const steel = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: 0.7, roughness: 0.38 })
  const pipeM = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.75, roughness: 0.32 })
  const boxM = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.5 })
  const fanM = new T.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.85, roughness: 0.3, side: DS })
  const laneM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0x1a1914 })
  const warmM = new T.MeshBasicMaterial({ color: new T.Color(3.4, 1.8, 0.65) })
  const coldM = new T.MeshBasicMaterial({ color: 0xffffff })
  const studM = new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.8, 1.1) })
  const greenM = new T.MeshBasicMaterial({ color: new T.Color(0.2, 2, 0.7) })
  const tc = new T.Color(),
    gc = (r, g, b) => tc.setRGB(r, g, b)
  const rb = (w, h, d, r = 0.02) => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2)
    const s = new T.Shape(),
      x = w / 2 - r,
      y = h / 2 - r
    s.moveTo(-x, -y)
    s.lineTo(x, -y)
    s.lineTo(x, y)
    s.lineTo(-x, y)
    s.lineTo(-x, -y)
    const g = new T.ExtrudeGeometry(s, {
      depth: d - 2 * r,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 2,
      curveSegments: 2,
    })
    g.center()
    return g
  }
  const P = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
    g.applyMatrix4(
      new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
        new T.Vector3(sx, sy, sz),
      ),
    )
  const merge = (gs) => {
    const A = [],
      N = []
    for (const g0 of gs) {
      const g = g0.index ? g0.toNonIndexed() : g0
      for (const v of g.attributes.position.array) A.push(v)
      for (const v of g.attributes.normal.array) N.push(v)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(A, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3))
    return g
  }
  const grid = (R, C, f, flip) => {
    const p = [],
      ix = []
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) p.push(...f(i, j))
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < C; j++) {
        const a = i * C + j,
          b = i * C + ((j + 1) % C),
          c = a + C,
          d = b + C
        flip ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(ix)
    g.computeVertexNormals()
    return g
  }
  const tube = (pts, r, cl = false) =>
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((p) => new T.Vector3(...p)),
        cl,
      ),
      Math.max(24, pts.length * 4),
      r,
      8,
      cl,
    )
  const cyl = (r, h, n = 24, open = false) => new T.CylinderGeometry(r, r, h, n, 1, open)
  const car = new T.Group(),
    bodyG = new T.Group()
  root.add(car)
  car.add(bodyG)
  const M = (g, m, p = bodyG) => {
    const o = new T.Mesh(g, m)
    p.add(o)
    return o
  }
  // ---- body loft
  const Y0 = 0.7
  const wz = (z) =>
    0.975 -
    0.09 * sm(1.9, 2.52, z) -
    0.06 * sm(-1.9, -2.52, z) +
    0.018 * Math.exp(-(((z + 1.4) / 0.55) ** 2))
  const ytz = (z) => 0.955 - 0.11 * sm(1.75, 2.52, z) - 0.06 * sm(-1.8, -2.52, z) - 0.025 * sm(0.9, 1.5, z)
  const ybz = (z) => 0.23 + 0.12 * sm(2.1, 2.52, z) + 0.1 * sm(-2.1, -2.52, z)
  // Trim a continuous fender opening rather than folding body vertices into the tire.
  const bodyPaint = paint.clone()
  bodyPaint.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 fender;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfender=position;')
    shader.fragmentShader =
      'varying vec3 fender;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      float dz=min(abs(fender.z-1.45),abs(fender.z+1.42));
      if(abs(fender.x)>.52 && length(vec2(dz,max(fender.y-.345,0.)))<.409)discard;
    `,
      )
  }
  const bodyPt = (z, a) => {
    const az = Math.abs(z),
      e = az > 2.36 ? Math.sqrt(Math.max(0, 1 - ((az - 2.36) / 0.16) ** 2)) : 1,
      w = wz(z) * (0.82 + 0.18 * e),
      yt = ytz(z),
      yb = ybz(z),
      c = Math.cos(a),
      s = Math.sin(a)
    let x = w * sp(c, s > 0 ? 1 / 3 : 0.5) * (1 - 0.07 * Math.max(0, s)),
      y = s > 0 ? Y0 + (yt - Y0) * e * sp(s, 1 / 3) : Y0 + (Y0 - yb) * e * sp(s, 0.5)
    if (s > 0) y += 0.022 * sm(1.0, 1.5, z) * (1 - sm(2.0, 2.42, z)) * Math.max(0, 1 - (x / 0.42) ** 2) ** 2
    return [x, y, z]
  }
  const bx = (z, y) => {
    const w = wz(z)
    if (y > Y0) {
      const s = ((y - Y0) / (ytz(z) - Y0)) ** 3
      return w * Math.pow(1 - s * s, 1 / 6) * (1 - 0.07 * s)
    }
    const s = ((Y0 - y) / (Y0 - ybz(z))) ** 2
    return w * Math.pow(1 - s * s, 0.25)
  }
  const NB = 120,
    CB = 72
  M(
    grid(NB, CB, (i, j) => {
      const u = (i / (NB - 1)) * 2 - 1
      return bodyPt(2.52 * (0.72 * u + 0.28 * Math.sin((u * PI) / 2)), (j / CB) * PI * 2)
    }),
    bodyPaint,
  )
  // ---- greenhouse
  const gp = (v, a, o = 0) => {
    let s = 1,
      y,
      ins = 0,
      k = 1
    if (v < 0.8) {
      s = v / 0.8
      y = 0.86 + 0.41 * s
    } else {
      const th = (Math.min(1, (v - 0.8) / 0.15) * PI) / 2
      y = 1.27 + 0.06 * Math.sin(th)
      ins = 0.06 * (1 - Math.cos(th))
      if (v > 0.99) k = 0
    }
    const zf = 1.02 - 0.75 * s,
      zr = -1.55 + 0.85 * s,
      W = (0.79 - 0.13 * s - ins + o) * k,
      L = ((zf - zr) / 2 - ins + o) * k
    return [W * sp(Math.cos(a), 0.4), y + o, (zf + zr) / 2 + L * sp(Math.sin(a), 0.4)]
  }
  const GC = 64
  M(
    grid(26, GC, (i, j) => gp(i / 25, (j / GC) * PI * 2), true),
    glass,
  )
  const paintParts = [grid(12, GC, (i, j) => gp(0.72 + (0.28 * i) / 11, (j / GC) * PI * 2, 0.006), true)]
  for (const a of [PI / 4, (3 * PI) / 4, -PI / 4, (-3 * PI) / 4]) {
    const pts = []
    for (let v = 0; v <= 0.76; v += 0.076) pts.push(gp(v, a, 0.01))
    paintParts.push(tube(pts, a > 0 ? 0.032 : 0.055))
  }
  paintParts.push(
    P(rb(0.5, 0.07, 0.55, 0.03), 0, 0.96, 1.75),
    P(rb(1.6, 0.04, 0.14, 0.015), 0, 0.925, -2.36, 0.25),
  )
  for (const sx of [-1, 1])
    for (const z of [1.45, -1.42]) paintParts.push(P(rb(0.05, 0.1, 0.14, 0.02), sx * 0.71, 0.5, z + 0.12))
  M(merge(paintParts), paint)
  // ---- chrome
  const ch = []
  const ring = (v, o) => {
    const p = []
    for (let j = 0; j < 48; j++) p.push(gp(v, (j / 48) * PI * 2, o))
    return tube(p, 0.011, true)
  }
  ch.push(ring(0.176, 0.008), ring(0.72, 0.014))
  for (const sx of [-1, 1]) {
    for (const axle of [1.45, -1.42]) {
      const path = []
      for (let i = 0; i <= 64; i++) {
        const a = (i * Math.PI) / 64
        const z = axle + 0.41 * Math.cos(a),
          y = 0.345 + 0.41 * Math.sin(a)
        path.push([sx * (bx(z, y) + 0.002), y, z])
      }
      ch.push(tube(path, 0.009))
      M(
        P(
          new T.CylinderGeometry(0.409, 0.409, 0.32, 60, 1, true, 0, PI).rotateZ(PI / 2),
          sx * 0.79,
          0.345,
          axle,
        ),
        dark,
      )
      M(P(cyl(0.344, 0.04, 60).rotateZ(PI / 2), sx * 0.61, 0.345, axle), rubber)
    }
    for (const y of [0.74, 0.36]) {
      const p = []
      for (let z = -0.96; z <= 0.99; z += 0.13) p.push([sx * (bx(z, y) + 0.006), y, z])
      ch.push(tube(p, 0.008))
    }
    ch.push(
      P(rb(0.015, 0.025, 0.16, 0.006), sx * (bx(-0.25, 0.82) + 0.006), 0.82, -0.25),
      P(new T.SphereGeometry(1, 20, 14), sx * 0.9, 1.02, 0.78, 0, 0, 0, 0.06, 0.045, 0.08),
      P(rb(0.03, 0.08, 0.03, 0.01), sx * 0.88, 0.97, 0.78),
      P(cyl(0.042, 0.2, 20, true), sx * 0.55, 0.3, -2.5, PI / 2),
    )
    for (const x of [0.52, 0.72]) ch.push(P(new T.TorusGeometry(0.075, 0.012, 10, 32), sx * x, 0.64, 2.54))
  }
  for (const zs of [1, -1]) {
    const y = zs > 0 ? 0.43 : 0.45,
      p = [
        [-0.95, y, 2.25 * zs],
        [-0.86, y, 2.47 * zs],
        [-0.4, y, 2.55 * zs],
        [0, y, 2.56 * zs],
        [0.4, y, 2.55 * zs],
        [0.86, y, 2.47 * zs],
        [0.95, y, 2.25 * zs],
      ]
    ch.push(P(tube(p, 0.05), 0, 0, 0, 0, 0, 0, 1, 1.25, 1))
  }
  ch.push(
    P(rb(1.72, 0.3, 0.08, 0.02), 0, 0.64, 2.465),
    P(rb(0.02, 0.24, 0.02, 0.006), 0, 0.64, 2.536),
    P(rb(1.7, 0.2, 0.05, 0.015), 0, 0.72, -2.49),
  )
  for (const y of [0.55, 0.59, 0.63, 0.67, 0.71]) ch.push(P(rb(0.82, 0.012, 0.02, 0.004), 0, y, 2.535))
  for (const x of [-0.54, -0.27, 0, 0.27, 0.54]) ch.push(P(rb(0.015, 0.14, 0.02, 0.005), x, 0.72, -2.535))
  M(merge(ch), chrome)
  // ---- dark trim, liners
  const dk = [
    P(rb(1.66, 0.24, 0.1, 0.02), 0, 0.64, 2.48),
    P(rb(0.4, 0.035, 0.04, 0.01), 0, 0.97, 2.03),
    P(rb(1.6, 0.06, 0.2, 0.02), 0, 0.32, 2.42),
  ]
  for (const sx of [-1, 1])
    for (const z of [1.45, -1.42])
      dk.push(
        P(new T.CylinderGeometry(0.43, 0.43, 0.38, 24, 1, true, 0, PI).rotateZ(PI / 2), sx * 0.78, 0.33, z),
      )
  M(merge(dk), dark)
  // ---- lamps
  const hl = []
  for (const sx of [-1, 1])
    for (const x of [0.52, 0.72]) hl.push(P(cyl(0.068, 0.02, 28).rotateX(PI / 2), sx * x, 0.64, 2.535))
  M(merge(hl), headM)
  M(P(rb(1.62, 0.14, 0.06, 0.015), 0, 0.72, -2.5), tailM)
  M(
    merge([P(rb(0.1, 0.04, 0.03, 0.01), 0.6, 0.33, 2.52), P(rb(0.1, 0.04, 0.03, 0.01), -0.6, 0.33, 2.52)]),
    reflM,
  )
  // ---- interior
  const it = [
    P(rb(1.44, 0.12, 1.75, 0.04), 0, 0.91, -0.125),
    P(rb(1.2, 0.1, 0.28, 0.04), 0, 1.0, 0.46),
    P(rb(0.22, 0.1, 0.8, 0.03), 0, 0.99, 0),
    P(rb(1.3, 0.3, 0.15, 0.05), 0, 0.98, -0.85, -0.4),
    P(new T.TorusGeometry(0.18, 0.016, 10, 36), 0.38, 1.03, 0.26, -0.45),
    P(rb(0.08, 0.08, 0.06, 0.02), 0.38, 1.03, 0.27, -0.45),
  ]
  for (const sx of [-1, 1])
    it.push(
      P(rb(0.5, 0.42, 0.13, 0.06), sx * 0.38, 1.0, -0.42, -0.22),
      P(rb(0.26, 0.14, 0.1, 0.04), sx * 0.38, 1.24, -0.47, -0.22),
    )
  M(merge(it), leather)
  M(
    merge([
      P(cyl(0.045, 0.01, 20).rotateX(PI / 2), 0.3, 1.02, 0.31),
      P(cyl(0.045, 0.01, 20).rotateX(PI / 2), 0.46, 1.02, 0.31),
    ]),
    dashM,
  )
  // ---- wheels
  const V = (a) => a.map((p) => new T.Vector2(p[0], p[1]))
  const tireG = new T.LatheGeometry(
    V([
      [0.24, -0.12],
      [0.29, -0.13],
      [0.325, -0.125],
      [0.343, -0.095],
      [0.347, -0.05],
      [0.347, 0.05],
      [0.343, 0.095],
      [0.325, 0.125],
      [0.29, 0.13],
      [0.24, 0.12],
    ]),
    56,
  ).rotateZ(-PI / 2)
  const barG = new T.LatheGeometry(
    V([
      [0.2, -0.1],
      [0.238, -0.1],
      [0.238, 0.09],
      [0.255, 0.118],
      [0.245, 0.128],
      [0.228, 0.112],
      [0.21, 0.095],
    ]),
    48,
  ).rotateZ(-PI / 2)
  const discG = merge([
    P(cyl(0.215, 0.02, 40).rotateZ(PI / 2), 0.06),
    P(cyl(0.17, 0.025, 40).rotateZ(PI / 2), -0.04),
  ])
  const sp5 = [
    P(cyl(0.06, 0.05, 28).rotateZ(PI / 2), 0.1),
    P(new T.TorusGeometry(0.205, 0.012, 8, 48).rotateY(PI / 2), 0.08),
  ]
  for (let k = 0; k < 5; k++) {
    const f = (k * PI * 2) / 5
    sp5.push(
      P(rb(0.03, 0.17, 0.05, 0.012), 0.085, 0.125 * Math.cos(f), 0.125 * Math.sin(f), f),
      P(cyl(0.011, 0.03, 10).rotateZ(PI / 2), 0.125, 0.04 * Math.cos(f + 0.6), 0.04 * Math.sin(f + 0.6)),
    )
  }
  const spokeG = merge(sp5),
    wheels = []
  for (const sx of [-1, 1])
    for (const z of [1.45, -1.42]) {
      const wg = new T.Group()
      wg.position.set(sx * 0.82, 0.345, z)
      wg.scale.x = sx
      car.add(wg)
      const s = new T.Group()
      wg.add(s)
      wheels.push(s)
      M(tireG, rubber, s)
      M(barG, chrome, s)
      M(discG, dark, s)
      M(spokeG, chrome, s)
    }
  // ---- car lights
  for (const sx of [-1, 1]) {
    const L = new T.SpotLight(0xffd6a0, 220, 90, 0.42, 0.65, 2)
    L.position.set(sx * 0.6, 0.64, 2.62)
    L.target.position.set(sx * 1.4, 0, 30)
    car.add(L, L.target)
  }
  const rl = new T.PointLight(0xff2010, 2.5, 7, 2)
  rl.position.set(0, 0.6, -2.95)
  car.add(rl)
  const pl = [0, 1, 2, 3].map((i) => {
    const L = new T.PointLight(i < 2 ? 0xffb070 : 0x60b0ff, 0, 26, 2)
    L.position.set(i < 2 ? 0 : i == 2 ? -6 : 6, i < 2 ? 6.4 : 2.6, 0)
    root.add(L)
    return L
  })
  // ---- tunnel
  const S = 26,
    Z0 = -108,
    LEN = 208,
    movers = []
  const I = (g, m, f, col, cold) => {
    const L = []
    for (let k = 0; k < S; k++) for (const s of [-1, 1]) f(L, Z0 + k * 8, s, k)
    const o = new T.InstancedMesh(g, m, L.length),
      mx = new T.Matrix4(),
      e = new T.Euler(),
      q = new T.Quaternion(),
      v = new T.Vector3(),
      sc = new T.Vector3()
    L.forEach((a, i) => {
      mx.compose(
        v.set(a[0], a[1], 0),
        q.setFromEuler(e.set(a[3] || 0, a[4] || 0, a[5] || 0)),
        sc.set(a[6] || 1, a[7] || 1, a[8] || 1),
      )
      o.setMatrixAt(i, mx)
      if (col) o.setColorAt(i, col(a, i))
    })
    o.frustumCulled = false
    root.add(o)
    movers.push([o, L.map((a) => a[2]), cold])
    return o
  }
  const H = 0.951
  I(
    rb(0.15, 4.9, 3.9, 0.03),
    tile,
    (L, z, s) => L.push([s * 9.1, 3.05, z + 2], [s * 9.1, 3.05, z + 6]),
    () => {
      const v = 0.24 + rnd() * 0.08
      return gc(v, v * 1.03, v * 1.1)
    },
  )
  I(
    rb(14, 0.12, 3.9, 0.03),
    tile,
    (L, z, s) => {
      if (s > 0) L.push([0, 7.06, z + 2], [0, 7.06, z + 6])
    },
    () => gc(0.11, 0.11, 0.12),
  )
  I(
    rb(0.12, 2.58, 3.9, 0.03),
    tile,
    (L, z, s) => L.push([s * 8.05, 6.25, z + 2, 0, 0, s * H], [s * 8.05, 6.25, z + 6, 0, 0, s * H]),
    () => gc(0.17, 0.17, 0.19),
  )
  I(rb(1.2, 0.35, 7.96, 0.04), concrete, (L, z, s) => L.push([s * 8.45, 0.175, z + 4]))
  I(rb(0.45, 0.85, 3.96, 0.07), concrete, (L, z, s) =>
    L.push([s * 7.55, 0.425, z + 2], [s * 7.55, 0.425, z + 6]),
  )
  I(rb(0.25, 0.02, 7.9, 0.005), steel, (L, z, s) => L.push([s * 7.15, 0.012, z + 4]))
  I(rb(0.02, 0.07, 0.12, 0.005), reflM, (L, z, s) => L.push([s * 7.31, 0.68, z], [s * 7.31, 0.68, z + 4]))
  I(rb(0.35, 5.5, 0.5, 0.04), steel, (L, z, s) => L.push([s * 8.95, 2.75, z]))
  I(rb(0.3, 2.58, 0.5, 0.04), steel, (L, z, s) => L.push([s * 7.93, 6.09, z, 0, 0, s * H]))
  I(rb(14.2, 0.35, 0.5, 0.04), steel, (L, z, s) => {
    if (s > 0) L.push([0, 6.85, z])
  })
  I(rb(0.1, 0.04, 3.4, 0.015), warmM, (L, z, s) => {
    for (const x of [1.6, 4.2]) L.push([s * x, 6.81, z + 2], [s * x, 6.81, z + 6])
  })
  I(rb(0.22, 0.06, 3.5, 0.02), steel, (L, z, s) => {
    for (const x of [1.6, 4.2]) L.push([s * x, 6.86, z + 2], [s * x, 6.86, z + 6])
  })
  I(
    rb(0.04, 0.06, 7.3, 0.015),
    coldM,
    (L, z, s) => L.push([s * 8.99, 1.25, z + 4], [s * 8.99, 4.9, z + 4]),
    () => gc(1, 1, 1),
    1,
  )
  I(
    rb(0.03, 4.2, 0.06, 0.01),
    coldM,
    (L, z, s) => L.push([s * 8.755, 2.9, z]),
    () => gc(1, 1, 1),
    1,
  )
  const pipes = (L, z, s, dz) =>
    L.push(
      [s * 8.62, 5.05, z + dz, 0, 0, 0, 0.1, 0.1, 8],
      [s * 8.66, 5.32, z + dz, 0, 0, 0, 0.06, 0.06, 8],
      [s * 8.68, 5.5, z + dz, 0, 0, 0, 0.045, 0.045, 8],
      [s * 6.3, 6.88, z + dz, 0, 0, 0, 0.07, 0.07, 8],
    )
  I(
    cyl(1, 1, 16, true).rotateX(PI / 2),
    pipeM,
    (L, z, s) => pipes(L, z, s, 4),
    (a) => (a[6] > 0.09 ? gc(0.45, 0.05, 0.03) : a[6] < 0.05 ? gc(0.7, 0.35, 0.2) : gc(0.55, 0.56, 0.58)),
  )
  I(new T.TorusGeometry(1.2, 0.25, 8, 20), steel, (L, z, s) => {
    pipes(L, z, s, 4)
    for (const a of L.slice(-4)) {
      a[6] = a[7] = a[8] = a[6]
    }
  })
  I(rb(0.5, 0.08, 7.6, 0.02), steel, (L, z, s) => L.push([s * 2.9, 6.94, z + 4]))
  const pal = [
    [0.35, 0.36, 0.33],
    [0.5, 0.42, 0.12],
    [0.22, 0.25, 0.3],
    [0.55, 0.55, 0.55],
  ]
  I(
    rb(1, 1, 1, 0.06),
    boxM,
    (L, z, s) => {
      const n = 1 + Math.floor(rnd() * 2.5)
      for (let j = 0; j < n; j++) {
        const w = 0.3 + rnd() * 0.6,
          h = 0.3 + rnd() * 0.55,
          dp = 0.1 + rnd() * 0.15
        L.push([
          s * (9.02 - dp / 2),
          1.85 + rnd() * 1.6,
          z + 0.7 + j * 3.6 + w / 2 + rnd() * (2.6 - w),
          0,
          0,
          0,
          dp,
          h,
          w,
        ])
      }
    },
    () => gc(...pal[Math.floor(rnd() * 4)]),
  )
  I(rb(0.04, 0.28, 0.5, 0.01), greenM, (L, z, s, k) => {
    if (k % 2 == 0) L.push([s * 8.99, 4.4, z + 4])
  })
  const fan = (L, z, s, k) => {
    if (k % 3 == 1) L.push([s * 2.9, 6.1, z + 4])
  }
  I(
    new T.LatheGeometry(
      V([
        [0.5, -1.3],
        [0.58, -1.25],
        [0.56, -1.15],
        [0.52, -1.1],
        [0.52, 1.1],
        [0.56, 1.15],
        [0.58, 1.25],
        [0.5, 1.3],
      ]),
      40,
    ).rotateX(PI / 2),
    fanM,
    fan,
  )
  I(merge([cyl(0.5, 0.05, 32).rotateX(PI / 2), cyl(0.16, 0.5, 24).rotateX(PI / 2)]), dark, fan)
  I(rb(0.06, 0.6, 0.06, 0.01), steel, (L, z, s, k) => {
    if (k % 3 == 1) L.push([s * 2.9, 6.72, z + 3.2], [s * 2.9, 6.72, z + 4.8])
  })
  I(
    new T.PlaneGeometry(0.14, 1).rotateX(-PI / 2),
    laneM,
    (L, z, s) => L.push([s * 2.1, 0.01, z + 4, 0, 0, 0, 1, 1, 3], [s * 5.8, 0.01, z + 4, 0, 0, 0, 1, 1, 6]),
    (a) => (Math.abs(a[0]) > 3 ? gc(0.95, 0.82, 0.5) : gc(0.9, 0.9, 0.88)),
  )
  I(rb(0.1, 0.02, 0.12, 0.005), studM, (L, z, s) => L.push([s * 2.1, 0.012, z], [s * 5.8, 0.012, z]))
  const CC = [
    [0.25, 0.85, 2.0],
    [0.35, 0.4, 2.2],
    [1.6, 0.3, 1.4],
  ]
  return {
    root,
    update(t, low = 0, hit = 0, high = 0, lead = 0) {
      const d = 25 * t,
        bt = t - 0.68,
        ph = bt < 0 ? 1 : (bt / 0.6) % 1,
        pulse = bt < 0 ? 0 : Math.exp(-ph * 5),
        cb = CC[(((lead | 0) % 3) + 3) % 3]
      for (const [o, Z, cold] of movers) {
        const A = o.instanceMatrix.array
        for (let i = 0; i < Z.length; i++) {
          const z = ((((Z[i] - d - Z0) % LEN) + LEN) % LEN) + Z0
          A[i * 16 + 14] = z
          if (cold) {
            const k = 0.5 + 0.5 * Math.cos(z * 0.17 + (bt * PI * 2) / 2.4),
              b = 0.55 + 0.9 * k + 1.1 * pulse + 0.8 * high
            o.setColorAt(i, gc(cb[0] * b, cb[1] * b, cb[2] * b))
          }
        }
        o.instanceMatrix.needsUpdate = true
        if (cold) o.instanceColor.needsUpdate = true
      }
      const wb = 1 + 0.5 * hit
      warmM.color.setRGB(3.4 * wb, 1.8 * wb, 0.65 * wb)
      tailM.color.setRGB(4 + 3 * low, 0.12, 0.06)
      rl.intensity = 2.5 + 2 * low
      for (const w of wheels) w.rotation.x = d / 0.345
      bodyG.position.y = 0.003 * Math.sin(t * 6.1) + 0.002 * Math.sin(t * 2.3 + 1) + 0.004 * low
      bodyG.rotation.x = 0.0015 * Math.sin(t * 3.7)
      pl.forEach((L, i) => {
        const z = ((((i * 8 + (i > 1 ? 4 : 0) - d) % 16) + 16) % 16) - 8
        L.position.z = z
        const f = Math.sin((PI * (z + 8)) / 16) ** 2
        L.intensity = (i < 2 ? 45 * wb : 28 * (1 + high)) * f
      })
    },
  }
}
