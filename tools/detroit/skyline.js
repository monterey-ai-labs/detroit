import * as T from 'three'

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

class Acc {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.i = []
    this.v = 0
  }
  vtx(x, y, z, n, k) {
    this.p.push(x, y, z)
    this.n.push(n[0], n[1], n[2])
    this.c.push(k[0], k[1], k[2])
    return this.v++
  }
  quad(a, b, c, d, n, k) {
    const s = this.v
    this.vtx(a[0], a[1], a[2], n, k)
    this.vtx(b[0], b[1], b[2], n, k)
    this.vtx(c[0], c[1], c[2], n, k)
    this.vtx(d[0], d[1], d[2], n, k)
    this.i.push(s, s + 1, s + 2, s, s + 2, s + 3)
  }
  box(cx, cy, cz, w, h, d, k) {
    const x0 = cx - w / 2,
      x1 = cx + w / 2,
      y0 = cy - h / 2,
      y1 = cy + h / 2,
      z0 = cz - d / 2,
      z1 = cz + d / 2
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], k)
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], k)
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], k)
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], k)
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], k)
  }
  win(x, y, z, tx, tz, w, h, nx, nz, k) {
    const ax = x - (tx * w) / 2,
      az = z - (tz * w) / 2,
      bx = x + (tx * w) / 2,
      bz = z + (tz * w) / 2
    this.quad(
      [ax, y - h / 2, az],
      [bx, y - h / 2, bz],
      [bx, y + h / 2, bz],
      [ax, y + h / 2, az],
      [nx, 0, nz],
      k,
    )
  }
  geo(g, x, y, z, k) {
    const p = g.attributes.position,
      n = g.attributes.normal,
      s = this.v
    for (let i = 0; i < p.count; i++)
      this.vtx(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z, [n.getX(i), n.getY(i), n.getZ(i)], k)
    const ix = g.index
    for (let i = 0; i < ix.count; i++) this.i.push(s + ix.getX(i))
  }
  mesh(mat) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    g.setIndex(new T.Uint32BufferAttribute(this.i, 1))
    g.computeBoundingSphere()
    const m = new T.Mesh(g, mat)
    m.frustumCulled = false
    return m
  }
}

const PV = `attribute vec3 aCol;attribute float aSize;uniform float uScale;varying vec3 vC;uniform vec3 uTint;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vC=aCol*uTint;
gl_PointSize=clamp(aSize*uScale*projectionMatrix[1][1]/max(-mv.z,0.1),1.6,70.0);gl_Position=projectionMatrix*mv;}`
const PF = `varying vec3 vC;uniform float uGain;
void main(){vec2 q=gl_PointCoord*2.0-1.0;float d=dot(q,q);float a=exp(-d*3.2)*(1.0-smoothstep(0.7,1.0,d));
gl_FragColor=vec4(vC*uGain,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
function pts(P, C, S) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('aCol', new T.Float32BufferAttribute(C, 3))
  g.setAttribute('aSize', new T.Float32BufferAttribute(S, 1))
  const m = new T.ShaderMaterial({
    uniforms: { uGain: { value: 1 }, uTint: { value: new T.Vector3(1, 1, 1) }, uScale: { value: 540 } },
    vertexShader: PV,
    fragmentShader: PF,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const o = new T.Points(g, m)
  o.frustumCulled = false
  return o
}

const WV = `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
const WF = `uniform float uT;uniform vec4 uL[40];uniform vec3 uC[40];varying vec3 vW;
void main(){
  vec3 P=vW;float t=uT;vec3 V=normalize(cameraPosition-P);
  vec2 g=vec2(sin(P.x*0.35+P.z*0.2+t*0.7)*0.5+sin(P.x*1.1-P.z*0.8-t*1.3)*0.25+sin(P.z*2.7+t*1.9)*0.12,
              sin(P.z*0.45-P.x*0.1+t*0.6)*0.5+sin(P.z*1.3+P.x*0.7+t*1.1)*0.25+sin(P.x*3.1-t*1.7)*0.12);
  vec3 N=normalize(vec3(g.x*0.07,1.0,g.y*0.07));
  float f=0.03+0.97*pow(1.0-max(dot(N,V),0.0),5.0);
  vec3 col=vec3(0.002,0.007,0.013)+vec3(0.018,0.036,0.07)*f;
  col+=vec3(0.09,0.045,0.02)*f*smoothstep(-45.0,-80.0,P.z);
  for(int i=0;i<40;i++){
    vec4 L=uL[i];float dz=P.z-L.y;if(dz<0.0)continue;
    float tt=(P.z-cameraPosition.z)/(L.y-cameraPosition.z);
    float xc=cameraPosition.x+(L.x-cameraPosition.x)*tt;
    float sh=(g.x*0.9+sin(P.z*0.8+t*0.5+L.x)*0.4)*(0.3+0.02*dz);
    float w=0.25+0.035*dz+0.03*L.z;
    float d=(P.x-xc-sh)/w;
    float len=exp(-dz/(5.0+L.z*0.8));
    float m=0.55+0.45*sin(P.z*2.1-t*1.3+L.x*1.3);
    col+=uC[i]*exp(-d*d)*len*m*L.w*(0.35+0.65*f);
  }
  gl_FragColor=vec4(col,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
const GV = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`
const GF = `varying vec2 vUv;void main(){
  float x=vUv.x*40.0;float v=0.6+0.4*sin(x*1.7)*sin(x*0.63+1.0);
  float a=exp(-vUv.y*3.2)*v;
  vec3 c=vec3(0.20,0.085,0.03)*a+vec3(0.02,0.05,0.12)*exp(-abs(vUv.y-0.45)*5.0)*0.6;
  gl_FragColor=vec4(c*0.8,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`

