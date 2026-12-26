// "Something About Detroit" — each shot is evaluated directly at the audio clock.
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { record } from './vinyl.js'
import { build as cast } from './cast.js'
import { build as road } from './road.js'
import { build as skyline } from './skyline.js'
import { build as factory } from './factory.js'

// Timeline in seconds. Camera lenses are given as vertical fields of view.
// Stage: M = machine hall, R = river roof, D = drive, C = city aerial.
export const cuts = [
  [0, 'C', 'river'],
  [3.05, 'V', 'overhead'],
  [5.3, 'D', 'front'],
  [10.22, 'M', 'push', 1],
  [15.09, 'M', 'mid', 1],
  [19.89, 'D', 'fender'],
  [22.29, 'M', 'face', 1],
  [24.69, 'M', 'arc', 1],
  [29.49, 'R', 'low', 2],
  [34.29, 'R', 'mid', 2],
  [39.09, 'D', 'pass'],
  [43.89, 'R', 'crane', 2],
  [48.69, 'M', 'low', 1],
  [53.49, 'M', 'face', 1],
  [55.89, 'D', 'rear'],
  [58.29, 'R', 'side', 1],
  [63.09, 'R', 'arc', 1],
  [67.89, 'M', 'mid', 2],
  [72.69, 'M', 'spin', 2],
  [75.09, 'D', 'wheel'],
  [77.48, 'C', 'bridge'],
  [82.28, 'R', 'push'],
  [87.08, 'R', 'mid'],
  [91.88, 'D', 'chase'],
  [97.1, 'M', 'side', 2],
  [101.5, 'M', 'punch', 2],
  [103.9, 'V', 'needle'],
  [106.3, 'R', 'mid', 1],
  [111.1, 'R', 'low', 1],
  [115.9, 'D', 'pass'],
  [120.7, 'R', 'face', 2],
  [123.1, 'M', 'low', 2],
  [125.5, 'M', 'mid', 1],
  [130.3, 'M', 'crane', 1],
  [135.11, 'R', 'arc', 2],
  [139.91, 'V', 'meter'],
  [142.31, 'R', 'punch', 2],
  [144.71, 'M', 'side', 1],
  [149.51, 'M', 'face', 1],
  [151.91, 'D', 'headlight'],
  [154.31, 'C', 'tower'],
  [159.11, 'M', 'push'],
  [163.91, 'M', 'mid'],
  [168.71, 'R', 'spin'],
  [173.72, 'R', 'side', 2],
  [178.31, 'D', 'wheel'],
  [180.71, 'M', 'face', 2],
  [183.11, 'M', 'punch', 1],
  [187.91, 'D', 'chase'],
  [192.72, 'M', 'arc', 2],
  [197.52, 'M', 'low', 2],
  [202.39, 'D', 'front'],
  [207.19, 'R', 'mid'],
  [211.99, 'R', 'crane'],
  [216.79, 'V', 'overhead'],
  [221.59, 'M', 'spin'],
  [226.39, 'D', 'rear'],
  [230.18, 'C', 'out'],
]
const V = (...a) => new T.Vector3(...a)
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
function frame(cam, i, t, hit) {
  const [start, s, kind, lead = 0] = cuts[i]
  const end = cuts[i + 1]?.[0] || 235.0235
  const u = (t - start) / (end - start),
    p = u * 0.76 + 0.24 * u * u * (3 - 2 * u),
    k = i % 2 ? 1 : -1
  const x = [0, -1.95, 1.95][lead],
    z = lead ? -0.85 : 0
  let eye,
    focus,
    lens,
    tilt = 0
  const orbit = (az, r, y, aim = 1.35, fov = 32, off = 0) => {
    eye = V(x + sin(az) * r, y, z + cos(az) * r)
    focus = V(x + off, aim, z)
    lens = fov
  }
  const shot = (a, b, c, d, f) => {
    eye = V(...a).lerp(V(...b), p)
    focus = V(...c).lerp(V(...d), p)
    lens = f
  }
  switch (kind) {
    case 'overhead':
      shot([-0.42, 5.5, 2.9], [0.22, 5.76, 0.29], [0.32, 1.31, 0], [0.03, 1.32, 0.23], 37)
      break
    case 'needle':
      shot([1.72, 1.8, 1.78], [0.31, 1.74, 2.12], [0.79, 1.48, 0.86], [0.76, 1.43, 0.86], 28)
      break
    case 'meter':
      shot([-0.72, 1.52, 2.57], [0.54, 1.79, 2.82], [-0.17, 1.32, 1.32], [0.43, 1.34, 1.16], 32)
      break
    case 'river':
      shot([-38, 10, 8], [4, 2, -21], [-10, 14, -91], [3, 11, -92], 34)
      break
    case 'tower':
      shot([-62, 36, -62], [-13, 50, -52], [-23, 22, -102], [-9, 25, -114], 50)
      break
    case 'bridge':
      shot([11, -4, -35], [39, 8, -36], [34, 6, -63], [65, 4, -66], 38)
      break
    case 'out':
      shot([5, 6, -22], [-36, 41, 35], [-16, 6, -97], [5, 9, -96], 33)
      break
    case 'push':
      shot([k * 2.8, 2.4, 9.5], [x * 0.72, 0.78, 3.3], [0, 1.2, 0], [x, 1.2, z], 34)
      break
    case 'mid':
      orbit(k * (0.69 - p * 1.16), 2.65 - 0.85 * p, 1.68 - 0.43 * p, 1.49, 31, 0.04 * k)
      break
    case 'side':
      orbit(
        Math.sign(x) * (0.94 - p * 0.96),
        2.5 + p * 0.36,
        1.22 + 0.58 * p,
        1.43,
        32,
        -0.12 * Math.sign(x),
      )
      break
    case 'punch':
      orbit(k * (-0.39 + 0.78 * p), 3.3 - 1.96 * p, 0.85 + 0.9 * p, 1.34 + 0.32 * p, 31)
      tilt = k * (0.11 - 0.19 * p)
      break
    case 'face':
      orbit(k * (0.48 - p * 0.79), 1.52 - p * 0.33, 1.93 - 0.32 * p, 1.71, 28)
      break
    case 'low':
      orbit(k * (-0.9 + 1.1 * p), 3.0 + 0.41 * p, 0.25 + 0.53 * p, 1.08, 44)
      tilt = -0.08 * k * (1 - p)
      break
    case 'arc':
      shot([-4 * k, 1.04, 4.4], [3.6 * k, 1.8, 4.6], [x * 0.25, 1.25, -0.8], [x * 0.32, 1.22, -0.5], 33)
      break
    case 'spin':
      orbit(-1.25 + 2.5 * p, 5.8 - 0.83 * p, 1.01 + 1.8 * sin(pi * p), 1.18, 34)
      break
    case 'crane':
      shot([x, 1.35, 2.75], [4 * k, 7.6, 6.8], [x, 1.35, z], [0, 0.48, -1], 38)
      break
    case 'front':
      shot([-2.5 * k, 0.53, 7.1], [1.2 * k, 0.68, 4.39], [0, 0.83, 0], [0, 0.75, 1.25], 31)
      break
    case 'rear':
      shot([1.63, 0.65, -4.75], [-1.1, 2.07, -9.35], [0, 0.7, -1.77], [0, 0.76, -1.4], 32)
      break
    case 'headlight':
      shot([1.63, 1.22, 3.8], [0.38, 0.45, 3.55], [0.62, 0.72, 2.22], [0.64, 0.6, 2.22], 29)
      break
    case 'fender':
      shot([3 * k, 0.4, 3.3], [2.25 * k, 1.32, -0.65], [0.35 * k, 0.74, 1.9], [0.63 * k, 0.8, 1.1], 39)
      break
    case 'wheel':
      shot([-2, 0.38, 2.36], [-2.72, 0.74, -0.36], [-0.92, 0.4, 1.51], [-0.92, 0.48, 1.2], 40)
      break
    case 'pass':
      shot([5.7, 1.4, 5.8], [5.15, 0.52, -5.8], [0, 0.7, 0.65], [0, 0.72, -1], 35)
      break
    case 'chase':
      shot([-0.87, 3.96, -7.1], [-3.71, 0.58, -4.09], [0, 0.39, -0.26], [0, 0.65, -0.82], 36)
      break
  }
  const n = s === 'D' ? 0.018 : 0.009
  eye.y += n * (sin(2 * t) + sin(4.85 * t) * 0.35)
  cam.position.copy(eye)
  cam.lookAt(focus)
  cam.rotateZ(tilt + n * 0.8 * cos(t * 2.3))
  cam.fov = lens - (s === 'C' ? 0.08 : 0.52) * hit
  cam.updateProjectionMatrix()
  return eye.distanceTo(focus)
}
const noise = `
float hsh(vec2 x){
 vec3 p=fract(x.xyx*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec2 v){
 vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);
}`
function pavement(w, h) {
  const surface = new Reflector(new T.PlaneGeometry(200, 220), {
    textureWidth: w / 2,
    textureHeight: h / 2,
    multisample: 0,
    clipBias: 0.00003,
    shader: {
      ...Reflector.ReflectorShader,
      uniforms: {
        ...Reflector.ReflectorShader.uniforms,
        drive: { value: 0 },
        time: { value: 0 },
        rooftop: { value: 0 },
      },
      vertexShader: `uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 pos;
   void main(){pos=(modelMatrix*vec4(position,1.)).xyz;vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: `
   uniform sampler2D tDiffuse;uniform float drive,time,rooftop;
   varying vec4 vUv; varying vec3 pos;
   ${noise}
   void main(){
    vec2 p=pos.xz+vec2(0.,drive*time*25.);
    float d=length(pos-cameraPosition);
    float n=noise(p*vec2(12.,38.))*.58+.42*noise(p*vec2(65.,111.));
    float pool=noise(p*vec2(1.9,3.6))*.31+noise(p*vec2(.62,.94))*.69;
    vec2 tile=abs(fract(p*vec2(.5,.35))-.5);
    float groove=smoothstep(.495,.50,max(tile.x,tile.y));
    float roughness=.6*(1.-smoothstep(.32,.65,pool))+.15+groove*.44;
    vec2 uv=vUv.xy/vUv.w;
    vec2 offset=vec2(n-.5,noise(p*vec2(7.,24.))-.5)*roughness*vec2(.017,.073);
    uv+=offset;
    vec3 c=texture2D(tDiffuse,uv).rgb;
    for(int i=1;i<=4;i++){
     vec2 r=vec2(.0017*sin(float(i)*4.),.0031*float(i))*roughness;
     c+=texture2D(tDiffuse,uv+r).rgb+texture2D(tDiffuse,uv-r).rgb;
    }
    float shine=pow(max(0.,1.-abs(cameraPosition.y/d)),3.);
    float ao=drive>.5?smoothstep(.2,1.,length(pos.xz/vec2(1.35,2.75))):
      smoothstep(.0,.72,min(length(pos.xz),length(vec2(abs(pos.x)-1.95,pos.z+.85))));
    vec3 base=vec3(.028,.037,.049)*(.41+n)*(1.-groove*.56);
    vec3 col=base+c/9.*(.15+.51*shine)*(1.-roughness*.78);
    if(drive>.5){
      float tire=length((abs(pos.xz)-vec2(.82,1.43))*vec2(.87,1.26));
      ao*=.04+.96*smoothstep(.04,.26,tire);
      col+=vec3(.79,.019,.008)*exp(-2.*abs(abs(pos.x)-.68))*exp(-abs(pos.z+2.59)*.68)*(.4+n);
      col+=vec3(.46,.29,.14)*exp(-2.*abs(abs(pos.x)-.66))*exp(-abs(pos.z-2.59)*.47)*(.5+n);
    }
    gl_FragColor=vec4(mix(col*(.15+.85*ao),vec3(.04,.057,.09),smoothstep(23.,110.,d)*.86),1.);
   }`,
    },
  })
  surface.rotation.x = -pi / 2
  surface.position.y = -0.009
  return surface
}
function sky() {
  return new T.Mesh(
    new T.SphereGeometry(425, 48, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
 ${noise}
 void main(){
 vec3 v=normalize(dir);
 vec2 c=v.xz/(max(v.y,0.)+.15);
 float clouds=noise(c*2.1)*.57+noise(c*4.)*.28+noise(c*10.)*.12+noise(c*20.)*.03;
 float r=distance(v,normalize(vec3(.48,.32,-1.)));
 float dusk=exp(-abs(v.y)*7.);
 vec3 color=mix(vec3(.011,.033,.096),vec3(.23,.18,.19),dusk);
 color+=vec3(.56,.13,.052)*exp(-abs(v.x+.35)*3.)*dusk;
 color+=vec3(.34,.65,1.)*exp(-r*6.);
 color*=mix(1.,.18,smoothstep(.36,.83,clouds));
 color+=vec3(.85,.95,1.)*(1.-smoothstep(.032,.033,r))*3.;
 gl_FragColor=vec4(color,1.);
 }`,
    }),
  )
}
function atmosphere(scene) {
  const n = 2200
  let seed = 912356
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const positions = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) positions[i] = rnd()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  const dust = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, rain: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float time,rain;varying float fade;
 void main(){
 vec3 p=position*vec3(24.,9.,20.)-vec3(12.,0.,12.);
 p.y=mod(p.y+time*mix(.32,-6.5,rain),9.);
 p.x+=sin(time+p.y*.2)*.45;
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(9./(-v.z),1.,5.)*(1.+rain);
 fade=smoothstep(1.,3.,-v.z)*(.1+position.y*.36);
 }`,
      fragmentShader: `uniform float rain;varying float fade;
 void main(){vec2 q=gl_PointCoord-.5;q.x*=1.+rain*2.;float a=1.-smoothstep(.1,.5,length(q));gl_FragColor=vec4(mix(vec3(1.,.56,.18),vec3(.23,.56,1.),rain),a*fade);}`,
    }),
  )
  dust.frustumCulled = false
  scene.add(dust)
  const shafts = []
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const beam = new T.Mesh(
        new T.CylinderGeometry(0.065, 0.95, 8, 24, 1, true),
        new T.ShaderMaterial({
          side: T.DoubleSide,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          uniforms: {
            tint: { value: new T.Color(side < 0 ? 0xff8334 : 0x59cfff) },
            opacity: { value: 0.13 },
          },
          vertexShader: `varying vec2 v;varying float f;
     void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(p.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*p;}`,
          fragmentShader: `uniform vec3 tint;uniform float opacity;varying vec2 v;varying float f;
     void main(){gl_FragColor=vec4(tint,f*opacity*pow(clamp(v.y,0.,1.),1.7));}`,
        }),
      )
      const pivot = new T.Group()
      pivot.position.set(side * (3.5 + i * 2.6), 6.55, -1.2 - i * 2)
      beam.position.y = -4
      pivot.add(beam)
      const lamp = new T.Mesh(
        new T.SphereGeometry(0.096, 20, 10),
        new T.MeshBasicMaterial({ color: beam.material.uniforms.tint.value.clone().multiplyScalar(8) }),
      )
      pivot.add(lamp)
      scene.add(pivot)
      shafts.push({ pivot, side, beam, i })
    }
  return (t, stage, low, hit) => {
    dust.visible = stage === 'M' || stage === 'R'
    dust.material.uniforms.time.value = t
    dust.material.uniforms.rain.value = stage === 'R' ? 1 : 0
    for (const { pivot, side, beam, i } of shafts) {
      pivot.visible = stage === 'M'
      pivot.rotation.z = -side * (0.34 + 0.24 * sin(t * 0.79 + i * 1.4))
      pivot.rotation.x = 0.12 * cos(t * 0.51 + i * 2)
      beam.material.uniforms.opacity.value = 0.19 + 0.13 * low + 0.08 * hit
    }
  }
}
function deck() {
  const group = new T.Group()
  const metal = new T.MeshStandardMaterial({ color: 0x465361, roughness: 0.33, metalness: 0.73 })
  const pipe = (x, y, z, w, h, d, m = metal) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    mesh.position.set(x, y, z)
    group.add(mesh)
  }
  for (let side = -1; side <= 1; side += 2) {
    const color = side === -1 ? 0xff5a14 : 0x42ceff
    const neon = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(3) })
    pipe(0, 0.11, side * 12, 32, 0.22, 0.27)
    pipe(0, 0.88, side * 12, 32, 0.045, 0.045)
    pipe(0, 0.21, side * 11.88, 32, 0.024, 0.035, neon)
    for (let j = -7; j <= 7; j++) pipe(j * 2, 0.5, side * 12, 0.045, 0.87, 0.045)
    for (let a = 0; a < 6; a++) {
      const x = side * (4.8 + a * 0.66)
      const h = 2.9 + 1.4 * cos(a * 1.17)
      pipe(x, h * 0.5, -4, 0.11, h, 0.14)
      pipe(x, h * 0.5, -3.92, 0.055, h, 0.04, neon)
    }
  }
  return group
}
export function direct(canvas, w, h, score) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  renderer.setSize(w, h)
  renderer.toneMapping = T.ACESFilmicToneMapping
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, w / h, 0.055, 640)
  const pmrem = new T.PMREMGenerator(renderer)
  const env = new RoomEnvironment()
  scene.environment = pmrem.fromScene(env, 0.025).texture
  env.dispose()
  pmrem.dispose()
  const floor = pavement(w, h),
    air = sky(),
    roof = deck()
  const vinyl = record(),
    main = cast(),
    street = road(),
    city = skyline(),
    mill = factory()
  scene.add(vinyl.root, floor, air, roof, main.root, street.root, city.root, mill.root)
  const mist = atmosphere(scene)
  const ambient = new T.HemisphereLight(0xb9d6ff, 0x925335, 0.82)
  const key = new T.DirectionalLight(0xffd9b0, 2.35)
  key.position.set(-4, 5, 3)
  const rim = new T.DirectionalLight(0x68dfff, 2.75)
  rim.position.set(4, 2, -3)
  const edge = new T.PointLight(0xff5222, 32, 10, 2)
  const cyan = new T.PointLight(0x16beff, 32, 10, 2)
  scene.add(key, rim, ambient, edge, cyan)
  const composer = new EffectComposer(
    renderer,
    new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      samples: 4,
      depthTexture: new T.DepthTexture(w, h),
    }),
  )
  composer.addPass(new RenderPass(scene, camera))
  // The focal plane follows the target of each travelling camera.
  const lens = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      zTex: { value: null },
      distanceToSubject: { value: 1 },
      aperture: { value: 0 },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
    varying vec2 v;
    uniform float distanceToSubject,aperture;
    uniform sampler2D tDiffuse,zTex;
    float rangeAt(vec2 uv){
      return .055*640./(640.-texture2D(zTex,uv).x*(640.-.055));
    }
    void main(){
      float d=rangeAt(v);
      float r=clamp(abs(1.-distanceToSubject/d)-.12,0.,1.)*aperture;
      vec3 c=texture2D(tDiffuse,v).rgb;
      float sum=1.;
      if(r>.00039){
        vec2 a=vec2(.5625,0.);
        for(int j=0;j<24;j++){
          float angle=float(j)*2.39996;
          vec2 q=v+r*vec2(.5625*cos(angle),sin(angle))*sqrt((float(j)+.5)/24.);
          float w=smoothstep(.67,.96,rangeAt(q)/d);
          vec3 s=texture2D(tDiffuse,q).rgb;
          w*=1.+min(1.,dot(s,vec3(.2,.7,.1)));
          c+=s*w;
          sum+=w;
        }
      }
      vec3 radiance=c/sum;
      if(any(isnan(radiance)) || any(isinf(radiance))) radiance=vec3(.055);
      gl_FragColor=vec4(radiance/(1.+max(0.,max(max(radiance.r,radiance.g),radiance.b)-3.)*.113),1.);
    }`,
  })
  composer.addPass(lens)
  const bloom = new UnrealBloomPass(new T.Vector2(w, h), 0.42, 0.61, 0.96)
  composer.addPass(bloom)
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, fade: { value: 1 }, flare: { value: 0 } },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 v; uniform float time,fade,flare;
    void main(){
     vec2 p=v-.5;
     float r=dot(p,p);
     vec2 offset=p*r*.0022;
     vec3 c=texture2D(tDiffuse,v).rgb;
     c.r=texture2D(tDiffuse,v+offset).r;
     c.b=texture2D(tDiffuse,v-offset).b;
     c*=1.046-.77*r;
     c=pow(max(c,vec3(.0002)),vec3(1.07,1.061,1.045));
     c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.075);
     c+=vec3(.0024,.004,.007);
     c+=vec3(.97,.48,.25)*flare*exp(-4.*length(p-vec2(-.32,.31)));
     gl_FragColor=vec4(c*fade,1.);
    }`,
  })
  composer.addPass(grade)
  composer.addPass(new OutputPass())
  const data = Uint8Array.from(atob(score.data), (x) => x.charCodeAt(0))
  const bin = (t, i) => {
    const n = t * score.fps,
      idx = Math.floor(n) * score.channels + i
    return T.MathUtils.lerp(data[idx] || 0, data[idx + score.channels] || 0, n % 1) / 255
  }
  const shutter = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms: { frame: { value: null }, weight: { value: 1 } },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `uniform sampler2D frame; uniform float weight; varying vec2 v;
      void main(){gl_FragColor=vec4(texture2D(frame,v).rgb*weight,1.);}`,
    }),
  )
  function exposure(t, j) {
    const [start, s, , lead = 0] = cuts[j]
    const low = (bin(t, 0) + bin(t, 1) + bin(t, 2)) / 3
    const hit = bin(t, 12),
      high = bin(t, 13)
    const driving = s === 'D',
      outside = s === 'R' || s === 'C'
    main.root.visible = s === 'M' || s === 'R'
    air.visible = outside
    scene.background = new T.Color(driving ? 0x1e2534 : 0x17141e)
    street.root.visible = driving
    vinyl.root.visible = s === 'V'
    mill.root.visible = s === 'M' || s === 'V'
    city.root.visible = outside
    roof.visible = s === 'R'
    floor.visible = s !== 'C'
    floor.scale.set(s === 'R' ? 0.16 : 1, s === 'R' ? 0.11 : 1, 1)
    floor.material.uniforms.drive.value = +driving
    floor.material.uniforms.time.value = t
    for (const rig of [main, mill, city, street, vinyl])
      if (rig.root.visible) rig.update(t, low, hit, high, lead)
    mist(t, s, low, hit)
    const distance = frame(camera, j, t, hit)
    lens.uniforms.zTex.value = composer.readBuffer.depthTexture
    lens.uniforms.distanceToSubject.value = distance
    lens.uniforms.aperture.value = Math.min(0.009, 0.013 / distance)
    const section = (t > 77.4 && t < 97) || (t > 154.2 && t < 173.5) || t > 202
    const flicker = sin(t * 11.2)
    edge.position.set(-3.3, 1.76, driving ? flicker * 4 : -1.98)
    edge.intensity = (driving ? 26 : 29) + low * 13
    cyan.position.set(3.2, 2.4, driving ? cos(t * 9) * 3 : -1.44)
    cyan.intensity = 21 + hit * 10
    key.color.set(outside ? 0x97bfff : 0xffd4aa)
    key.intensity = outside ? 1.15 : driving ? 1.35 : 1.96
    rim.intensity = outside ? 2.3 : driving ? 1.7 : 2.8
    rim.color.set(outside ? 0xff8040 : 0x66ddff)
    ambient.intensity = outside ? 0.49 : 0.61
    scene.environmentIntensity = outside ? 0.42 : driving ? 0.65 : 0.55
    scene.environmentRotation.y = driving ? sin(t * 3) * 0.45 : 0.37
    scene.fog = new T.FogExp2(
      outside ? 0x172942 : driving ? 0x273249 : 0x45322d,
      outside ? 0.0043 : driving ? 0.033 : 0.052,
    )
    renderer.toneMappingExposure = s === 'C' ? 0.97 : outside ? 0.86 : driving ? 0.69 : 0.77
    bloom.strength = 0.23 + low * 0.05 + (section ? 0.04 : 0)
    grade.uniforms.time.value = t
    grade.uniforms.fade.value =
      T.MathUtils.smoothstep(235.01 - t, 0.04, 2.25) * T.MathUtils.smoothstep(t, 0, 0.58)
    grade.uniforms.flare.value = j > 0 && j % 3 === 0 ? 0.59 * Math.exp(-13 * (t - start)) : 0
    composer.render(1 / 24)
  }
  return (t) => {
    const j = cuts.findLastIndex(([start]) => start <= t)
    // Integrate the moving roadway and rims over a 144-degree shutter.
    const samples = cuts[j][1] === 'D' && w >= 1280 ? 4 : 1
    composer.renderToScreen = samples === 1
    if (samples === 1) return exposure(t, j)
    renderer.setRenderTarget(null)
    renderer.clear()
    for (let n = 0; n < samples; n++) {
      exposure(t + n / (60 * samples), j)
      renderer.setRenderTarget(null)
      renderer.autoClear = false
      shutter.material.uniforms.frame.value = composer.readBuffer.texture
      shutter.material.uniforms.weight.value = 1 / samples
      shutter.render(renderer)
      renderer.autoClear = true
    }
  }
}
