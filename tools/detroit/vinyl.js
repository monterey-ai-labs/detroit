import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 12-inch vinyl insert, modelled at 10× scale so the stylus can be shot in macro.
export function record() {
  const root = new T.Group(),
    platter = new T.Group(),
    arm = new T.Group()
  root.add(platter, arm)
  arm.position.set(1.61, 0, -1.03)
  const material = (color, roughness = 0.24, metalness = 0.85) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const chrome = material(0xc9cfdb, 0.18),
    dark = material(0x181824, 0.39, 0.52),
    black = material(0x090912, 0.38, 0.06),
    red = material(0xc22613),
    gold = material(0xf49942, 0.31)
  const led = new T.MeshBasicMaterial({ color: new T.Color(7, 0.38, 0.009) })
  function object(parent, geometry, m, x, y, z) {
    const o = new T.Mesh(geometry, m)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  const block = (parent, m, w, h, d, x, y, z, r = 0.009) =>
    object(parent, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z)
  const disc = (parent, m, r, h, x, y, z) =>
    object(parent, new T.CylinderGeometry(r, r, h, 128), m, x, y, z)
  const ring = (parent, m, r, tube, x, y, z) => {
    const o = object(parent, new T.TorusGeometry(r, tube, 8, 196), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const tube = (m, points, r) =>
    object(
      arm,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))), 52, r, 12),
      m,
      0,
      0,
      0,
    )
  block(root, black, 4.55, 0.97, 3.85, 0.32, 0.51, 0, 0.075)
  block(root, dark, 4.54, 0.21, 3.84, 0.32, 1.05, 0, 0.043)
  block(root, chrome, 4.5, 0.024, 3.8, 0.32, 1.15, 0)
  for (const [r, y, h, m] of [
    [1.62, 1.17, 0.027, dark],
    [1.575, 1.235, 0.12, chrome],
    [1.56, 1.306, 0.06, black],
    [1.52, 1.347, 0.022, black],
  ])
    disc(platter, m, r, h, 0, y, 0)
  const vinyl = new T.ShaderMaterial({
    uniforms: { rot: { value: 0 } },
    vertexShader: `varying vec3 wp;varying vec2 c;
 void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;
   c=position.xz;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
    fragmentShader: `varying vec2 c;varying vec3 wp;
 void main(){
   float r=length(c);
   vec2 normal=normalize(wp.xz);
   vec2 ray=normalize(cameraPosition.xz-wp.xz);
   float a=dot(normal,normalize(ray+vec2(-.76,-.69)));
   float b=dot(normal,normalize(ray+vec2(.89,.39)));
   vec3 v=vec3(.014,.019,.029);
   v+=vec3(.38,.81,1.4)*(pow(abs(a),38.)*.52+pow(abs(a),420.)*.58);
   v+=vec3(1.6,.54,.14)*(pow(abs(b),21.)*.52+pow(abs(b),168.)*.35);
   float grooves=sin(r*960.+sin(atan(c.x,c.y))*1.5);
   v*=.85+.15*grooves/(1.+fwidth(r)*145.);
   v*=1.-.53*step(.94,cos(r*22.));
   gl_FragColor=vec4(v,1.);
 }`,
  })
  disc(platter, vinyl, 1.51, 0.004, 0, 1.36, 0)
  disc(platter, red, 0.486, 0.007, 0, 1.364, 0)
  disc(platter, gold, 0.35, 0.008, 0, 1.365, 0)
  disc(platter, black, 0.31, 0.009, 0, 1.366, 0)
  for (let i = 0; i < 4; i++) ring(platter, gold, 0.48 - 0.008 * i, 0.0017, 0, 1.37, 0)
  for (let i = 0; i < 5; i++)
    block(platter, chrome, 0.028, 0.005, 0.06 + 0.025 * i, 0.047 * (i - 2), 1.374, 0.189)
  disc(root, chrome, 0.039, 0.225, 0, 1.39, 0)
  const studs = new T.InstancedMesh(new T.SphereGeometry(0.007, 7, 4), dark, 360 * 3)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 360; i++) {
      const a = (i * Math.PI) / 180
      studs.setMatrixAt(
        i + 360 * j,
        new T.Matrix4().makeTranslation(1.574 * Math.cos(a), 1.214 + j * 0.026, 1.574 * Math.sin(a)),
      )
    }
  platter.add(studs)
  for (const [r, y, h, m] of [
    [0.295, 1.18, 0.05, black],
    [0.256, 1.26, 0.14, dark],
    [0.2, 1.36, 0.12, chrome],
    [0.18, 1.46, 0.13, black],
    [0.13, 1.57, 0.18, gold],
    [0.08, 1.68, 0.09, dark],
  ])
    disc(arm, m, r, h, 0, y, 0)
  tube(
    chrome,
    [
      [0, 1.59, -0.48],
      [0, 1.59, 0.12],
      [-0.13, 1.58, 0.58],
      [-0.17, 1.56, 1.08],
      [-0.23, 1.55, 1.45],
      [-0.51, 1.54, 1.81],
    ],
    0.047,
  )
  for (let i = 0; i < 7; i++)
    disc(arm, i === 1 ? gold : dark, 0.15, 0.049, 0, 1.59, -0.27 - i * 0.052).rotation.x = Math.PI / 2
  const cartridge = new T.Group()
  cartridge.position.set(-0.51, 1.54, 1.81)
  cartridge.rotation.y = -0.75
  arm.add(cartridge)
  block(cartridge, dark, 0.18, 0.093, 0.41, 0, 0, 0.05)
  block(cartridge, red, 0.15, 0.079, 0.267, 0, -0.073, 0.11)
  block(cartridge, led, 0.086, 0.017, 0.014, 0, -0.064, 0.248)
  block(cartridge, chrome, 0.27, 0.014, 0.04, 0.178, 0.03, 0.042)
  for (const x of [-0.05, 0.05]) disc(cartridge, chrome, 0.018, 0.015, x, 0.052, 0.09)
  const stylus = disc(cartridge, chrome, 0.008, 0.088, 0, -0.138, 0.16)
  stylus.rotation.x = 0.74
  block(root, black, 0.075, 0.024, 1.86, 2.19, 1.166, 0.45)
  block(root, dark, 0.33, 0.096, 0.2, 2.19, 1.211, 0.78)
  block(root, led, 0.29, 0.012, 0.013, 2.19, 1.258, 0.78)
  for (let i = 0; i < 43; i++)
    block(root, dark, i % 5 ? 0.07 : 0.13, 0.012, 0.009, 2.04, 1.165, -0.45 + i * 0.043)
  disc(root, black, 0.188, 0.14, -1.6, 1.24, 1.016)
  ring(root, led, 0.161, 0.012, -1.6, 1.317, 1.016)
  block(root, black, 0.465, 0.09, 0.28, -1.57, 1.201, 1.48)
  block(root, chrome, 0.42, 0.042, 0.245, -1.57, 1.252, 1.48)
  block(root, led, 0.24, 0.011, 0.018, -1.57, 1.278, 1.56)
  const meter = []
  for (let i = 0; i < 16; i++) {
    block(root, black, 0.044, 0.035, 0.154, -0.56 + i * 0.079, 1.183, 1.744)
    meter.push(block(root, led, 0.028, 0.015, 0.123, -0.56 + i * 0.079, 1.205, 1.744))
  }
  return {
    root,
    update(t, low, hit) {
      platter.rotation.y = (-t * Math.PI * 10) / 9
      arm.rotation.y = 0.055 - (0.22 * t) / 235
      meter.forEach((m, i) => (m.visible = (low * 0.7 + hit * 0.27 + 0.12) * 16 > i))
    },
  }
}
