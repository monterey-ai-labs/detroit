import * as T from 'three'

export function build() {
  const root = new T.Group()
  let sd0 = 20241219
  const rnd = () => {
    sd0 = (sd0 * 1664525 + 1013904223) >>> 0
    return sd0 / 4294967296
  }
  const D = new T.Object3D()
  D.rotation.order = 'ZXY'
  const box = new T.BoxGeometry(1, 1, 1)
  const cyl = new T.CylinderGeometry(1, 1, 1, 28)
  const std = (c, r, m, o) =>
    new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o || {}))
  const M = {
    conc: std(0x24272b, 0.92, 0.25),
    steel: std(0x4a5158, 0.5, 0.9),
    dark: std(0x15181b, 0.65, 0.75),
    brass: std(0xc08c3c, 0.3, 1),
    rust: std(0xffffff, 0.88, 0.45),
    patina: std(0x356a60, 0.62, 0.65),
    ram: std(0x5b6269, 0.4, 0.95),
    open: std(0xb5822f, 0.35, 1, { side: T.DoubleSide }),
  }
  const EM = new T.MeshBasicMaterial({ color: 0xffffff })
  const PATCH = new T.MeshBasicMaterial({
    color: new T.Color(1.2, 0.5, 0.16),
    transparent: true,
    opacity: 0.15,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const lists = []
  const L = (geo, mat, parent, col) => {
    const l = { geo, mat, parent: parent || root, col: !!col, a: [] }
    lists.push(l)
    return l
  }
  const add = (l, x, y, z, sx, sy, sz, rx, ry, rz, c) => {
    l.a.push([
      x,
      y,
      z,
      sx === undefined ? 1 : sx,
      sy === undefined ? 1 : sy,
      sz === undefined ? 1 : sz,
      rx || 0,
      ry || 0,
      rz || 0,
      c,
    ])
    return l.a.length - 1
  }
  const C3 = new T.Color()
  function fin() {
    for (const l of lists) {
      if (!l.a.length) continue
      const m = new T.InstancedMesh(l.geo, l.mat, l.a.length)
      l.a.forEach((v, i) => {
        D.position.set(v[0], v[1], v[2])
        D.rotation.set(v[6], v[7], v[8])
        D.scale.set(v[3], v[4], v[5])
        D.updateMatrix()
        m.setMatrixAt(i, D.matrix)
        if (l.col) {
          const c = v[9] || [1, 1, 1]
          C3.setRGB(c[0], c[1], c[2])
          m.setColorAt(i, C3)
        }
      })
      m.frustumCulled = false
      l.mesh = m
      l.parent.add(m)
    }
  }
  const Cn = L(box, M.conc),
    S = L(box, M.steel),
    K = L(box, M.dark),
    B = L(box, M.brass),
    R = L(box, M.rust, root, true)
  const W = L(box, EM, root, true),
    ST = L(box, EM, root, true),
    LM = L(box, EM, root, true),
    GL = L(box, EM, root, true),
    GP = L(box, PATCH)
  const CS = L(cyl, M.steel),
    CB = L(cyl, M.brass),
    CP = L(cyl, M.patina),
    E = L(cyl, EM, root, true)
  const SH = L(new T.CylinderGeometry(0.42, 1, 1, 28, 1, true), M.open)
  const TB = L(new T.TorusGeometry(1, 0.02, 10, 64), M.brass)
  const ARCB = L(new T.TorusGeometry(1, 0.012, 10, 96, Math.PI), M.brass),
    ARCS = L(new T.TorusGeometry(1, 0.01, 10, 96, Math.PI), M.steel)
  const RY = L(box, EM, root, true),
    SP = L(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.patina)
  const FLR = L(new T.RingGeometry(0.975, 1, 96), EM, root, true)
  const CH = L(box, M.dark),
    CBY = L(box, M.ram),
    CTP = L(cyl, M.brass),
    RAM = L(box, M.ram),
    ROD = L(cyl, M.brass)
  const AU = L(box, M.steel),
    AF = L(box, M.brass),
    AT = L(box, EM, root, true)
  // ---------- shell
  add(Cn, -14.2, 7.5, 0, 0.4, 15, 48.8)
  add(Cn, 14.2, 7.5, 0, 0.4, 15, 48.8)
  add(Cn, 0, 7.5, -24.2, 29, 15, 0.4)
  add(Cn, 0, 7.5, 24.2, 29, 15, 0.4)
  add(Cn, 0, 15.15, 0, 29, 0.3, 49)
  for (const sd of [-1, 1]) {
    add(K, sd * 13.75, 0.5, 0, 0.5, 1, 48)
    add(B, sd * 13.48, 1.2, 0, 0.05, 0.1, 48)
    add(B, sd * 13.48, 12.55, 0, 0.05, 0.08, 48)
    add(CS, sd * 13.4, 1.9, 0, 0.16, 48, 0.16, Math.PI / 2)
    add(CS, sd * 13.3, 3.0, 0, 0.1, 48, 0.1, Math.PI / 2)
    for (let z = -22; z <= 22; z += 4) add(CB, sd * 13.4, 1.9, z, 0.2, 0.25, 0.2, Math.PI / 2)
    for (let k = 0; k < 11; k++) {
      const zc = -20 + 4 * k
      add(W, sd * 13.8, 4.7, zc, 0.1, 3.1, 2.4, 0, 0, 0, [1, 1, 1])
      add(W, sd * 13.8, 9.7, zc, 0.1, 5.6, 2.4)
      add(W, sd * 13.8, 13.2, zc, 0.1, 0.9, 1.3)
      for (const y of [3.1, 4.7, 6.3, 7.4, 9.7, 12.5]) add(K, sd * 13.68, y, zc, 0.18, 0.1, 2.5)
      add(K, sd * 13.68, 9.7, zc, 0.18, 5.6, 0.08)
      add(K, sd * 13.68, 4.7, zc, 0.18, 3.1, 0.08)
      for (const o of [-1.25, 1.25]) add(B, sd * 13.66, 7.9, zc + o, 0.2, 9.8, 0.1)
      add(GP, sd * 9.9, 0.02, zc, 7, 0.01, 1.3, 0, -sd * 0.3, 0)
    }
    for (let k = 0; k < 12; k++) {
      const zp = -22 + 4 * k
      add(S, sd * 13.45, 7.5, zp, 0.7, 15, 1.1)
      add(S, sd * 13.1, 7.5, zp, 0.3, 15, 0.7)
      add(B, sd * 13.0, 14.3, zp, 0.4, 0.25, 0.9)
      add(B, sd * 13.0, 1.3, zp, 0.4, 0.2, 0.9)
      add(K, sd * 13.3, 0.5, zp, 0.8, 1, 1.3)
      add(ST, sd * 12.9, 6.5, zp, 0.07, 11, 0.16, 0, 0, 0, [1, 1, 1])
    }
    for (let z = -22; z <= 22; z += 2) {
      add(S, sd * 11.3, 8.55, z, 0.06, 1, 0.06)
    }
    add(B, sd * 11.3, 9.05, 0, 0.07, 0.07, 46)
    add(S, sd * 11.3, 8.5, 0, 0.05, 0.05, 46)
    add(K, sd * 12.5, 8, 0, 2.6, 0.12, 46)
    add(S, sd * 11.35, 7.85, 0, 0.1, 0.3, 46)
    for (let z = -22; z <= 22; z += 4) {
      add(S, sd * 13, 7.2, z, 1.8, 0.1, 0.12, 0, 0, sd * 0.75)
      add(ST, sd * 11.45, 7.7, z + 2, 0.07, 0.07, 1.6, 0, 0, 0, [1, 1, 1])
    }
    for (let z = -20; z <= 20; z += 8) {
      const x = sd * 10
      add(S, x, 6.9, z, 0.12, 13.8, 0.8)
      add(S, x - 0.36, 6.9, z, 0.1, 13.8, 0.1)
      add(S, x + 0.36, 6.9, z, 0.1, 13.8, 0.1)
      add(K, x, 0.35, z, 1.2, 0.7, 1.2)
      add(B, x, 0.78, z, 1.3, 0.1, 1.3)
      add(B, x, 13.7, z, 1.1, 0.2, 1.1)
      add(ST, x - sd * 0.1, 6, z, 0.05, 9, 0.2, 0, 0, 0, [1, 1, 1])
      for (let y = 2; y < 13; y += 1.6) add(CB, x, y, z + 0.45, 0.04, 0.1, 0.04, Math.PI / 2)
    }
    add(S, sd * 9, 11.5, 0, 0.2, 0.22, 48)
    add(K, sd * 9, 11.75, 0, 0.5, 0.08, 48)
    for (let j = 0; j < 8; j++) {
      const z = -21 + 6 * j,
        x = sd * 8
      add(K, x, 13.4, z, 0.03, 3.3, 0.03)
      add(SH, x, 10.9, z, 0.85, 0.7, 0.85)
      add(E, x, 10.55, z, 0.7, 0.04, 0.7, 0, 0, 0, [1, 1, 1])
      add(TB, x, 11.3, z, 0.42, 0.42, 0.42, Math.PI / 2)
      const x2 = sd * 3.4
      add(K, x2, 13.8, z + 3, 0.03, 2.5, 0.03)
      add(SH, x2, 12.2, z + 3, 0.6, 0.5, 0.6)
      add(E, x2, 11.95, z + 3, 0.5, 0.04, 0.5)
    }
    for (let j = 0; j < 10; j++) add(LM, sd * 5.5, 12.3, -20 + 4.4 * j, 0.3, 0.1, 3.2, 0, 0, 0, [1, 1, 1])
    for (let i = 0; i < 14; i++) {
      add(CH, 0, 0, 0)
    }
  }
  for (let z = -22; z <= 22; z += 4) {
    add(S, 0, 14.6, z, 28, 0.26, 0.3)
    add(S, 0, 12.8, z, 28, 0.2, 0.3)
    for (let c = -13; c <= 13; c += 2) {
      add(S, c, 13.7, z, 0.1, 1.8, 0.12)
      add(S, c, 13.7, z, 0.1, 2.7, 0.1, 0, 0, ((c / 2 + 7) % 2 ? 1 : -1) * 0.733)
    }
    add(S, -14, 13.7, z, 0.2, 1.8, 0.3)
    add(S, 14, 13.7, z, 0.2, 1.8, 0.3)
  }
  for (const x of [-10, -5, 0, 5, 10]) {
    add(S, x, 12.45, 0, 0.5, 0.4, 48)
    add(K, x, 12.7, 0, 0.8, 0.06, 48)
  }
  add(K, 0, 9, -20.5, 22, 0.12, 2)
  add(S, 0, 10, -19.5, 22, 0.06, 0.06)
  add(B, 0, 9.9, -19.5, 22, 0.05, 0.05)
  // back wall
  for (let i = 0; i < 31; i++) {
    const a = 0.14 + (i * (Math.PI - 0.28)) / 30,
      k = i % 2
    add(
      RY,
      Math.cos(a) * 8,
      2.5 + Math.sin(a) * 8,
      -23.9,
      k ? 0.12 : 0.24,
      9,
      0.05,
      0,
      0,
      a - Math.PI / 2,
      [1, 1, 1],
    )
  }
  for (const r of [12.5, 10.8, 9.2]) add(ARCB, 0, 2.5, -23.8, r, r, 0.5)
  for (const r of [7.8, 5.5]) add(ARCS, 0, 2.5, -23.75, r, r, 0.5)
  for (let x = -13; x <= 13; x += 2) add(ST, x, 1.2, -23.9, 0.16, 2.2, 0.1, 0, 0, 0, [1, 1, 1])
  add(K, 0, 0.5, -23.8, 28, 1, 0.5)
  add(B, 0, 1.1, -23.7, 28, 0.08, 0.08)
  for (let x = -13; x <= 13; x += 2.6) add(S, x, 7, -23.85, 0.4, 14, 0.3)
  // towers
  for (const sd of [-1, 1]) {
    add(K, sd * 5.4, 4.8, -9.3, 0.45, 9.6, 0.4)
    add(B, sd * 5.4, 9.7, -9.3, 0.6, 0.15, 0.55)
    add(B, sd * 5.4, 0.1, -9.3, 0.9, 0.2, 0.9)
    for (let j = 0; j < 14; j++)
      add(ST, sd * 5.4, 0.6 + j * 0.62, -9.05, 0.14, 0.5, 0.08, 0, 0, 0, [1, 1, 1])
  }
  // distant machinery
  for (const sd of [-1, 1]) {
    for (const px of [7.5, 11.5]) {
      const x = sd * px
      add(S, x - 1.3, 4.6, -18, 0.5, 9.2, 1)
      add(S, x + 1.3, 4.6, -18, 0.5, 9.2, 1)
      add(S, x, 9.5, -18, 3.6, 1.2, 1.4)
      add(K, x, 0.5, -18, 3.2, 1, 1.8)
      add(B, x, 8.85, -17.2, 3.6, 0.08, 0.08)
      add(RAM, 0, 0, 0)
      add(ROD, 0, 0, 0)
      add(GL, x, 1.05, -18, 2.4, 0.06, 1.2, 0, 0, 0, [1, 1, 1])
    }
    for (const tx of [3.2, -3.2]) {
    }
    const tx = sd * 3.4
    add(CP, tx, 3.5, -21, 1.35, 7, 1.35)
    add(SP, tx, 7, -21, 1.35, 1.35, 1.35)
    for (const y of [1.2, 3.5, 5.8]) add(CB, tx, y, -21, 1.4, 0.12, 1.4)
    add(CS, sd * 6.3, 7.5, -22.7, 0.28, 15, 0.28)
    add(TB, sd * 6.3, 5, -22.4, 0.5, 0.5, 0.5)
    for (const x of [-4, 4]) add(CS, x, 10.4, -22.6, 0.3, 27, 0.3, 0, 0, Math.PI / 2)
  }
  add(CS, 0, 9.4, -22.6, 0.4, 27, 0.4, 0, 0, Math.PI / 2)
  add(CS, 0, 11.4, -22.6, 0.25, 27, 0.25, 0, 0, Math.PI / 2)
  for (let x = -12; x <= 12; x += 3) add(CB, x, 9.4, -22.6, 0.45, 0.2, 0.45, 0, 0, Math.PI / 2)
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 1 : -1) * (6.8 + 2.6 * Math.floor(i / 2))
    add(CS, x, 0.4, -14, 0.9, 0.8, 0.9)
    add(CB, x, 0.85, -14, 0.95, 0.08, 0.95)
    add(AU, 0, 0, 0)
    add(AF, 0, 0, 0)
    add(AT, 0, 0, 0, 0, 0, 0, 0, 0, 0, [1, 1, 1])
  }
  // floor inlays
  for (const sd of [-1, 1]) {
    add(B, sd * 7, 0.012, 0, 0.07, 0.02, 48)
    add(B, sd * 7.4, 0.012, 0, 0.02, 0.02, 48)
  }
  for (const r of [5.2, 5.9, 6.6]) add(FLR, 0, 0.016, 0, r, r, 1, -Math.PI / 2, 0, 0, [1, 1, 1])
  for (let z = -22; z <= 22; z += 4) add(B, 0, 0.012, z, 14, 0.02, 0.05)
  // streaks & grunge
  for (let i = 0; i < 70; i++) {
    const sd = rnd() < 0.5 ? -1 : 1,
      h = 1 + rnd() * 5,
      z = -22 + rnd() * 44,
      y = 1 + rnd() * 11,
      c = 0.15 + rnd() * 0.25
    add(R, sd * 13.46, y, z, 0.03, h, 0.1 + rnd() * 0.3, 0, 0, 0, [c * 1.3, c * 0.6, c * 0.35])
  }
  // ---------- flywheel
  const fw = new T.Group()
  fw.position.set(0, 3.4, -7)
  root.add(fw)
  const rot = new T.Group(),
    rot2 = new T.Group()
  rot2.position.z = 0.06
  fw.add(rot, rot2)
  const FS = L(box, M.steel, rot),
    FB = L(box, M.brass, rot),
    FE = L(new T.TorusGeometry(1, 0.026, 14, 160), EM, rot, true),
    FT = L(box, EM, rot, true)
  const FST = L(new T.TorusGeometry(1, 0.03, 10, 128), M.steel, rot),
    FR = L(new T.TorusGeometry(3.2, 0.17, 18, 180), M.steel, rot),
    FR2 = L(new T.TorusGeometry(3.2, 0.04, 10, 160), M.brass, rot)
  const FBO = L(cyl, M.brass, rot),
    FHB = L(cyl, M.steel, rot),
    FC = L(cyl, EM, rot, true),
    FBL = L(box, M.dark, rot),
    FBL2 = L(box, M.steel, rot2)
  const FD = L(cyl, EM, fw, true),
    FX = L(cyl, M.dark, fw),
    FBZ = L(new T.TorusGeometry(3.65, 0.07, 12, 160), M.brass, fw),
    FL = L(box, M.steel, fw),
    FP = L(box, M.brass, fw)
  const rings = [3.05, 2.75, 2.45, 2.15, 1.85, 1.15]
  rings.forEach((r, i) => {
    add(FE, 0, 0, 0.03, r, r, r, 0, 0, 0, [1, 1, 1])
    add(FST, 0, 0, -0.05, r + 0.13, r + 0.13, r + 0.13)
  })
  add(FR, 0, 0, 0)
  add(FR2, 0, 0, 0.17)
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * 6.2832
    add(FS, Math.cos(a) * 3.42, Math.sin(a) * 3.42, 0, 0.22, 0.3, 0.3, 0, 0, a - Math.PI / 2)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832
    add(FS, Math.cos(a) * 1.8, Math.sin(a) * 1.8, -0.12, 0.14, 2.6, 0.1, 0, 0, a - Math.PI / 2)
    add(FB, Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0.02, 0.16, 0.16, 0.12, 0, 0, a - Math.PI / 2)
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * 6.2832
    add(FT, Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0.05, 0.04, 0.16, 0.03, 0, 0, a - Math.PI / 2, [1, 1, 1])
  }
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 6.2832
    add(FBL, Math.cos(a) * 1.45, Math.sin(a) * 1.45, -0.02, 0.56, 0.26, 0.02, 0.55, 0, a)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.2832
    add(FBL2, Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0, 0.55, 0.24, 0.02, -0.6, 0, a)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832
    add(FBO, Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.4, 0.05, 0.08, 0.05, Math.PI / 2)
  }
  add(FHB, 0, 0, 0.1, 0.55, 0.9, 0.55, Math.PI / 2)
  add(FBO, 0, 0, 0.5, 0.42, 0.08, 0.42, Math.PI / 2)
  add(FC, 0, 0, 0.56, 0.3, 0.05, 0.3, Math.PI / 2, 0, 0, [1, 1, 1])
  add(FD, 0, 0, -0.38, 3, 0.05, 3, Math.PI / 2, 0, 0, [1, 1, 1])
  add(FX, 0, 0, -0.5, 3.75, 0.2, 3.75, Math.PI / 2)
  add(FBZ, 0, 0, 0.1)
  for (const sd of [-1, 1]) {
    add(FL, sd * 2.8, -2.5, -0.45, 0.5, 2.3, 0.5, 0, 0, sd * 0.588)
    add(FP, sd * 3.4, -3.3, -0.45, 1, 0.1, 0.6)
  }
  add(FL, 0, -3.3, -0.45, 8, 0.2, 2)
  add(FP, 0, -3.18, 0.5, 8, 0.05, 0.06)
  // ---------- build & update
  for (const batch of [CH, CBY, CTP]) while (batch.a.length < 28) add(batch, 0, 0, 0)
  fin()
  const col = (l, i, r, g, b, k) => {
    C3.setRGB(r * k, g * k, b * k)
    l.mesh.setColorAt(i, C3)
  }
  const M4 = new T.Matrix4(),
    Q = new T.Quaternion(),
    V = new T.Vector3(),
    V2 = new T.Vector3(),
    EU = new T.Euler(0, 0, 0, 'ZXY')
  const setM = (l, i, x, y, z, sx, sy, sz, rz) => {
    EU.set(0, 0, rz || 0)
    Q.setFromEuler(EU)
    M4.compose(V.set(x, y, z), Q, V2.set(sx, sy, sz))
    l.mesh.setMatrixAt(i, M4)
  }
  const loc = (l, i, o, x, y, z, sx, sy, sz) => {
    M4.compose(V.set(x, y, z), Q.identity(), V2.set(sx, sy, sz))
    M4.premultiply(o.matrixWorld)
    l.mesh.setMatrixAt(i, M4)
  }
  const arms = []
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 1 : -1) * (6.8 + 2.6 * Math.floor(i / 2))
    const sh = new T.Object3D()
    sh.position.set(x, 0.9, -14)
    const p = new T.Object3D()
    p.position.y = 0.1
    const e = new T.Object3D()
    e.position.y = 2.8
    sh.add(p)
    p.add(e)
    arms.push({ sh, p, e })
  }
  // strip meta (in creation order)
  const stM = ST.a.map((v, i) => {
    const x = v[0],
      y = v[1],
      z = v[2]
    let kind = (Math.round((z + 22) / 4) + (x > 0 ? 1 : 0)) % 2
    return { kind, ph: z * 0.5 + x * 0.2, tw: -1, sd: x > 0 ? 1 : -1, i }
  })
  let tj = 0
  stM.forEach((m) => {
    const v = ST.a[m.i]
    if (Math.abs(Math.abs(v[0]) - 5.4) < 0.01 && v[2] === -9.05) {
      m.tw = Math.round((v[1] - 0.6) / 0.62)
      m.kind = v[0] > 0 ? 1 : 0
    }
  })
  const wI = W.a.map(() => 0.7 + 0.6 * rnd())
  const CY = [0.08, 0.95, 1.4],
    OR = [1.6, 0.55, 0.08],
    CPR = [1.5, 0.6, 0.17]
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
  function update(t, low, hit, high, lead) {
    low = low || 0
    hit = hit || 0
    high = high || 0
    lead = lead | 0
    const b = (t - 0.68) / 0.6,
      bi = Math.floor(b),
      fr = b - bi,
      ev = Math.exp(-fr * 4.5)
    // flywheel
    const ang = t * 0.15 + 0.2 * (bi + sm(fr / 0.5))
    rot.rotation.z = -ang
    rot2.rotation.z = ang * 2.2
    const head = (((b * 2) % 6) + 6) % 6
    for (let i = 0; i < rings.length; i++) {
      const w = Math.max(0, 1 - Math.abs(i - head) * 0.6)
      const lamp =
        t >= 95 && t < 154
          ? [0.08, 1.12, 2.65]
          : t > 174 && t < 215
            ? [2.45, 0.18, 0.095]
            : [2.6, 0.85, 0.16]
      col(FE, i, ...lamp, 0.65 + 0.5 * low + 1.1 * w * (0.4 + hit) + 0.3 * ev)
    }
    FE.mesh.instanceColor.needsUpdate = true
    for (let i = 0; i < 72; i++) {
      const cy = i % 6 === 0
      const w = 0.5 + 0.5 * Math.sin(i * 0.3 - b * 3)
      if (cy) col(FT, i, 0.1, 0.9, 1.3, 0.7 + 1.4 * ev * w + hit)
      else col(FT, i, 1.8, 0.6, 0.1, 0.5 + hit * w + 0.4 * low)
    }
    FT.mesh.instanceColor.needsUpdate = true
    col(FC, 0, 6, 2.4, 0.6, 0.9 + 0.5 * hit + 0.3 * ev)
    FC.mesh.instanceColor.needsUpdate = true
    col(FD, 0, 1.2, 0.35, 0.07, 0.5 + 0.5 * low + 0.4 * hit)
    FD.mesh.instanceColor.needsUpdate = true
    // strips
    for (let n = 0; n < stM.length; n++) {
      const m = stM[n]
      const base = m.kind ? OR : CY
      let I
      if (m.tw >= 0) {
        const h = (b * 5) % 16,
          d = Math.abs(m.tw - h)
        I = 0.2 + 1.8 * Math.max(0, 1 - d * 0.45) + 0.8 * hit
      } else {
        const w = 0.5 + 0.5 * Math.sin(m.ph - b * 2.4)
        I = 0.28 + 1.2 * ev * w + 0.9 * hit * w + 0.4 * low + 0.15
      }
      if ((lead === 1 && !m.kind) || (lead === 2 && m.kind)) I *= 1.5
      col(ST, n, base[0], base[1], base[2], I)
    }
    ST.mesh.instanceColor.needsUpdate = true
    for (let n = 0; n < W.a.length; n++) {
      const k = wI[n] * (1.5 + 0.35 * Math.sin(t * 0.12 + n * 0.7) + 0.5 * low + 0.25 * ev)
      col(W, n, 1.5, 0.68, 0.22, k)
    }
    W.mesh.instanceColor.needsUpdate = true
    for (let n = 0; n < RY.a.length; n++) {
      const w = 0.5 + 0.5 * Math.sin(n * 0.6 - b * 1.6)
      const c = n % 5 === 0 ? CY : CPR
      col(RY, n, c[0], c[1], c[2], 0.35 + 0.5 * low + 1 * ev * w + 0.5 * hit * w)
    }
    RY.mesh.instanceColor.needsUpdate = true
    for (let n = 0; n < LM.a.length; n++) col(LM, n, 2.2, 1.5, 0.9, 0.8 + 0.5 * hit + 0.2 * low)
    LM.mesh.instanceColor.needsUpdate = true
    for (let n = 0; n < E.a.length; n++) col(E, n, 3.2, 2, 1, 0.85 + 0.25 * low + 0.35 * hit)
    E.mesh.instanceColor.needsUpdate = true
    for (let n = 0; n < 3; n++) {
      const r = n % 2 ? OR : CY
      col(
        FLR,
        n,
        r[0],
        r[1],
        r[2],
        0.3 + 1.1 * Math.max(0, 1 - Math.abs(n - head * 0.5) * 0.8) * (0.5 + ev) + 0.4 * hit,
      )
    }
    FLR.mesh.instanceColor.needsUpdate = true
    // presses
    let pi = 0
    for (const sd of [-1, 1])
      for (const px of [7.5, 11.5]) {
        const x = sd * px
        const f2 = (((b + 0.5 * pi) % 1) + 1) % 1,
          e2 = Math.exp(-f2 * 8)
        const y = 7.4 - 4.8 * e2
        setM(RAM, pi, x, y, -18, 2.2, 1.4, 1.1)
        const top = y + 0.7,
          len = 8.9 - top
        setM(ROD, pi, x, (8.9 + top) / 2, -18, 0.22, len, 0.22)
        col(GL, pi, 1.8, 0.6, 0.1, 0.15 + 3.2 * e2 * e2)
        pi++
      }
    RAM.mesh.instanceMatrix.needsUpdate = true
    ROD.mesh.instanceMatrix.needsUpdate = true
    GL.mesh.instanceColor.needsUpdate = true
    // carriers
    let ci = 0
    for (const sd of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const z = ((i * 3.2 + t * 0.45 + (sd > 0 ? 1.6 : 0)) % 44.8) - 22.4,
          x = sd * 9 + Math.sin(t * 0.8 + i) * 0.04
        setM(CH, ci, x, 10.8, z, 0.08, 1.4, 0.08)
        setM(CBY, ci, x, 9.6, z, 1, 0.8, 1.6)
        setM(CTP, ci, x, 10.1, z, 0.3, 0.2, 0.3)
        ci++
      }
    for (const batch of [CH, CBY, CTP]) batch.mesh.instanceMatrix.needsUpdate = true
    // arms
    arms.forEach((a, i) => {
      const ph = t * 2.618 + i * 1.1
      a.sh.rotation.y = 0.5 * Math.sin(t * 1.309 + i)
      a.p.rotation.z = 0.5 * Math.sin(ph)
      a.e.rotation.z = -0.9 + 0.7 * Math.sin(ph * 0.5 + i * 1.3)
      a.sh.updateMatrixWorld(true)
      loc(AU, i, a.p, 0, 1.4, 0, 0.4, 2.8, 0.4)
      loc(AF, i, a.e, 0, 1.1, 0, 0.3, 2.2, 0.3)
      loc(AT, i, a.e, 0, 2.3, 0, 0.22, 0.14, 0.22)
      col(AT, i, 0.1, 1, 1.4, 0.8 + 2.2 * ev)
    })
    AU.mesh.instanceMatrix.needsUpdate = true
    AF.mesh.instanceMatrix.needsUpdate = true
    AT.mesh.instanceMatrix.needsUpdate = true
    AT.mesh.instanceColor.needsUpdate = true
  }
  // carriers matrices must exist before first draw
  update(0, 0, 0, 0, 0)
  return { root, update }
}