export function build() {
  const root = new T.Group()
  const R = rng(20517)
  const body = new Acc(),
    win = new Acc(),
    glow = new Acc(),
    glass = new Acc(),
    frame = new Acc(),
    rim = new Acc(),
    steel = new Acc()
  const lP = [],
    lC = [],
    lS = []
  const bP = [[], [], []],
    bC = [[], [], []],
    bS = [[], [], []]
  const WARM = [2.3, 1.1, 0.4]
  function lamp(x, y, z, cool) {
    const c = cool ? [1.3, 1.7, 2.4] : [2.4, 1.0, 0.3]
    lP.push(x, y, z, x, y, z)
    lC.push(c[0], c[1], c[2], c[0] * 0.14, c[1] * 0.14, c[2] * 0.14)
    lS.push(0.7, 5.5)
  }
  function beacon(x, y, z, g) {
    bP[g].push(x, y, z, x, y, z)
    bC[g].push(3.4, 0.25, 0.15, 0.5, 0.04, 0.02)
    bS[g].push(0.9, 5)
  }

  function facade(cx, cz, nx, nz, wd, y0, y1, cw, ch, p, hz) {
    const n = Math.floor(wd / cw),
      m = Math.floor((y1 - y0) / ch),
      tx = nz,
      tz = -nx
    for (let j = 0; j < m; j++) {
      const rb = R(),
        pr = p * (rb < 0.2 ? 0.25 : rb > 0.8 ? 1.6 : 1)
      for (let i = 0; i < n; i++) {
        if (R() > pr) continue
        const o = (i + 0.5 - n / 2) * cw,
          q = R()
        const c = q < 0.5 ? [1.9, 1.0, 0.38] : q < 0.82 ? [0.7, 1.1, 1.7] : [1.5, 1.4, 1.2]
        const k = 0.8 * (0.55 + R() * 0.9) * (1 - 0.55 * hz)
        win.win(
          cx + tx * o + nx * 0.05,
          y0 + (j + 0.5) * ch,
          cz + tz * o + nz * 0.05,
          tx,
          tz,
          cw * 0.56,
          ch * 0.5,
          nx,
          nz,
          [c[0] * k, c[1] * k, c[2] * k],
        )
      }
    }
  }
  function cylWin(cx, cz, r, y0, y1, N, ch, p) {
    const m = Math.floor((y1 - y0) / ch),
      wa = (2 * Math.PI * r) / N
    for (let j = 0; j < m; j++)
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2,
          s = Math.sin(th),
          c = Math.cos(th)
        if (s < -0.45 || R() > p) continue
        const q = R(),
          col = q < 0.45 ? [1.9, 1.0, 0.4] : q < 0.85 ? [0.75, 1.15, 1.7] : [1.5, 1.4, 1.2],
          k = 0.75 * (0.6 + R() * 0.8)
        win.win(
          cx + c * (r + 0.05),
          y0 + (j + 0.5) * ch,
          cz + s * (r + 0.05),
          s,
          -c,
          wa * 0.78,
          ch * 0.6,
          c,
          s,
          [col[0] * k, col[1] * k, col[2] * k],
        )
      }
  }

  // ---- generic skyline ----
  const HZC = [0.045, 0.065, 0.11]
  for (let gx = -264; gx <= 264; gx += 22)
    for (let r = 0; r < 7; r++) {
      const gz = -86 - r * 22
      if (gx > -58 && gx < 18 && gz > -140) continue
      if (R() < 0.08) continue
      const hz = Math.min(0.04 + 0.1 * r, 0.7),
        cw = 1.5 + 0.2 * r,
        ch = 1.25 + 0.15 * r
      const cnt = R() < 0.3 ? 2 : 1
      for (let b = 0; b < cnt; b++) {
        const w = (cnt > 1 ? 7 : 9) + R() * 8,
          d = (cnt > 1 ? 7 : 9) + R() * 8
        const cx = gx + (cnt > 1 ? (b ? 5 : -5) : 0) + (R() - 0.5) * 3,
          cz = gz + (cnt > 1 ? (R() - 0.5) * 6 : (R() - 0.5) * 3)
        const boost = Math.exp(-Math.pow((gx - 30) / 130, 2))
        let h = Math.min(34, (4 + Math.pow(R(), 1.7) * 24) * (0.6 + 0.9 * boost) + r * 1.2)
        if (h < 4) h = 4
        const u = R(),
          bc0 = [0.05 + u * 0.04, 0.06 + u * 0.04, 0.08 + u * 0.05]
        const col = bc0.map((v, i) => v + (HZC[i] - v) * hz)
        const y0 = -10,
          p = 0.22 + 0.3 * R()
        const isDeco = h > 14 && R() < 0.14
        const tier = (tcx, tcz, tw, td, ya, yb) => {
          body.box(tcx, (ya + yb) / 2, tcz, tw, yb - ya, td, col)
          if (tw > 3) {
            facade(tcx, tcz + td / 2, 0, 1, tw - 1, ya + 0.5, yb - 0.4, cw, ch, p, hz)
            const nx = tcx > 0 ? -1 : 1
            facade(tcx + (nx * tw) / 2, tcz, nx, 0, td - 1, ya + 0.5, yb - 0.4, cw, ch, p * 0.8, hz)
          }
        }
        let top
        if (isDeco) {
          const f = [
            [1, 0.58],
            [0.8, 0.2],
            [0.58, 0.14],
            [0.34, 0.08],
          ]
          let y = y0
          f.forEach((s, k) => {
            const hh = (h + 6) * s[1]
            tier(cx, cz, w * s[0], d * s[0], y, y + hh)
            y += hh
            if (k > 0)
              glow.box(cx, y, cz, w * s[0] * 1.03, 0.2, d * s[0] * 1.03, [
                WARM[0] * 0.9,
                WARM[1] * 0.9,
                WARM[2] * 0.9,
              ])
          })
          glow.box(cx - w / 2, y0 + h * 0.35, cz + d / 2, 0.16, h * 0.7, 0.16, [1.7, 0.8, 0.3])
          glow.box(cx + w / 2, y0 + h * 0.35, cz + d / 2, 0.16, h * 0.7, 0.16, [1.7, 0.8, 0.3])
          body.box(cx, y + 2, cz, 0.35, 4, 0.35, [0.12, 0.13, 0.16])
          top = y + 4
          beacon(cx, top + 0.2, cz, Math.floor(R() * 3))
        } else {
          const two = h > 10 && R() < 0.5
          if (two) {
            const h1 = h * 0.7
            tier(cx, cz, w, d, y0, y0 + h1)
            tier(cx, cz, w * 0.7, d * 0.7, y0 + h1, y0 + h)
          } else tier(cx, cz, w, d, y0, y0 + h)
          top = y0 + h
          body.box(cx + (R() - 0.5) * w * 0.3, top + 0.6, cz, w * 0.3, 1.2, d * 0.3, [0.04, 0.045, 0.06])
          if (h > 16) beacon(cx, top + 1.4, cz, Math.floor(R() * 3))
          if (R() < 0.25) glow.box(cx, top + 0.05, cz + d / 2, w * 0.9, 0.12, 0.12, [0.7, 1.3, 2.0])
        }
      }
    }

  // ---- Renaissance Center cluster ----
  const RX = -20,
    RZ = -100,
    GL = [0.025, 0.06, 0.115],
    FR = [0.16, 0.18, 0.23]
  const cyl = (r1, r2, h, x, y, z, k, g) => g.geo(new T.CylinderGeometry(r2, r1, h, 72, 1), x, y, z, k)
  const ring = (r, y, h, k) => cyl(r + 0.07, r + 0.07, h, RX0, y, RZ0, k, frame)
  let RX0 = RX,
    RZ0 = RZ
  // podium
  body.box(RX, -7.2, RZ, 46, 5.6, 36, [0.05, 0.06, 0.08])
  facade(RX, RZ + 18, 0, 1, 44, -9.6, -4.6, 1.6, 1.3, 0.5, 0)
  cyl(11, 11, 9, RX, -5.5, RZ, GL, glass)
  cylWin(RX, RZ, 11, -9.5, -2, 48, 1.2, 0.4)
  // central tower
  cyl(6.2, 6.2, 46, RX, 13, RZ, GL, glass)
  cylWin(RX, RZ, 6.2, -8.5, 35.5, 36, 1.1, 0.58)
  cyl(6.45, 6.45, 0.6, RX, 36, RZ, FR, frame)
  cyl(4.8, 4.8, 5, RX, 38.5, RZ, GL, glass)
  cylWin(RX, RZ, 4.8, 36.4, 40.8, 30, 1.1, 0.55)
  cyl(5.1, 5.1, 0.3, RX, 41, RZ, FR, frame)
  cyl(4.2, 3.9, 2.2, RX, 42.1, RZ, GL, glass)
  cyl(4.9, 4.9, 0.14, RX, 41.2, RZ, [3, 1.7, 0.7], glow)
  cyl(3.0, 3.0, 0.12, RX, 43.25, RZ, [3, 1.7, 0.7], glow)
  cyl(2.6, 2.2, 1.2, RX, 43.8, RZ, GL, glass)
  body.box(RX, 44.7, RZ, 0.2, 0.6, 0.2, [0.2, 0.2, 0.25])
  beacon(RX, 44.95, RZ, 0)
  for (let y = -6; y < 36; y += 4) {
    RX0 = RX
    RZ0 = RZ
    ring(6.2, y, 0.2, FR)
  }
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2
    rim.box(RX + Math.cos(a) * 6.32, 15.5, RZ + Math.sin(a) * 6.32, 0.13, 51, 0.13, [0.4, 0.9, 2.3])
  }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2
    rim.box(RX + Math.cos(a) * 4.9, 38.5, RZ + Math.sin(a) * 4.9, 0.1, 5, 0.1, [0.4, 0.9, 2.3])
  }
  // satellite towers
  ;[
    [-13.5, 13],
    [13.5, 13],
    [-13.5, -13],
    [13.5, -13],
  ].forEach(([ox, oz], q) => {
    const sx = RX + ox,
      sz = RZ + oz,
      top = 28 + (q % 2) * 1.2
    cyl(3.7, 3.7, top + 10, sx, (top - 10) / 2, sz, GL, glass)
    cylWin(sx, sz, 3.7, -8.5, top - 0.5, 24, 1.1, 0.55)
    cyl(3, 2.8, 2.4, sx, top + 1.2, sz, GL, glass)
    cyl(3.35, 3.35, 0.12, sx, top, sz, [3, 1.7, 0.7], glow)
    body.box(sx, top + 3, sz, 0.16, 1.6, 0.16, [0.2, 0.2, 0.25])
    beacon(sx, top + 3.9, sz, 1 + (q % 2))
    RX0 = sx
    RZ0 = sz
    for (let y = -6; y < top; y += 4) ring(3.7, y, 0.18, FR)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      rim.box(
        sx + Math.cos(a) * 3.78,
        (top - 10) / 2,
        sz + Math.sin(a) * 3.78,
        0.1,
        top + 10,
        0.1,
        [0.35, 0.8, 2.0],
      )
    }
    // link atrium
    body.box(
      (sx + RX) / 2,
      -5.5,
      (sz + RZ) / 2,
      Math.abs(ox) * 0.55,
      3,
      Math.abs(oz) * 0.55,
      [0.05, 0.06, 0.09],
    )
  })

  // ---- street lamps ----
  for (let x = -250; x <= 250; x += 7) {
    if (x > -46 && x < 6) continue
    lamp(x + (R() - 0.5) * 1.5, -2, -75 + (R() - 0.5) * 0.8, R() < 0.12)
  }
  for (let r = 1; r < 8; r++) {
    const z = -75 - r * 22
    for (let x = -256; x <= 256; x += 11) if (R() < 0.85) lamp(x + R() * 2, -2, z, R() < 0.2)
  }
  for (let gx = -253; gx <= 270; gx += 22) {
    for (let z = -84; z > -228; z -= 11) {
      if (gx > -52 && gx < 14 && z > -136) continue
      if (R() < 0.8) lamp(gx, -2, z + R() * 2, R() < 0.2)
    }
  }
  // ---- bridge ----
  const BZ = -58,
    TY = 22,
    HZ = 5.3,
    DK = -2
  const cableY = (x) => {
    if (x <= 40) {
      const u = (40 - x) / 25
      return TY - (TY - (DK + 0.8)) * Math.pow(u, 1.7)
    }
    if (x >= 80) {
      const u = (x - 80) / 25
      return TY - (TY - (DK + 0.8)) * Math.pow(u, 1.7)
    }
    const u = (x - 60) / 20
    return 1.2 + (TY - 1.2) * u * u
  }
  const SB = [0.1, 0.22, 0.5],
    SB2 = [0.07, 0.15, 0.36]
  steel.box(60, DK - 0.3, BZ, 90, 0.6, 2 * HZ + 1.2, SB2)
  steel.box(60, DK - 1.1, BZ, 90, 1, 2.4, SB2)
  steel.box(60, DK + 0.1, BZ - HZ, 90, 0.5, 0.35, SB)
  steel.box(60, DK + 0.1, BZ + HZ, 90, 0.5, 0.35, SB)
  ;[40, 80, 15, 105].forEach((x, k) => {
    const big = k < 2
    steel.box(x, -5.8, BZ, big ? 3.4 : 2, 7.4, 2 * HZ + 0.8, SB2)
    if (!big) return
    ;[-1, 1].forEach((s) => {
      steel.box(x, 6, BZ + s * HZ, 1.7, 32, 1.5, SB)
      steel.box(x, 20, BZ + s * HZ, 1.35, 6, 1.2, SB)
      steel.box(x, 23.2, BZ + s * HZ, 1.1, 0.8, 1, SB)
    })
    ;[3, 10, 17, 22.2].forEach((y) => steel.box(x, y, BZ, 1.2, 0.9, 2 * HZ, SB))
    beacon(x, TY + 2.2, BZ - HZ, 2)
    beacon(x, TY + 2.2, BZ + HZ, 2)
  })
  const bridgePositions = [],
    bCc = [],
    bSs = [],
    hang = [],
    hangC = []
  ;[-1, 1].forEach((s) => {
    const z = BZ + s * HZ,
      cp = []
    for (let x = 15; x <= 105.01; x += 1.5) cp.push(new T.Vector3(x, cableY(x), z))
    const curve = new T.CatmullRomCurve3(cp, false, 'centripetal')
    steel.geo(new T.TubeGeometry(curve, 220, 0.17, 6, false), 0, 0, 0, [0.16, 0.3, 0.62])
    for (let x = 15; x <= 105.01; x += 1.5) {
      bridgePositions.push(x, cableY(x) + 0.2, z)
      bCc.push(1, 1, 1)
      bSs.push(0.45)
    }
    for (let x = 17; x <= 103; x += 2.5) {
      if (Math.abs(x - 40) < 1.5 || Math.abs(x - 80) < 1.5) continue
      hang.push(x, cableY(x), z, x, DK + 0.3, z)
      hangC.push(0.3, 0.6, 1.6, 0.3, 0.6, 1.6)
    }
    for (let x = 16; x <= 104; x += 2) {
      bridgePositions.push(x, DK + 0.5, z + s * 0.3)
      bCc.push(0.9, 0.9, 0.9)
      bSs.push(0.35)
    }
    ;[40, 80].forEach((x) => {
      for (let y = -6; y < 22; y += 1.5) {
        bridgePositions.push(x, y, z + 0.85)
        bCc.push(1, 1, 1)
        bSs.push(0.35)
      }
    })
    for (let x = 20; x < 105; x += 10) lamp(x, 3.2, z - s * 0.7, false)
  })
  const bridgePts = pts(bridgePositions, bCc, bSs)

  // ---- materials & meshes ----
  const matBody = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0.35,
    envMapIntensity: 0.8,
  })
  const matWin = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const matGlow = new T.MeshBasicMaterial({ vertexColors: true })
  const matGlass = new T.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.9,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.3,
  })
  const matFrame = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.3 })
  const matRim = new T.MeshBasicMaterial({ vertexColors: true })
  const matSteel = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.8,
    roughness: 0.35,
    envMapIntensity: 1.1,
  })
  ;[
    [body, matBody],
    [win, matWin],
    [glow, matGlow],
    [glass, matGlass],
    [frame, matFrame],
    [rim, matRim],
    [steel, matSteel],
  ].forEach(([a, m]) => root.add(a.mesh(m)))

  const lamps = pts(lP, lC, lS)
  root.add(lamps)
  root.add(bridgePts)
  const hg = new T.BufferGeometry()
  hg.setAttribute('position', new T.Float32BufferAttribute(hang, 3))
  hg.setAttribute('color', new T.Float32BufferAttribute(hangC, 3))
  const hl = new T.LineSegments(hg, new T.LineBasicMaterial({ vertexColors: true }))
  hl.frustumCulled = false
  root.add(hl)

  const beacons = [0, 1, 2].map((g) => {
    const o = pts(bP[g], bC[g], bS[g])
    root.add(o)
    return o
  })

  // traffic
  const NC = 40,
    tp = new Float32Array(NC * 3),
    tc = [],
    ts = [],
    tOff = [],
    tDir = []
  for (let i = 0; i < NC; i++) {
    const d = i % 2 ? 1 : -1
    tDir.push(d)
    tOff.push(R() * 90)
    tc.push(...(d > 0 ? [2.0, 1.9, 1.6] : [2.3, 0.2, 0.1]))
    ts.push(0.5)
  }
  const traffic = pts(Array.from(tp), tc, ts)
  root.add(traffic)

  // barge
  const bargeG = new T.Group(),
    ba = new Acc()
  ba.box(0, -8.6, 0, 24, 1.4, 5, [0.05, 0.05, 0.06])
  ba.box(-8, -7.1, 0, 5, 1.8, 4, [0.12, 0.12, 0.14])
  ba.box(-8, -5.6, 0, 3, 1.2, 3, [0.12, 0.12, 0.14])
  for (let i = 0; i < 4; i++) ba.box(-1 + i * 4.2, -7.4, 0, 3.6, 1.4, 3.6, [0.12 + 0.04 * i, 0.05, 0.05])
  bargeG.add(ba.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.4 })))
  bargeG.add(
    pts(
      [-8, -4.6, 0, 12, -7.6, 2.5, 12, -7.6, -2.5, -8, -6.9, 2.1, -8, -6.9, -2.1],
      [2.4, 2.3, 2, 0.1, 2.4, 0.5, 2.6, 0.1, 0.1, 2, 1.4, 0.6, 2, 1.4, 0.6],
      [0.5, 0.45, 0.45, 0.35, 0.35],
    ),
  )
  bargeG.position.z = -42
  root.add(bargeG)

  // water
  const uL = [],
    uC = []
  for (let i = 0; i < 40; i++) {
    uL.push(new T.Vector4())
    uC.push(new T.Vector3())
  }
  let n = 0
  const add = (x, z, h, s, c) => {
    uL[n].set(x, z, h, s)
    uC[n].set(c[0], c[1], c[2])
    return n++
  }
  for (let k = 0; k < 21; k++) add(-240 + k * 24, -75, 7, 0.9, [1.3, 0.55, 0.15])
  add(RX, RZ, 52, 1.8, [0.5, 1, 1.8])
  add(RX - 13.5, RZ + 13, 38, 1.2, [0.5, 1, 1.8])
  add(RX + 13.5, RZ + 13, 38, 1.2, [0.5, 1, 1.8])
  const bi = []
  for (let k = 0; k < 8; k++) bi.push(add(18 + 12 * k, BZ, 10, 0.9, [0.3, 0.7, 2.4]))
  bi.push(add(40, BZ, 30, 1.4, [0.3, 0.7, 2.4]))
  bi.push(add(80, BZ, 30, 1.4, [0.3, 0.7, 2.4]))
  const wu = { uT: { value: 0 }, uL: { value: uL }, uC: { value: uC } }
  const wg = new T.PlaneGeometry(700, 220)
  wg.rotateX(-Math.PI / 2)
  wg.translate(0, -9, -128)
  const water = new T.Mesh(wg, new T.ShaderMaterial({ uniforms: wu, vertexShader: WV, fragmentShader: WF }))
  water.frustumCulled = false
  root.add(water)

  // horizon city glow
  const gp = new T.Mesh(
    new T.PlaneGeometry(760, 50),
    new T.ShaderMaterial({
      vertexShader: GV,
      fragmentShader: GF,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  gp.position.set(0, 12, -238)
  gp.frustumCulled = false
  root.add(gp)

  const TINT = [
    [0.3, 0.7, 2.4],
    [0.25, 1.5, 2.2],
    [1.1, 0.35, 2.3],
  ]
  return {
    root,
    update(t, low, hit, high, lead) {
      const bt = (t - 0.68) / 0.6,
        ph = bt - Math.floor(bt),
        pulse = t < 0.68 ? 0 : Math.exp(-ph * 5)
      const L = Math.max(0, Math.min(2, lead | 0)),
        tn = TINT[L]
      wu.uT.value = t
      bi.forEach((i) => uC[i].set(tn[0], tn[1], tn[2]).multiplyScalar(0.8 + 0.4 * hit))
      matRim.color.setScalar(0.8 + 0.9 * low + 0.4 * pulse)
      matGlow.color.setScalar(0.9 + 0.3 * pulse + 0.3 * hit)
      matWin.color.setScalar(1 + 0.1 * low)
      lamps.material.uniforms.uGain.value = 1 + 0.15 * high
      bridgePts.material.uniforms.uTint.value.set(tn[0], tn[1], tn[2])
      bridgePts.material.uniforms.uGain.value = 0.85 + 0.5 * hit + 0.2 * pulse
      const a = traffic.geometry.attributes.position
      for (let i = 0; i < NC; i++) {
        const x = 15 + ((((tOff[i] + tDir[i] * t * 6) % 90) + 90) % 90)
        a.setXYZ(i, x, -1.5, BZ + (tDir[i] > 0 ? 1.8 : -1.8))
      }
      a.needsUpdate = true
      bargeG.position.x = -190 + ((((t * 1.4 + 60) % 380) + 380) % 380)
      beacons.forEach((b, g) => {
        const p = (((t * 0.625 + g / 3) % 1) + 1) % 1
        b.material.uniforms.uGain.value = 0.15 + 2.2 * Math.exp(-p * 7)
      })
    },
  }
}
