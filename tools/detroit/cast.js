import * as T from 'three'

export function build() {
  const root = new T.Group()
  let sd = 19771
  const rnd = () => {
    sd = (sd + 0x6d2b79f5) | 0
    let t = Math.imul(sd ^ (sd >>> 15), 1 | sd)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const PI = Math.PI,
    H = PI / 2
  const fr = (x) => x - Math.floor(x)
  const ss = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)
  }
  const hash = (a, b) => {
    let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35)
    h ^= h >>> 13
    h = Math.imul(h, 0x27d4eb2f)
    return (h ^ (h >>> 15)) >>> 0
  }
  const PM = (o) => new T.MeshPhysicalMaterial(o)
  const base = {
    c: PM({ color: 0xe9ebef, metalness: 1, roughness: 0.11 }),
    s: PM({ color: 0x9da2a9, metalness: 1, roughness: 0.3 }),
    d: PM({ color: 0x15171b, metalness: 0.6, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.18 }),
    g: PM({ color: 0xd6a24a, metalness: 1, roughness: 0.2 }),
    r: PM({ color: 0x0a0a0b, metalness: 0.1, roughness: 0.6 }),
  }
  const shells = [
    PM({ color: 0xf2efe8, metalness: 0, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05 }),
    PM({ color: 0x9e0f18, metalness: 0.8, roughness: 0.27, clearcoat: 0.7, clearcoatRoughness: 0.08 }),
    PM({ color: 0x1c43b4, metalness: 0.8, roughness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.08 }),
  ]
  const glowC = [0xa8e4ff, 0xffa63a, 0xff4ad2]
  const E = new T.Euler(),
    Q = new T.Quaternion(),
    V = new T.Vector3(),
    S = new T.Vector3(),
    Mx = new T.Matrix4(),
    UP = new T.Vector3(0, 1, 0)
  const rr = (w, h, rc) => {
    const s = new T.Shape(),
      x = w / 2,
      y = h / 2
    rc = Math.min(rc, x * 0.99, y * 0.99)
    s.moveTo(-x + rc, -y)
    s.lineTo(x - rc, -y)
    s.quadraticCurveTo(x, -y, x, -y + rc)
    s.lineTo(x, y - rc)
    s.quadraticCurveTo(x, y, x - rc, y)
    s.lineTo(-x + rc, y)
    s.quadraticCurveTo(-x, y, -x, y - rc)
    s.lineTo(-x, -y + rc)
    s.quadraticCurveTo(-x, -y, -x + rc, -y)
    return s
  }
  const rb = (w, h, d, r = 0.012) => {
    r = Math.min(r, w * 0.3, h * 0.3, d * 0.3)
    const g = new T.ExtrudeGeometry(rr(w - 2 * r, h - 2 * r, r * 0.6), {
      depth: d - 2 * r,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 3,
      curveSegments: 3,
    })
    g.translate(0, 0, -(d - 2 * r) / 2)
    return g
  }
  const cyl = (a, b, h, n = 24) => new T.CylinderGeometry(a, b, h, n)
  const sph = (r, w = 24, h = 16) => new T.SphereGeometry(r, w, h)
  const tor = (R, r) => new T.TorusGeometry(R, r, 8, 32)
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 12)
  function merge(list) {
    let n = 0
    for (const g of list) n += g.attributes.position.count
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      U = new Float32Array(n * 2),
      I = []
    let o = 0
    for (const g of list) {
      const p = g.attributes.position,
        c = p.count
      P.set(p.array, o * 3)
      N.set(g.attributes.normal.array, o * 3)
      if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2)
      if (g.index) {
        const a = g.index.array
        for (let i = 0; i < a.length; i++) I.push(a[i] + o)
      } else for (let i = 0; i < c; i++) I.push(o + i)
      o += c
      g.dispose()
    }
    const m = new T.BufferGeometry()
    m.setAttribute('position', new T.BufferAttribute(P, 3))
    m.setAttribute('normal', new T.BufferAttribute(N, 3))
    m.setAttribute('uv', new T.BufferAttribute(U, 2))
    m.setIndex(I)
    m.computeBoundingSphere()
    return m
  }
  const part = () => {
    const L = {}
    const put = (k, g) => {
      ;(L[k] || (L[k] = [])).push(g)
    }
    const api = {
      a(k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
        Mx.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz))
        g.applyMatrix4(Mx)
        put(k, g)
        return api
      },
      bar(k, a, b, r, n = 8) {
        const A = new T.Vector3(...a),
          B = new T.Vector3(...b),
          d = B.clone().sub(A),
          l = d.length(),
          g = cyl(r, r, l, n)
        Mx.compose(A.add(B).multiplyScalar(0.5), Q.setFromUnitVectors(UP, d.normalize()), S.set(1, 1, 1))
        g.applyMatrix4(Mx)
        put(k, g)
        return api
      },
      tube(k, pts, r) {
        put(k, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 20, r, 8))
        return api
      },
      to(par, M) {
        for (const k in L) {
          const m = new T.Mesh(merge(L[k]), M[k])
          m.castShadow = m.receiveShadow = true
          par.add(m)
        }
        return par
      },
    }
    return api
  }
  const RP = [
    [-1.35, 0.3, 0, 1.5, 0, 0, 0.05, 0, 0, 0.1],
    [-0.25, 1.15, 0.4, 1.57, 0.3, 0, 0.05, 0, 0, 0.1],
  ]

  function robot(i) {
    const M = {
      ...base,
      p: shells[i],
      e: new T.MeshStandardMaterial({
        color: 0x020202,
        emissive: glowC[i],
        emissiveIntensity: 3,
        roughness: 0.35,
      }),
    }
    const r = {
      i,
      M,
      root: new T.Group(),
      ph: rnd() * 6.283,
      lag: (rnd() - 0.5) * 0.1,
      amp: 0.85 + rnd() * 0.3,
      seed: 1 + Math.floor(rnd() * 9999),
      arms: [],
      legs: [],
      eyes: [],
    }
    const G = (p, x = 0, y = 0, z = 0) => {
      const g = new T.Group()
      g.position.set(x, y, z)
      p.add(g)
      return g
    }
    const SD = [-1, 1]
    // pelvis
    const pel = (r.pel = G(r.root, 0, 1, 0))
    let p = part()
      .a('d', rb(0.3, 0.12, 0.19, 0.035), 0, 0.005, 0)
      .a('p', rb(0.24, 0.085, 0.035, 0.012), 0, 0.02, 0.095, -0.12)
      .a('d', rb(0.11, 0.07, 0.05, 0.015), 0, -0.06, 0.065, 0.35)
      .a('c', cyl(0.055, 0.065, 0.05), 0, 0.085, 0)
      .a('g', tor(0.062, 0.006), 0, 0.065, 0, H)
    for (const s of SD)
      p.a('p', rb(0.05, 0.1, 0.16, 0.018), s * 0.155, 0.015, 0, 0, 0, s * 0.16)
        .a('c', sph(0.056), s * 0.11, -0.05, 0)
        .a('g', tor(0.06, 0.007), s * 0.11, -0.05, 0, 0, H)
        .a('g', cyl(0.009, 0.009, 0.008, 12), s * 0.09, 0.04, 0.112, H)
    p.to(pel, M)
    // waist
    const wa = (r.wa = G(pel, 0, 0.1, 0))
    p = part().a('c', cyl(0.03, 0.03, 0.16, 16), 0, 0.07, 0)
    for (let k = 0; k < 4; k++)
      p.a('d', cyl(0.074 - k * 0.004, 0.08 - k * 0.004, 0.022, 28), 0, 0.012 + k * 0.034, 0).a(
        'c',
        cyl(0.062, 0.062, 0.01, 28),
        0,
        0.03 + k * 0.034,
        0,
      )
    for (const s of SD)
      p.a('s', cyl(0.016, 0.016, 0.08, 16), s * 0.088, 0.045, 0.045)
        .a('c', cyl(0.008, 0.008, 0.07, 12), s * 0.088, 0.1, 0.045)
        .tube(
          'r',
          [
            [s * 0.05, -0.01, -0.06],
            [s * 0.1, 0.07, -0.09],
            [s * 0.055, 0.155, -0.075],
          ],
          0.011,
        )
    p.to(wa, M)
    // chest
    const ch = (r.ch = G(wa, 0, 0.14, 0))
    p = part()
      .a('d', rb(0.32, 0.29, 0.2, 0.05), 0, 0.185, 0)
      .a('d', rb(0.23, 0.07, 0.16, 0.025), 0, 0.035, 0)
      .a('e', rb(0.014, 0.1, 0.012, 0.004), 0, 0.235, 0.135)
      .a('g', tor(0.082, 0.006), 0, 0.307, 0, H)
    for (let k = 0; k < 3; k++)
      p.a('p', rb(0.13 + k * 0.012, 0.036, 0.03, 0.01), 0, 0.045 + k * 0.042, 0.105, -0.06)
    for (let k = 0; k < 5; k++)
      p.a('c', tor(0.074 - k * 0.005, 0.009), 0, 0.315 + k * 0.013, 0, H).a(
        'd',
        rb(0.024, 0.04, 0.05, 0.007),
        0,
        0.08 + k * 0.05,
        -0.115,
      )
    for (const s of SD) {
      p.a('p', rb(0.165, 0.15, 0.045, 0.02), s * 0.08, 0.235, 0.115, -0.1, s * 0.22)
        .a('c', sph(0.058), s * 0.2, 0.28, 0)
        .a('p', rb(0.13, 0.035, 0.13, 0.012), s * 0.11, 0.335, -0.005, 0, 0, -s * 0.3)
        .a('s', cyl(0.028, 0.028, 0.13, 20), s * 0.07, 0.2, -0.115)
        .a('c', cyl(0.03, 0.03, 0.01, 20), s * 0.07, 0.27, -0.115)
        .a('g', cyl(0.007, 0.007, 0.006, 10), s * 0.13, 0.29, 0.13, H)
        .tube(
          'r',
          [
            [s * 0.05, 0.33, -0.06],
            [s * 0.13, 0.29, -0.13],
            [s * 0.15, 0.14, -0.11],
            [s * 0.1, 0.03, -0.08],
          ],
          0.0105,
        )
      for (let k = 0; k < 3; k++)
        p.a('e', rb(0.035, 0.0065, 0.01, 0.002), s * 0.1, 0.075 + k * 0.022, 0.098)
    }
    p.to(ch, M)
    // neck
    const nk = (r.nk = G(ch, 0, 0.36, 0))
    p = part()
      .a('c', cyl(0.031, 0.037, 0.12, 20), 0, 0.04, 0)
      .a('g', tor(0.04, 0.005), 0, 0.098, 0, H)
    for (let k = 0; k < 5; k++) p.a('d', tor(0.046 - k * 0.002, 0.0085), 0, k * 0.018, 0, H)
    for (const s of SD)
      p.tube(
        'r',
        [
          [s * 0.055, -0.03, 0.015],
          [s * 0.06, 0.035, 0.025],
          [s * 0.032, 0.095, 0.015],
        ],
        0.0065,
      ).tube(
        'r',
        [
          [s * 0.03, -0.03, -0.05],
          [s * 0.05, 0.04, -0.05],
          [s * 0.025, 0.1, -0.03],
        ],
        0.0075,
      )
    p.to(nk, M)
    // heads
    const h = (r.hd = G(nk, 0, 0.09, 0))
    if (i === 0) {
      p = part()
        .a('p', rb(0.18, 0.16, 0.21, 0.055), 0, 0.15, -0.005)
        .a('p', rb(0.04, 0.03, 0.17, 0.012), 0, 0.232, -0.01)
        .a('p', rb(0.19, 0.032, 0.06, 0.012), 0, 0.118, 0.09, 0.25)
        .a('p', rb(0.026, 0.06, 0.03, 0.008), 0, 0.07, 0.112, -0.2)
        .a('d', rb(0.09, 0.03, 0.04, 0.008), 0, 0.05, 0.092)
        .a('d', rb(0.12, 0.1, 0.05, 0.02), 0, 0.12, -0.11)
        .tube(
          'r',
          [
            [0.03, 0.08, -0.1],
            [0.05, 0.02, -0.07],
            [0.03, -0.04, -0.03],
          ],
          0.008,
        )
      for (const s of SD) {
        p.a('p', rb(0.05, 0.075, 0.09, 0.015), s * 0.075, 0.065, 0.055, 0, s * 0.4, s * 0.12)
          .a('p', rb(0.025, 0.08, 0.12, 0.01), s * 0.092, 0.145, 0)
          .a('d', rb(0.05, 0.03, 0.03, 0.008), s * 0.042, 0.093, 0.098, 0, 0, -s * 0.18)
          .a('c', cyl(0.03, 0.03, 0.024, 24), s * 0.1, 0.085, -0.01, 0, 0, H)
          .a('g', tor(0.03, 0.004), s * 0.113, 0.085, -0.01, 0, H)
        const e = G(h, s * 0.042, 0.093, 0.112)
        e.rotation.z = -s * 0.18
        part()
          .a('e', sph(0.011, 16, 10), 0, 0, 0, 0, 0, 0, 1.7, 0.8, 0.5)
          .to(e, M)
        r.eyes.push(e)
      }
      p.to(h, M)
      const j = (r.jaw = G(h, 0, 0.055, 0))
      const q = part()
        .a('p', rb(0.13, 0.035, 0.12, 0.015), 0, -0.035, 0.045, -0.12)
        .a('d', rb(0.085, 0.018, 0.03, 0.006), 0, -0.012, 0.088)
        .a('c', cyl(0.013, 0.013, 0.15, 16), 0, 0, 0, 0, 0, H)
      for (const s of SD) q.a('p', rb(0.02, 0.06, 0.045, 0.006), s * 0.065, -0.012, 0)
      q.to(j, M)
    } else if (i === 1) {
      p = part()
        .a('p', sph(0.1, 40, 28), 0, 0.145, -0.015, 0, 0, 0, 1.02, 1.1, 1.05)
        .a('p', rb(0.17, 0.12, 0.05, 0.024), 0, 0.125, 0.07)
        .a('d', rb(0.03, 0.025, 0.17, 0.01), 0, 0.25, -0.01)
      for (const s of SD) {
        p.a('c', cyl(0.04, 0.04, 0.035, 28), s * 0.1, 0.135, -0.01, 0, 0, H)
          .a('g', tor(0.04, 0.004), s * 0.118, 0.135, -0.01, 0, H)
          .a('d', cyl(0.033, 0.038, 0.04, 32), s * 0.045, 0.135, 0.1, H)
          .a('c', cyl(0.028, 0.028, 0.006, 32), s * 0.045, 0.135, 0.118, H)
          .a('g', tor(0.035, 0.005), s * 0.045, 0.135, 0.12)
        const e = G(h, s * 0.045, 0.135, 0.121)
        part()
          .a('e', cyl(0.022, 0.022, 0.005, 32), 0, 0, 0, H)
          .a('d', cyl(0.007, 0.007, 0.007, 16), 0, 0, 0.001, H)
          .to(e, M)
        r.eyes.push(e)
      }
      p.to(h, M)
      const j = (r.jaw = G(h, 0, 0.07, 0.06))
      const q = part()
        .a('p', rb(0.11, 0.04, 0.06, 0.014), 0, -0.025, 0)
        .a('c', cyl(0.01, 0.01, 0.12, 12), 0, 0, -0.02, 0, 0, H)
      for (let k = 0; k < 4; k++) q.a('d', rb(0.075, 0.005, 0.012, 0.002), 0, -0.014 - k * 0.008, 0.028)
      q.to(j, M)
    } else {
      const P = {
        tf: [0, 0.235, 0.065],
        tb: [0, 0.255, -0.07],
        bl: [0.095, 0.165, 0.1],
        br: [-0.095, 0.165, 0.1],
        cl: [0.085, 0.06, 0.085],
        cr: [-0.085, 0.06, 0.085],
        kl: [0.1, 0.17, -0.085],
        kr: [-0.1, 0.17, -0.085],
        ll: [0.075, 0.04, -0.065],
        lr: [-0.075, 0.04, -0.065],
        nz: [0, 0.095, 0.122],
      }
      p = part()
        .a('d', sph(0.075, 32, 24), 0, 0.14, -0.01, 0, 0, 0, 1, 1.25, 1.15)
        .a('p', rb(0.014, 0.05, 0.15, 0.005), 0, 0.262, -0.005)
      for (const ed of 'tf-tb tf-bl tf-br bl-br bl-cl br-cr bl-kl br-kr tb-kl tb-kr kl-ll kr-lr cl-ll cr-lr cl-nz cr-nz tf-nz kl-kr ll-lr'.split(
        ' ',
      )) {
        const [a, b] = ed.split('-')
        p.bar('p', P[a], P[b], 0.0085, 6)
      }
      for (const k in P) p.a('c', sph(0.0135, 12, 8), ...P[k])
      for (const s of SD) {
        p.a('c', cyl(0.027, 0.03, 0.018, 6), s * 0.045, 0.13, 0.09, H).bar(
          'c',
          [s * 0.045, 0.13, 0.02],
          [s * 0.045, 0.13, 0.085],
          0.012,
          12,
        )
        const e = G(h, s * 0.045, 0.13, 0.1),
          q = part()
            .a('e', sph(0.0085, 16, 10), 0, 0, 0.004)
            .a('g', tor(0.026, 0.003))
        for (let a = 0; a < 3; a++)
          q.a(
            'e',
            sph(0.006, 12, 8),
            Math.cos(a * 2.094 + 0.5) * 0.017,
            Math.sin(a * 2.094 + 0.5) * 0.017,
            0.002,
          )
        q.to(e, M)
        r.eyes.push(e)
      }
      p.to(h, M)
      const j = (r.jaw = G(h, 0, 0.045, 0))
      const q = part().a('d', rb(0.09, 0.012, 0.04, 0.004), 0, -0.028, 0.07)
      for (const s of SD)
        q.bar('p', [s * 0.075, 0, -0.05], [s * 0.06, -0.025, 0.05], 0.008, 6)
          .bar('p', [s * 0.06, -0.025, 0.05], [0, -0.03, 0.095], 0.008, 6)
          .a('c', sph(0.012, 12, 8), s * 0.075, 0, -0.05)
      for (let k = -3; k <= 3; k++)
        q.a('d', rb(0.007, 0.026, 0.007, 0.002), k * 0.011, -0.012, 0.09 - Math.abs(k) * 0.004)
      q.to(j, M)
    }
    // arms
    for (const s of SD) {
      const sh = G(ch, s * 0.215, 0.28, 0)
      p = part()
        .a('c', sph(0.05))
        .a('p', rb(0.12, 0.045, 0.13, 0.02), s * 0.04, 0.04, 0, 0, 0, -s * 0.35)
        .a('p', rb(0.1, 0.04, 0.12, 0.018), s * 0.06, 0, 0, 0, 0, -s * 0.75)
        .a('p', rb(0.08, 0.035, 0.11, 0.015), s * 0.065, -0.04, 0, 0, 0, -s * 1.1)
        .a('d', cyl(0.044, 0.038, 0.22, 24), 0, -0.16, 0)
        .a('p', rb(0.07, 0.13, 0.05, 0.02), 0, -0.15, 0.032)
        .a('s', cyl(0.016, 0.016, 0.12, 16), 0, -0.13, -0.046)
        .a('c', cyl(0.008, 0.008, 0.1, 12), 0, -0.23, -0.046)
        .a('g', tor(0.046, 0.005), 0, -0.065, 0, H)
      for (const q of SD) p.a('c', rb(0.012, 0.06, 0.05, 0.004), q * 0.04, -0.3, 0)
      p.to(sh, M)
      const el = G(sh, 0, -0.31, 0)
      part()
        .a('c', cyl(0.034, 0.034, 0.072, 24), 0, 0, 0, 0, 0, H)
        .a('d', cyl(0.04, 0.03, 0.22, 24), 0, -0.14, 0)
        .a('p', rb(0.072, 0.16, 0.062, 0.022), 0, -0.125, 0.014)
        .a('s', cyl(0.008, 0.008, 0.18, 10), s * 0.028, -0.14, -0.034)
        .a('s', cyl(0.008, 0.008, 0.18, 10), -s * 0.02, -0.14, -0.036)
        .a('g', tor(0.03, 0.005), 0, -0.255, 0, H)
        .a('c', cyl(0.031, 0.027, 0.022, 24), 0, -0.265, 0)
        .to(el, M)
      const hn = G(el, 0, -0.28, 0)
      part()
        .a('c', sph(0.026, 16, 12))
        .a('d', rb(0.032, 0.085, 0.075, 0.01), 0, -0.055, 0)
        .a('p', rb(0.01, 0.06, 0.062, 0.004), s * 0.019, -0.05, 0)
        .a('g', cyl(0.007, 0.007, 0.075, 12), 0, -0.097, 0, H)
        .to(hn, M)
      const fs = []
      for (let j = 0; j < 4; j++) {
        const l = [0.026, 0.033, 0.036, 0.033][j],
          f1 = G(hn, 0, -0.1, -0.027 + j * 0.018)
        part()
          .a('s', cap(0.0075, l), 0, -(l / 2 + 0.0075), 0)
          .a('s', sph(0.0085, 12, 8), 0, -(l + 0.015), 0)
          .to(f1, M)
        const f2 = G(f1, 0, -(l + 0.015), 0)
        part()
          .a('s', cap(0.007, l * 0.85), 0, -((l * 0.85) / 2 + 0.007), 0)
          .to(f2, M)
        fs.push([f1, f2])
      }
      const t1 = G(hn, -s * 0.006, -0.03, 0.04)
      part().a('s', cap(0.008, 0.028), 0, -0.022, 0).to(t1, M)
      const t2 = G(t1, 0, -0.044, 0)
      part().a('s', cap(0.007, 0.022), 0, -0.018, 0).to(t2, M)
      r.arms.push({ s, sh, el, hn, fs, t1, t2 })
    }
    // legs
    for (const s of SD) {
      const th = G(r.root),
        sn = G(r.root),
        ft = G(r.root, s * 0.14, 0.085, 0)
      ft.rotation.y = s * 0.1
      part()
        .a('c', cyl(0.058, 0.062, 0.05, 24), 0, -0.045, 0)
        .a('d', cyl(0.068, 0.052, 0.34, 28), 0, -0.23, 0)
        .a('p', rb(0.11, 0.27, 0.065, 0.028), 0, -0.2, 0.046)
        .a('p', rb(0.03, 0.22, 0.11, 0.012), s * 0.066, -0.21, -0.005)
        .a('s', cyl(0.02, 0.02, 0.18, 16), 0, -0.17, -0.066)
        .a('c', cyl(0.011, 0.011, 0.16, 12), 0, -0.33, -0.066)
        .a('g', tor(0.066, 0.006), 0, -0.08, 0, H)
        .a('c', cyl(0.045, 0.045, 0.13, 28), 0, -0.47, 0, 0, 0, H)
        .a('d', rb(0.135, 0.06, 0.07, 0.015), 0, -0.43, -0.01)
        .to(th, M)
      p = part()
        .a('p', rb(0.085, 0.085, 0.045, 0.02), 0, -0.015, 0.06, 0.1)
        .a('d', cyl(0.052, 0.036, 0.36, 28), 0, -0.22, 0)
        .a('p', rb(0.08, 0.3, 0.05, 0.022), 0, -0.215, 0.04)
        .a('c', sph(0.04, 20, 14), 0, -0.47, 0)
        .a('g', tor(0.04, 0.005), 0, -0.415, 0, H)
      for (const q of SD)
        p.a('s', cyl(0.014, 0.014, 0.2, 14), q * 0.03, -0.17, -0.05).a(
          'c',
          cyl(0.007, 0.007, 0.15, 10),
          q * 0.03,
          -0.33,
          -0.05,
        )
      p.to(sn, M)
      p = part()
        .a('d', rb(0.1, 0.035, 0.25, 0.012), 0, -0.0665, 0.05)
        .a('r', rb(0.104, 0.012, 0.254, 0.004), 0, -0.079, 0.05)
        .a('p', rb(0.085, 0.05, 0.13, 0.02), 0, -0.03, 0.075, 0.22)
        .a('p', rb(0.092, 0.028, 0.07, 0.01), 0, -0.058, 0.15)
        .a('c', cyl(0.03, 0.03, 0.04, 20), 0, -0.055, -0.06, H)
        .a('g', tor(0.03, 0.004), 0, -0.055, -0.081)
      for (const q of SD) p.a('c', rb(0.014, 0.07, 0.05, 0.005), q * 0.048, -0.03, 0)
      p.to(ft, M)
      r.legs.push({ s, th, sn, ft })
    }
    return r
  }

  function pose(md, s, b, r) {
    const L = s > 0 ? 0 : PI
    switch (md) {
      case 0: {
        const a = Math.pow(0.5 + 0.5 * Math.cos(PI * b + L), 2)
        return [-0.35 - 0.75 * a, 0.22, 0.1, 1.25 + 0.45 * a, 0.15, 0, 1.35, 0, 0, 0.9]
      }
      case 1: {
        const w = PI * b * 0.5 + s * 0.9 + r.ph,
          a = Math.sin(w),
          c = Math.sin(w - 0.9)
        return [
          -0.25 + 0.2 * c,
          0.6 + 0.45 * a,
          0.3 * c,
          0.55 + 0.22 * (1 + c),
          0.45 * Math.sin(w - 1.8),
          0.3 * a,
          0.2,
          0.3,
          0,
          0.3,
        ]
      }
      case 2: {
        const a = Math.sin(PI * b + L + r.ph * 0.3)
        return [0.3 * a - 0.12, 0.17, -0.1 * a, 0.75 + 0.3 * a, 0.2 * a, 0, 0.75, 0.05, 0, 0.6]
      }
      case 3: {
        const n = Math.floor(b),
          o = s > 0 ? 0 : 1,
          q = ss(0, 0.22, fr(b)),
          A = RP[(n + o) & 1],
          B = RP[(n + 1 + o) & 1]
        return A.map((v, k) => v + (B[k] - v) * q)
      }
      default: {
        const up = (Math.floor(b / 4) + r.i) & 1 ? 1 : -1,
          w = Math.sin(PI * b)
        return s === up
          ? [-2.45 + 0.15 * w, 0.35, 0.2, 0.3 + 0.15 * w, 0.25, 0, 1.1, 0, 1, 0.2]
          : [-0.15, 0.32, -0.3, 1.6, 0.6, 0, 1.3, 0, 0, 0.8]
      }
    }
  }

  const DOWN = new T.Vector3(0, -1, 0),
    FWD = new T.Vector3(0, 0, 1),
    Hp = new T.Vector3(),
    D = new T.Vector3(),
    N = new T.Vector3(),
    K = new T.Vector3(),
    W = new T.Vector3()
  function anim(r, t, low, hit, high, lead) {
    const b = (t - 0.68) / 0.6,
      bt = b + r.lag,
      isL = lead === r.i ? 1 : 0,
      F = isL * Math.pow(Math.sin(PI * fr(bt / 4)), 2),
      A = r.amp * (0.85 + 0.3 * low)
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(2 * PI * bt), 2),
      sw = Math.sin(PI * bt + r.ph)
    const dip = 0.012 + (0.022 + 0.035 * low + 0.02 * F) * pulse
    r.pel.position.set(0.034 * sw * A, 1.01 - dip, 0)
    r.pel.rotation.set(
      0.035 * pulse + 0.03 * hit,
      0.13 * Math.sin(PI * bt * 0.5 + r.ph) * A + 0.1 * F * Math.sin(PI * bt),
      -0.065 * sw * A,
    )
    r.wa.rotation.set(0.04 * pulse + 0.05 * hit, -0.45 * r.pel.rotation.y, 0.055 * sw * A)
    r.ch.rotation.set(
      0.045 * Math.sin(2 * PI * bt + 0.7) + 0.06 * hit + 0.06 * F * Math.sin(PI * bt),
      -0.35 * r.pel.rotation.y + 0.09 * Math.sin(t * 0.23 + r.ph) + 0.16 * F * Math.sin(PI * bt * 0.5),
      0.04 * sw * A + 0.025 * Math.sin(t * 0.31),
    )
    r.nk.rotation.set(-0.03 + 0.085 * pulse * (0.5 + low), 0.14 * Math.sin(t * 0.41 + r.ph), 0.035 * sw)
    r.hd.rotation.set(
      0.05 * Math.sin(2 * PI * bt + 1) - 0.06 * F,
      0.26 * Math.sin(t * 0.29 + r.ph * 2) + 0.1 * Math.sin(PI * bt * 0.5),
      0.06 * sw + 0.04 * Math.sin(t * 0.53 + r.ph),
    )
    // face
    const op = Math.min(1, high * (0.55 + 0.45 * F) + 0.35 * hit)
    r.jaw.rotation.x = [0.02 + 0.3 * op, 0.01 + 0.14 * op, 0.02 + 0.26 * op][r.i]
    const pb = fr(t / 3.7 + r.ph * 0.1),
      bl = 1 - 0.9 * Math.max(0, 1 - Math.abs(pb - 0.5) / 0.025)
    r.eyes.forEach((e, k) => {
      const ap = r.i === 1 ? 0.85 + 0.3 * high : 1
      e.scale.set(ap, ap * bl, 1)
      if (r.i === 2) e.rotation.z = (k ? 1 : -1) * (0.6 * t + 0.8 * hit)
    })
    r.M.e.emissiveIntensity = 1.8 + 1.4 * isL + 1.8 * high + 1.2 * hit
    // arms
    const m = t / 9.6 + r.i * 0.37,
      k = Math.floor(m),
      f = ss(0.8, 1, fr(m)),
      ma = hash(k, r.seed) & 3,
      mb = hash(k + 1, r.seed) & 3
    for (const a of r.arms) {
      const s = a.s,
        P0 = pose(ma, s, bt, r),
        P1 = pose(mb, s, bt, r),
        P4 = pose(4, s, bt, r)
      const [sx, sz, sy, e, wz, wy, c, sp, pt, th] = P0.map((v, n) => {
        const x = v + (P1[n] - v) * f
        return x + (P4[n] - x) * F * 0.95
      })
      a.sh.rotation.set(sx - 0.12 * hit * (1 - F), s * sy, s * Math.max(0.12, sz))
      a.sh.position.y = 0.28 + 0.012 * hit
      a.el.rotation.x = -Math.min(2.1, Math.max(0.08, e + 0.15 * hit))
      a.hn.rotation.set(-0.1 + 0.35 * wz, s * wy, -s * 0.5 * wz)
      a.fs.forEach(([f1, f2], j) => {
        let cc =
          c * (j === 3 ? 1 - pt : 1) +
          0.16 * high * Math.sin(PI * bt + j * 0.8 + s) +
          0.05 * Math.sin(t * 1.7 + j + r.ph)
        cc = Math.max(0, Math.min(1.5, cc))
        f1.rotation.set((j - 1.5) * sp * 0.14, 0, -s * cc * 0.95)
        f2.rotation.z = -s * cc * 1.1
      })
      a.t1.rotation.set(-0.45 - 0.35 * th, 0, -s * (0.25 + 0.35 * th))
      a.t2.rotation.z = -s * 0.8 * th
    }
    // legs: analytic two-bone IK, feet locked
    for (const l of r.legs) {
      Hp.set(l.s * 0.11, -0.05, 0)
        .applyEuler(r.pel.rotation)
        .add(r.pel.position)
      D.subVectors(l.ft.position, Hp)
      const L = Math.min(D.length(), 0.935)
      D.normalize()
      const ca = L / 0.94,
        sa = Math.sqrt(Math.max(0, 1 - ca * ca))
      N.copy(FWD).addScaledVector(D, -FWD.dot(D)).normalize()
      K.copy(Hp)
        .addScaledVector(D, 0.47 * ca)
        .addScaledVector(N, 0.47 * sa)
      l.th.position.copy(Hp)
      l.th.quaternion.setFromUnitVectors(DOWN, W.subVectors(K, Hp).normalize())
      l.sn.position.copy(K)
      l.sn.quaternion.setFromUnitVectors(DOWN, W.subVectors(l.ft.position, K).normalize())
    }
  }

  const R = [0, 1, 2].map(robot)
  const PL = [
    [0, 0, 0, 0],
    [-1.95, 0, -0.85, 0.12],
    [1.95, 0, -0.85, -0.12],
  ]
  R.forEach((r, n) => {
    r.root.position.set(PL[n][0], PL[n][1], PL[n][2])
    r.root.rotation.y = PL[n][3]
    root.add(r.root)
  })
  const update = (t, low = 0, hit = 0, high = 0, lead = 0) => {
    for (const r of R) anim(r, t, low, hit, high, lead | 0)
  }
  update(0)
  return { root, update }
}
