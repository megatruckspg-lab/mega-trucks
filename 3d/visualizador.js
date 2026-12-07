/* Mega Truck's · Visualize no seu caminhão
   Caminhão 3D feito em código (Three.js). Para trocar por um modelo realista (GLB),
   veja a função montarCaminhao() e o LEIA-ME.md. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const D = Math.PI / 180;

/* ---------------- locais de instalação ----------------
   t = ponto no caminhão, ext = câmera externa {yaw, pitch, dist},
   cam = posição da câmera dentro da cabine, m = peças que recebem o contorno,
   size = tamanho da representação do produto (metros), n = direção para fora */
export const ZONES = {
  banco:      { inside: true,  t: [2.25, 1.95, -0.6], cam: [2.95, 2.55, 0.35], m: ['banco'], size: 0.55, n: [1, 0.3, 0] },
  painel:     { inside: true,  t: [3.0, 2.05, -0.1], cam: [2.15, 2.55, 0.45], m: ['painel'], size: 0.5, n: [-1, 0.4, 0] },
  volante:    { inside: true,  t: [2.82, 2.12, -0.6], cam: [2.2, 2.5, -0.35], m: ['volante'], size: 0.35, n: [-1, 0.3, 0] },
  assoalho:   { inside: true,  t: [2.72, 1.3, -0.3], cam: [2.05, 2.45, 0.3], m: ['assoalho'], size: 0.5, n: [0, 1, 0] },
  cortina:    { inside: true,  t: [3.28, 2.7, 0], cam: [1.95, 2.45, 0.1], m: ['cortina', 'parabrisa'], size: 0.55, n: [-1, 0, 0] },
  geladeira:  { inside: true,  t: [1.99, 1.45, 0.05], cam: [2.8, 2.05, -0.1], m: ['geladeira'], size: 0.4, n: [1, 0.2, 0] },
  leito:      { inside: true,  t: [1.6, 1.82, -0.2], cam: [2.85, 2.5, 0.25], m: ['leito'], size: 0.5, n: [1, 0.5, 0] },
  teto_int:   { inside: true,  t: [2.55, 3.14, 0], cam: [2.0, 2.3, 0.3], m: ['console'], size: 0.4, n: [0, -1, 0] },
  farol:      { inside: false, t: [3.47, 1.58, -0.92], ext: [-28, 8, 3.2], m: ['farol'], size: 0.45, n: [1, 0, 0] },
  grade:      { inside: false, t: [3.47, 1.9, 0], ext: [0, 6, 3.8], m: ['grade'], size: 0.6, n: [1, 0, 0] },
  parachoque: { inside: false, t: [3.52, 1.15, 0], ext: [-15, 10, 4.2], m: ['parachoque'], size: 0.6, n: [1, 0, 0] },
  teto:       { inside: false, t: [2.95, 3.42, 0], ext: [-20, 30, 4.6], m: ['barraLuz', 'buzina'], size: 0.55, n: [0, 1, 0] },
  aerofolio:  { inside: false, t: [2.2, 3.62, 0], ext: [-50, 26, 6.2], m: ['aerofolio'], size: 0.7, n: [0.6, 1, 0] },
  viseira:    { inside: false, t: [3.42, 3.24, 0], ext: [-12, 18, 3.6], m: ['viseira'], size: 0.55, n: [1, 0.2, 0] },
  retrovisor: { inside: false, t: [3.3, 2.62, -1.55], ext: [-40, 8, 2.9], m: ['retrovisor'], size: 0.35, n: [0.4, 0, -1] },
  antena:     { inside: false, t: [2.45, 3.6, -1.08], ext: [-70, 18, 3.2], m: ['antena'], size: 0.3, n: [0, 0, -1] },
  vidros:     { inside: false, t: [2.9, 2.72, -0.7], ext: [-48, 10, 5.6], m: ['vidro', 'parabrisa'], size: 0.5, n: [0.5, 0, -1] },
  roda_d:     { inside: false, t: [2.6, 0.55, -1.22], ext: [-75, 8, 4.4], m: ['rodaD'], size: 0.4, n: [0, 0, -1] },
  roda_t:     { inside: false, t: [-2.25, 0.55, -1.22], ext: [-100, 8, 5.2], m: ['rodaT'], size: 0.4, n: [0, 0, -1] },
  tanque:     { inside: false, t: [0.6, 0.78, 1.05], ext: [90, 10, 3.6], m: ['tanque'], size: 0.5, n: [0, 0, 1] },
  lateral:    { inside: false, t: [2.0, 2.3, -1.27], ext: [-90, 8, 5.6], m: ['lateralE', 'porta'], size: 0.6, n: [0, 0, -1] },
  traseira:   { inside: false, t: [1.18, 2.35, 0], ext: [180, 12, 5.2], m: ['traseira'], size: 0.6, n: [-1, 0, 0] },
  para_lama:  { inside: false, t: [-2.25, 1.15, -1.05], ext: [-100, 14, 4.2], m: ['paralama'], size: 0.45, n: [0, 0.4, -1] },
  escape:     { inside: false, t: [1.05, 2.4, 1.12], ext: [125, 10, 4.6], m: ['escape'], size: 0.4, n: [0, 0, 1] },
  degrau:     { inside: false, t: [2.8, 0.95, -1.22], ext: [-80, 6, 3.1], m: ['degrau'], size: 0.35, n: [0, 0, -1] }
};

const HOME = { t: [-0.2, 1.7, 0], ext: [-38, 14, 11.8] };
const DOOR_OUT = { t: [2.75, 2.25, -1.3], ext: [-90, 6, 3.9] };
const INSIDE_DEFAULT = { cam: [2.3, 2.55, 0.5], t: [2.62, 2.35, 0.25] };

/* ---------------- materiais ---------------- */
function materiais() {
  return {
    pintura: new THREE.MeshPhysicalMaterial({ color: 0xf3f4f5, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide }),
    preto: new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.55, metalness: 0.2 }),
    grafite: new THREE.MeshStandardMaterial({ color: 0x2e3033, roughness: 0.6, metalness: 0.15 }),
    cromo: new THREE.MeshStandardMaterial({ color: 0xdfe3e7, roughness: 0.12, metalness: 1 }),
    pneu: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.92 }),
    vidro: new THREE.MeshPhysicalMaterial({ color: 0x1b2430, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }),
    farol: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 0.9, roughness: 0.2 }),
    lanterna: new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xaa1010, emissiveIntensity: 0.6 }),
    ambar: new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xaa6a00, emissiveIntensity: 0.6 }),
    forro: new THREE.MeshStandardMaterial({ color: 0x5c5d5f, roughness: 0.85, side: THREE.DoubleSide }),
    forroClaro: new THREE.MeshStandardMaterial({ color: 0x8a8984, roughness: 0.9, side: THREE.DoubleSide }),
    painelMat: new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.7, metalness: 0.05 }),
    couro: new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.45 }),
    mostrador: new THREE.MeshStandardMaterial({ color: 0x0d1117, emissive: 0xd9e6ff, emissiveIntensity: 0.25, roughness: 0.3 }),
    tela: new THREE.MeshStandardMaterial({ color: 0x0b1320, emissive: 0x2a6fc2, emissiveIntensity: 0.7, roughness: 0.2 }),
    vermelho: new THREE.MeshStandardMaterial({ color: 0xc8181e, roughness: 0.6 }),
    colchao: new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 1 }),
    travesseiro: new THREE.MeshStandardMaterial({ color: 0xd8d6d0, roughness: 1 }),
    tecido: new THREE.MeshStandardMaterial({ color: 0x34363b, roughness: 0.95 }),
    tapete: new THREE.MeshStandardMaterial({ color: 0x222224, roughness: 1 }),
    cortina: new THREE.MeshStandardMaterial({ color: 0x3a3b40, roughness: 1, side: THREE.DoubleSide }),
    geladeira: new THREE.MeshStandardMaterial({ color: 0x3d4045, roughness: 0.5, metalness: 0.3 })
  };
}

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(rt, rb, h, mat, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}
function tag(obj, name) { obj.userData.zone = name; obj.traverse(o => { o.userData.zone = o.userData.zone || name; }); return obj; }

/* Contorno lateral da cabine (x para frente, y para cima) */
function perfilLateral() {
  const s = new THREE.Shape();
  s.moveTo(1.2, 1.15); s.lineTo(2.12, 1.15); s.lineTo(2.12, 3.3); s.lineTo(1.2, 3.3); s.lineTo(1.2, 1.15);
  return s;
}
function perfilPorta() {
  const s = new THREE.Shape();
  // coordenadas relativas à dobradiça (x = 0 na frente da porta)
  s.moveTo(-1.3, 1.15); s.lineTo(0.05, 1.15); s.lineTo(0.05, 2.2); s.lineTo(-0.05, 3.2); s.lineTo(-1.3, 3.25); s.lineTo(-1.3, 1.15);
  const h = new THREE.Path();
  h.moveTo(-1.18, 2.35); h.lineTo(-0.12, 2.35); h.lineTo(-0.15, 3.05); h.lineTo(-1.18, 3.08); h.lineTo(-1.18, 2.35);
  s.holes.push(h);
  return s;
}
function perfilFrente() {
  // frente vista de lado: bloco da grade e coluna do para-brisa
  const s = new THREE.Shape();
  s.moveTo(3.35, 1.15); s.lineTo(3.47, 1.15); s.lineTo(3.47, 2.2); s.lineTo(3.36, 3.2); s.lineTo(3.2, 3.3); s.lineTo(3.25, 3.2); s.lineTo(3.35, 2.2); s.lineTo(3.35, 1.15);
  return s;
}

/* ---------------- caminhão ---------------- */
function montarCaminhao(M) {
  const g = new THREE.Group(); g.name = 'caminhao';
  const W = 2.5, hz = W / 2;

  // chassi
  [-0.45, 0.45].forEach(z => g.add(box(7.6, 0.26, 0.14, M.preto, -0.45, 0.98, z)));
  g.add(box(0.4, 0.2, 1.1, M.preto, 3.2, 0.95, 0));
  const quinta = cyl(0.62, 0.62, 0.08, M.grafite, 32); quinta.position.set(-2.2, 1.18, 0); g.add(quinta);
  g.add(box(1.0, 0.06, 1.3, M.grafite, -2.2, 1.12, 0));

  // rodas
  const roda = (x, z, nome) => {
    const r = new THREE.Group();
    const pneu = cyl(0.55, 0.55, 0.34, M.pneu, 32); pneu.rotation.x = Math.PI / 2; r.add(pneu);
    const aro = cyl(0.34, 0.34, 0.36, M.cromo, 28); aro.rotation.x = Math.PI / 2; r.add(aro);
    const calota = cyl(0.2, 0.26, 0.06, M.cromo, 24); calota.rotation.x = Math.PI / 2; calota.position.z = Math.sign(z) * 0.2; r.add(calota);
    for (let i = 0; i < 8; i++) { const p = cyl(0.025, 0.025, 0.05, M.preto, 8); p.rotation.x = Math.PI / 2; const a = i / 8 * Math.PI * 2; p.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, Math.sign(z) * 0.235); r.add(p); }
    r.position.set(x, 0.55, z); tag(r, nome); g.add(r); return r;
  };
  [-1.08, 1.08].forEach(z => roda(2.6, z, 'rodaD'));
  [-1.6, -2.9].forEach(x => [-1.08, 1.08].forEach(z => roda(x, z, 'rodaT')));

  // para-lamas traseiros
  [-1.12, 1.12].forEach(z => {
    const pl = box(2.4, 0.06, 0.42, M.preto, -2.25, 1.2, z); tag(pl, 'paralama'); g.add(pl);
  });
  // para-lamas dianteiros (arco)
  [-1.08, 1.08].forEach(z => {
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 24, Math.PI), M.preto);
    arco.position.set(2.6, 0.62, z); arco.castShadow = true; g.add(arco);
  });

  // tanque (lado direito) e caixa de bateria (lado esquerdo)
  const tanque = cyl(0.33, 0.33, 1.3, M.cromo, 32); tanque.rotation.z = Math.PI / 2; tanque.position.set(0.55, 0.78, 0.95); tag(tanque, 'tanque'); g.add(tanque);
  [0.05, 1.05].forEach(x => { const c = cyl(0.345, 0.345, 0.06, M.preto, 32); c.rotation.z = Math.PI / 2; c.position.set(x, 0.78, 0.95); g.add(c); });
  g.add(box(0.9, 0.55, 0.5, M.preto, 0.5, 0.8, -0.85));

  // escapamento
  const esc = cyl(0.09, 0.09, 2.3, M.cromo, 20); esc.position.set(1.05, 2.25, 1.12); tag(esc, 'escape'); g.add(esc);

  // ---- cabine ----
  const cab = new THREE.Group(); cab.name = 'cabine'; g.add(cab);
  // laterais traseiras (parte fixa)
  const latGeo = new THREE.ShapeGeometry(perfilLateral());
  const latE = new THREE.Mesh(latGeo, M.pintura); latE.position.z = -hz; latE.castShadow = true; tag(latE, 'lateralE'); cab.add(latE);
  const latD = new THREE.Mesh(latGeo, M.pintura); latD.position.z = hz; latD.castShadow = true; tag(latD, 'lateralD'); cab.add(latD);
  // frente
  cab.add(box(0.14, 1.07, W, M.pintura, 3.41, 1.68, 0));               // frente baixa (grade)
  const topoF = box(0.22, 0.14, W, M.pintura, 3.27, 3.23, 0); cab.add(topoF); // acima do para-brisa
  [-1, 1].forEach(sz => { const col = box(0.1, 1.05, 0.1, M.pintura, 3.37, 2.7, sz * (hz - 0.05)); col.rotation.z = 0.1; cab.add(col); });
  // teto e traseira
  const teto = box(2.2, 0.08, W, M.pintura, 2.25, 3.3, 0); cab.add(teto);
  const tras = box(0.08, 2.15, W, M.pintura, 1.2, 2.22, 0); tag(tras, 'traseira'); cab.add(tras);
  // lanternas traseiras da cabine
  [-1.05, 1.05].forEach(z => cab.add(box(0.03, 0.12, 0.25, M.lanterna, 1.15, 3.1, z)));
  // portas: esquerda abre (motorista), direita fixa
  const portaGeo = new THREE.ShapeGeometry(perfilPorta());
  const pivo = new THREE.Group(); pivo.position.set(3.38, 0, -hz); cab.add(pivo);
  const porta = new THREE.Mesh(portaGeo, M.pintura); porta.castShadow = true; tag(porta, 'porta'); pivo.add(porta);
  const vidroPorta = new THREE.Mesh(new THREE.PlaneGeometry(1.03, 0.72), M.vidro); vidroPorta.position.set(-0.65, 2.71, 0.002); tag(vidroPorta, 'vidro'); pivo.add(vidroPorta);
  const macaneta = box(0.18, 0.04, 0.04, M.cromo, -1.1, 2.05, -0.03); pivo.add(macaneta);
  const forroPorta = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.05), M.forro); forroPorta.position.set(-0.68, 1.72, 0.012); pivo.add(forroPorta);
  const portaD = new THREE.Mesh(portaGeo, M.pintura); portaD.position.set(3.38, 0, hz); portaD.castShadow = true; tag(portaD, 'lateralD'); cab.add(portaD);
  const vidroD = new THREE.Mesh(new THREE.PlaneGeometry(1.03, 0.72), M.vidro); vidroD.position.set(3.38 - 0.65, 2.71, hz - 0.002); tag(vidroD, 'vidro'); cab.add(vidroD);
  // para-brisa
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 1.0), M.vidro);
  pb.position.set(3.36, 2.7, 0); pb.rotation.set(0, Math.PI / 2, 0); pb.rotateX(-0.1);
  tag(pb, 'parabrisa'); cab.add(pb);
  // grade, faróis, para-choque, degraus
  const grade = new THREE.Group();
  grade.add(box(0.03, 0.62, 1.5, M.preto, 3.485, 1.88, 0));
  for (let i = 0; i < 5; i++) grade.add(box(0.035, 0.035, 1.46, M.cromo, 3.5, 1.64 + i * 0.12, 0));
  tag(grade, 'grade'); cab.add(grade);
  [-0.95, 0.95].forEach(z => { const f = box(0.04, 0.2, 0.42, M.farol, 3.48, 1.58, z); tag(f, 'farol'); cab.add(f); cab.add(box(0.04, 0.06, 0.42, M.ambar, 3.48, 1.44, z)); });
  const pc = box(0.22, 0.34, W + 0.04, M.grafite, 3.53, 1.15, 0); tag(pc, 'parachoque'); cab.add(pc);
  [0.75, 1.05].forEach(y => { const d = box(0.42, 0.04, 0.24, M.preto, 2.8, y, -1.2); tag(d, 'degrau'); cab.add(d); });
  // viseira, aerofólio, barra de luz, buzinas, antena, retrovisores
  const vis = box(0.32, 0.05, W - 0.1, M.preto, 3.42, 3.26, 0); vis.rotation.z = -0.25; tag(vis, 'viseira'); cab.add(vis);
  const aeroS = new THREE.Shape(); aeroS.moveTo(1.3, 3.34); aeroS.lineTo(3.05, 3.34); aeroS.quadraticCurveTo(2.0, 3.55, 1.5, 3.92); aeroS.lineTo(1.3, 3.92); aeroS.lineTo(1.3, 3.34);
  const aero = new THREE.Mesh(new THREE.ExtrudeGeometry(aeroS, { depth: W - 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), M.pintura);
  aero.position.z = -(W - 0.2) / 2; aero.castShadow = true; tag(aero, 'aerofolio'); cab.add(aero);
  const barra = new THREE.Group();
  barra.add(box(0.08, 0.06, 1.6, M.preto, 3.12, 3.4, 0));
  for (let i = 0; i < 6; i++) barra.add(box(0.03, 0.05, 0.16, M.ambar, 3.17, 3.41, -0.6 + i * 0.24));
  tag(barra, 'barraLuz'); cab.add(barra);
  const buz = new THREE.Group();
  [[-0.35, 0.55], [0.35, 0.45]].forEach(([z, l]) => { const c = cyl(0.03, 0.09, l, M.cromo, 18); c.rotation.z = -Math.PI / 2; c.position.set(1.55 + l / 2, 3.98, z); buz.add(c); });
  tag(buz, 'buzina'); cab.add(buz);
  const ant = cyl(0.012, 0.02, 0.75, M.preto, 8); ant.position.set(2.45, 3.66, -1.08); tag(ant, 'antena'); cab.add(ant);
  [-1, 1].forEach(sz => {
    const rv = new THREE.Group();
    rv.add(box(0.05, 0.05, 0.32, M.preto, 3.32, 2.95, sz * 1.38));
    rv.add(box(0.05, 0.05, 0.32, M.preto, 3.32, 2.25, sz * 1.38));
    rv.add(box(0.1, 0.62, 0.24, M.preto, 3.28, 2.62, sz * 1.56));
    rv.add(box(0.02, 0.56, 0.2, M.cromo, 3.22, 2.62, sz * 1.56));
    tag(rv, sz < 0 ? 'retrovisor' : 'retrovisorD'); cab.add(rv);
  });

  // ---- interior ----
  const int = new THREE.Group(); int.name = 'interior'; cab.add(int);
  const rbox = (w, h, d, r, mat, x, y, z) => {           // caixa com cantos arredondados
    const sh = new THREE.Shape(); const hw = w / 2 - r, hh = h / 2 - r;
    sh.moveTo(-hw, -h / 2); sh.lineTo(hw, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh); sh.lineTo(w / 2, hh); sh.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
    sh.lineTo(-hw, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh); sh.lineTo(-w / 2, -hh); sh.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);
    const gm = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * Math.min(r, d / 3), bevelEnabled: true, bevelThickness: Math.min(r, d / 3), bevelSize: Math.min(r, d / 3) * 0.8, bevelSegments: 3, curveSegments: 6 });
    gm.translate(0, 0, -(d - 2 * Math.min(r, d / 3)) / 2);
    const m = new THREE.Mesh(gm, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
  };
  // revestimentos
  const piso = box(2.2, 0.06, W - 0.08, M.forro, 2.28, 1.24, 0); int.add(piso);
  const fE = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 2.0), M.forro); fE.position.set(1.66, 2.25, -(hz - 0.03)); int.add(fE);
  const fD = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.0), M.forro); fD.position.set(2.25, 2.25, hz - 0.03); int.add(fD);
  const forroTeto = new THREE.Mesh(new THREE.PlaneGeometry(2.1, W - 0.08), M.forroClaro); forroTeto.rotation.x = Math.PI / 2; forroTeto.position.set(2.25, 3.24, 0); int.add(forroTeto);
  const forroTras = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, 2.0), M.forro); forroTras.rotation.y = Math.PI / 2; forroTras.position.set(1.26, 2.25, 0); int.add(forroTras);
  // tapetes
  const tap = new THREE.Group();
  [-0.6, 0.6].forEach(z => { tap.add(rbox(0.62, 0.55, 0.02, 0.05, M.tapete, 2.72, 1.285, z)); tap.children[tap.children.length - 1].rotation.x = -Math.PI / 2; });
  tap.add(box(0.5, 0.015, 0.4, M.tapete, 2.72, 1.28, 0));
  tag(tap, 'assoalho'); int.add(tap);
  // painel envolvente
  const painel = new THREE.Group();
  painel.add(rbox(0.42, 0.8, W - 0.12, 0.06, M.painelMat, 3.15, 1.72, 0));
  const tampa = rbox(0.6, 0.1, W - 0.12, 0.04, M.painelMat, 3.02, 2.14, 0); tampa.rotation.z = 0.14; painel.add(tampa);
  const capuz = rbox(0.28, 0.14, 0.62, 0.05, M.preto, 2.93, 2.25, -0.6); painel.add(capuz);           // capuz do quadro
  [-0.75, -0.45].forEach(z => {                                                                    // relógios
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 32), M.cromo); anel.position.set(2.935, 2.13, z); anel.rotation.y = Math.PI / 2; anel.rotation.x = 0.35; painel.add(anel);
    const mostr = cyl(0.072, 0.072, 0.01, M.mostrador, 32); mostr.rotation.z = Math.PI / 2; mostr.rotation.x = 0.35; mostr.position.set(2.94, 2.13, z); painel.add(mostr);
  });
  const tela = box(0.03, 0.17, 0.3, M.tela, 2.92, 2.05, 0.02); tela.rotation.z = 0.3; painel.add(tela);  // central
  for (let i = 0; i < 4; i++) painel.add(box(0.02, 0.06, 0.12, M.preto, 2.93, 1.88, -1.05 + i * 0.7));    // saídas de ar
  painel.add(box(0.02, 0.18, 0.5, M.painelMat, 2.95, 1.72, 0.65));                                        // porta-luvas
  painel.add(box(0.012, 0.02, 0.12, M.cromo, 2.94, 1.76, 0.65));
  // console central e câmbio
  painel.add(rbox(0.6, 0.32, 0.34, 0.05, M.painelMat, 2.72, 1.42, 0.02));
  const alav = cyl(0.015, 0.015, 0.3, M.cromo, 8); alav.position.set(2.62, 1.72, -0.16); alav.rotation.z = 0.25; painel.add(alav);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), M.preto); bola.position.set(2.58, 1.87, -0.16); painel.add(bola);
  tag(painel, 'painel'); int.add(painel);
  // volante, coluna e pedais
  const vol = new THREE.Group();
  vol.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.026, 12, 40), M.couro));
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.06, 20), M.preto); cubo.rotation.x = Math.PI / 2; vol.add(cubo);
  [0, 2.2, 4.0].forEach(a => { const r = box(0.2, 0.03, 0.025, M.preto, Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0); r.rotation.z = a; vol.add(r); });
  vol.position.set(2.82, 2.12, -0.6); vol.rotation.y = Math.PI / 2; vol.rotateX(-0.45);
  tag(vol, 'volante'); int.add(vol);
  const coluna = cyl(0.04, 0.05, 0.42, M.preto, 12); coluna.position.set(2.95, 1.98, -0.6); coluna.rotation.z = 1.0; int.add(coluna);
  [[-0.78, 0.07], [-0.6, 0.07], [-0.42, 0.1]].forEach(([z, w]) => { const pd = box(0.03, 0.12, w, M.cromo, 3.0, 1.42, z); pd.rotation.z = -0.4; int.add(pd); });
  // bancos com encosto de cabeça, apoio de braço e cinto
  const bancos = new THREE.Group();
  [-0.6, 0.6].forEach(z => {
    const ped = cyl(0.12, 0.16, 0.32, M.preto, 16); ped.position.set(2.33, 1.43, z); bancos.add(ped);
    bancos.add(box(0.5, 0.06, 0.5, M.preto, 2.33, 1.6, z));
    bancos.add(rbox(0.56, 0.14, 0.56, 0.06, M.tecido, 2.34, 1.71, z));
    const enc = rbox(0.14, 0.72, 0.55, 0.06, M.tecido, 2.05, 2.12, z); enc.rotation.z = -0.14; bancos.add(enc);
    [-1, 1].forEach(s => { const ab = rbox(0.12, 0.6, 0.08, 0.03, M.tecido, 2.08, 2.1, z + s * 0.27); ab.rotation.z = -0.14; bancos.add(ab); });
    const cab2 = rbox(0.12, 0.22, 0.32, 0.06, M.tecido, 1.97, 2.62, z); cab2.rotation.z = -0.14; bancos.add(cab2);
    const fx1 = box(0.01, 0.5, 0.04, M.vermelho, 2.125, 2.12, z); fx1.rotation.z = -0.14; bancos.add(fx1);   // faixa vermelha
    const br = rbox(0.4, 0.05, 0.07, 0.02, M.tecido, 2.3, 1.95, z + (z < 0 ? 0.33 : -0.33)); bancos.add(br);
    const cinto = box(0.02, 0.85, 0.05, M.preto, 2.13, 2.15, z + (z < 0 ? -0.2 : 0.2)); cinto.rotation.x = z < 0 ? 0.45 : -0.45; bancos.add(cinto);
  });
  tag(bancos, 'banco'); int.add(bancos);
  // leito com colchão, travesseiro e gavetas; geladeira em gaveta
  const leito = new THREE.Group();
  leito.add(box(0.72, 0.36, W - 0.12, M.painelMat, 1.6, 1.45, 0));
  leito.add(rbox(0.7, 0.13, W - 0.16, 0.05, M.colchao, 1.6, 1.7, 0));
  leito.add(rbox(0.36, 0.1, 0.45, 0.05, M.travesseiro, 1.55, 1.81, -0.85));
  [-0.75, 0.75].forEach(z => leito.add(box(0.02, 0.24, 0.5, M.preto, 1.965, 1.45, z)));
  tag(leito, 'leito'); int.add(leito);
  const gel = rbox(0.06, 0.3, 0.55, 0.02, M.geladeira, 1.98, 1.45, 0.05); tag(gel, 'geladeira'); int.add(gel);
  int.add(box(0.02, 0.03, 0.32, M.cromo, 2.02, 1.55, 0.05));
  const gelCorpo = box(0.6, 0.3, 0.55, M.geladeira, 1.65, 1.45, 0.05); tag(gelCorpo, 'geladeira'); int.add(gelCorpo);
  // armários superiores (frente e fundo)
  const arm = new THREE.Group();
  arm.add(rbox(0.32, 0.22, W - 0.2, 0.03, M.painelMat, 3.08, 3.1, 0));
  [-0.75, 0, 0.75].forEach(z => arm.add(box(0.01, 0.16, 0.66, M.preto, 2.915, 3.1, z)));
  arm.add(rbox(0.4, 0.4, W - 0.2, 0.04, M.painelMat, 1.48, 2.98, 0));
  [-0.6, 0.6].forEach(z => arm.add(box(0.01, 0.3, 1.0, M.preto, 1.68, 2.98, z)));
  int.add(arm);
  // console de teto com luzes, claraboia
  const cons = new THREE.Group();
  cons.add(rbox(0.55, 0.08, 1.0, 0.03, M.painelMat, 2.55, 3.18, 0));
  for (let i = 0; i < 3; i++) cons.add(box(0.12, 0.012, 0.16, M.farol, 2.55, 3.135, -0.33 + i * 0.33));
  cons.add(box(0.5, 0.01, 0.6, M.vidro, 2.05, 3.235, 0));
  tag(cons, 'console'); int.add(cons);
  // quebra-sol internos
  [-0.6, 0.6].forEach(z => { const qs = rbox(0.24, 0.02, 0.5, 0.01, M.forroClaro, 3.15, 2.98, z); qs.rotation.z = 0.5; int.add(qs); });
  // cortinas recolhidas e trilho
  const cort = new THREE.Group();
  [-1.08, 1.08].forEach(z => { for (let k = 0; k < 3; k++) cort.add(box(0.05, 0.9, 0.06, M.cortina, 3.18 - k * 0.03, 2.68, z - Math.sign(z) * k * 0.05)); });
  cort.add(box(0.03, 0.03, W - 0.2, M.cromo, 3.22, 3.0, 0));
  tag(cort, 'cortina'); int.add(cort);
  // porta: apoio de braço e alto-falante
  pivo.add(box(0.5, 0.06, 0.08, M.painelMat, -0.7, 1.95, 0.05));
  const spk = cyl(0.08, 0.08, 0.02, M.preto, 20); spk.rotation.x = Math.PI / 2; spk.position.set(-0.4, 1.55, 0.03); pivo.add(spk);

  return { group: g, porta: pivo, interior: int };
}

/* ---------------- visualizador ---------------- */
export function createViewer(container, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x404048, 0.55); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(7, 12, -6); sol.castShadow = true;
  sol.shadow.mapSize.set(opts.lowPower ? 1024 : 2048, opts.lowPower ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02;
  scene.add(sol);
  const luzCab = new THREE.PointLight(0xfff1e0, 0, 5, 1.2); luzCab.position.set(2.4, 2.9, 0); scene.add(luzCab);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.32 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);

  const M = materiais();
  const truck = montarCaminhao(M);
  scene.add(truck.group);
  const pickables = []; truck.group.traverse(o => { if (o.isMesh) pickables.push(o); });

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false; controls.minDistance = 3; controls.maxDistance = 22;
  controls.maxPolarAngle = 88 * D; controls.autoRotateSpeed = 1.2;

  /* --- estado da câmera em coordenadas esféricas --- */
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  function sph(t, yaw, pitch, dist) {
    const cp = Math.cos(pitch);
    return new THREE.Vector3(t.x + dist * cp * Math.cos(yaw), t.y + dist * Math.sin(pitch), t.z + dist * cp * Math.sin(yaw));
  }
  function readSph() {
    const v = camera.position.clone().sub(controls.target); const d = v.length();
    return { t: controls.target.clone(), yaw: Math.atan2(v.z, v.x), pitch: Math.asin(THREE.MathUtils.clamp(v.y / d, -1, 1)), dist: d };
  }
  function setHome() {
    controls.target.copy(v3(HOME.t));
    camera.position.copy(sph(controls.target, HOME.ext[0] * D, HOME.ext[1] * D, HOME.ext[2]));
    controls.update();
  }
  setHome();

  /* --- animações --- */
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let anim = null, mode = 'out', doorAngle = 0, doorTarget = 0, token = 0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function run(update, ms) {
    return new Promise(res => { anim = { start: performance.now(), ms: reduce ? 1 : ms, update, res }; });
  }
  function orbitTo(t, yaw, pitch, dist, ms = 2300) {
    const a = readSph(); let dy = yaw - a.yaw;
    while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    const t0 = a.t.clone(), t1 = t.clone();
    return run(k => {
      const e = ease(k);
      controls.target.lerpVectors(t0, t1, e);
      camera.position.copy(sph(controls.target, a.yaw + dy * e, a.pitch + (pitch - a.pitch) * e, a.dist + (dist - a.dist) * e));
    }, ms);
  }
  function pathTo(points, t1, ms = 2200) {
    const curve = new THREE.CatmullRomCurve3([camera.position.clone(), ...points], false, 'centripetal');
    const t0 = controls.target.clone();
    return run(k => { const e = ease(k); camera.position.copy(curve.getPoint(e)); controls.target.lerpVectors(t0, t1, e); }, ms);
  }
  function door(open) {
    doorTarget = open ? -1.15 : 0;
    const a0 = doorAngle;
    return run(k => { doorAngle = a0 + (doorTarget - a0) * ease(k); truck.porta.rotation.y = doorAngle; }, 900);
  }
  function fovTo(f) { const f0 = camera.fov; return k => { camera.fov = f0 + (f - f0) * k; camera.updateProjectionMatrix(); }; }
  let fovIn = 68, fovOut = 38;
  function limitsOut() { controls.minDistance = 2.2; controls.maxDistance = 22; controls.maxPolarAngle = 88 * D; controls.enableZoom = true; }
  function limitsIn() { controls.minDistance = 0.25; controls.maxDistance = 1.9; controls.maxPolarAngle = 175 * D; }

  async function goOutside(tk) {
    if (mode !== 'in') return;
    const d = DOOR_OUT;
    const outPos = sph(v3(d.t), d.ext[0] * D, d.ext[1] * D, d.ext[2]);
    { const fv = fovTo(fovOut); const curve = new THREE.CatmullRomCurve3([camera.position.clone(), new THREE.Vector3(2.75, 2.45, -0.9), new THREE.Vector3(2.75, 2.5, -2.3), outPos], false, 'centripetal'); const t0 = controls.target.clone();
      await run(k => { const e = ease(k); camera.position.copy(curve.getPoint(e)); controls.target.lerpVectors(t0, v3(d.t), e); fv(e); }, 1800); }
    if (tk !== token) return;
    mode = 'out'; luzCab.intensity = 0; limitsOut();
    await door(false);
  }
  async function goInside(camPos, target, tk) {
    if (mode !== 'in') {
      limitsOut();
      const d = DOOR_OUT;
      await orbitTo(v3(d.t), d.ext[0] * D, d.ext[1] * D, d.ext[2], 1900);
      if (tk !== token) return;
      await door(true);
      if (tk !== token) return;
      luzCab.intensity = 6; limitsIn(); controls.minDistance = 0.01; controls.maxDistance = 30;
      const fv = fovTo(fovIn);
      const curve = new THREE.CatmullRomCurve3([camera.position.clone(), new THREE.Vector3(2.75, 2.5, -2.3), new THREE.Vector3(2.75, 2.45, -0.9), camPos], false, 'centripetal');
      const t0 = controls.target.clone();
      await run(k => { const e = ease(k); camera.position.copy(curve.getPoint(e)); controls.target.lerpVectors(t0, target, e); fv(e); }, 2300);
      mode = 'in';
    } else {
      controls.minDistance = 0.01; controls.maxDistance = 30;
      await pathTo([camPos], target, 1500);
    }
    limitsIn();
  }

  /* --- contorno vermelho e produto --- */
  const fx = new THREE.Group(); scene.add(fx);
  let pulse = [];
  function clearFx() {
    fx.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); if (o.material) o.material.dispose && o.material.dispose(); });
    fx.clear(); pulse = [];
  }
  function outline(names) {
    truck.group.updateMatrixWorld(true);
    truck.group.traverse(o => {
      if (!o.isMesh || names.indexOf(o.userData.zone) < 0) return;
      const eg = new THREE.EdgesGeometry(o.geometry, 30);
      const mat = new THREE.LineBasicMaterial({ color: 0xff2b2b, transparent: true, opacity: 0.9, depthTest: false });
      const l = new THREE.LineSegments(eg, mat); l.matrixAutoUpdate = false; l.matrix.copy(o.matrixWorld); l.renderOrder = 10;
      fx.add(l); pulse.push(mat);
      const glow = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
      glow.userData.shared = true; glow.material.userData.glow = true; glow.matrixAutoUpdate = false; glow.matrix.copy(o.matrixWorld); glow.renderOrder = 9; fx.add(glow); pulse.push(glow.material);
    });
  }
  function marker(p, n) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.14, 40), new THREE.MeshBasicMaterial({ color: 0xff2b2b, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthTest: false }));
    ring.position.copy(p); ring.lookAt(p.clone().add(n)); ring.renderOrder = 11; fx.add(ring); pulse.push(ring.material);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff2b2b, depthTest: false }));
    dot.position.copy(p); dot.renderOrder = 11; fx.add(dot);
  }
  function cardTexture(src, name) {
    return new Promise(res => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
      const draw = (img, transparent) => {
        x.clearRect(0, 0, 512, 512);
        if (!transparent) {
          x.fillStyle = 'rgba(255,255,255,0.96)'; x.strokeStyle = '#e8343a'; x.lineWidth = 10;
          x.beginPath(); x.roundRect ? x.roundRect(16, 16, 480, 480, 36) : x.rect(16, 16, 480, 480); x.fill(); x.stroke();
        }
        if (img) { const r = Math.min(400 / img.width, (transparent ? 470 : 360) / img.height); const w = img.width * r, h = img.height * r; x.drawImage(img, 256 - w / 2, (transparent ? 256 : 220) - h / 2, w, h); }
        if (!transparent) { x.fillStyle = '#1d1d1b'; x.font = 'bold 34px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(String(name || '').slice(0, 26), 256, 452); }
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; res(tx);
      };
      if (!src) return draw(null, false);
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => draw(img, /^data:image\/png/.test(src) || /\.png($|\?)/i.test(src));
      img.onerror = () => draw(null, false); img.src = src;
    });
  }
  async function showProduct(p, point, normal, size) {
    const n = normal.clone().normalize();
    if (p.glb) {
      try {
        const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('./vendor/GLTFLoader.js'), import('./vendor/meshopt_decoder.module.js')]);
        const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
        const gltf = await ld.loadAsync(p.glb);
        const obj = gltf.scene; const bb = new THREE.Box3().setFromObject(obj); const s = bb.getSize(new THREE.Vector3());
        const k = size / Math.max(s.x, s.y, s.z, 0.001); obj.scale.setScalar(k);
        const c = bb.getCenter(new THREE.Vector3()).multiplyScalar(k); obj.position.copy(point).sub(c);
        obj.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
        fx.add(obj); return;
      } catch (e) { console.warn('Modelo 3D do produto não carregou, usando a imagem.', e); }
    }
    const tex = await cardTexture(p.img, p.name);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    spr.scale.set(size, size, 1); spr.renderOrder = 12;
    const at = point.clone().add(n.clone().multiplyScalar(size * 0.75));
    spr.position.copy(at); spr.material.opacity = 0; fx.add(spr);
    const lineG = new THREE.BufferGeometry().setFromPoints([point, at]);
    const line = new THREE.Line(lineG, new THREE.LineBasicMaterial({ color: 0xff2b2b, depthTest: false, transparent: true, opacity: 0.8 })); line.renderOrder = 11; fx.add(line);
    const t0 = performance.now(); const fade = () => { const k = Math.min(1, (performance.now() - t0) / 500); spr.material.opacity = k; if (k < 1) requestAnimationFrame(fade); }; fade();
  }

  /* --- API pública --- */
  async function focus(p) {
    const tk = ++token; controls.autoRotate = false; clearFx();
    const z = ZONES[p.zone] || null;
    const inside = p.zone === 'personalizado' ? !!p.inside : !!(z && z.inside);
    const point = p.pos && p.pos.length === 3 ? v3(p.pos) : (z ? v3(z.t) : null);
    if (!point) return;
    const normal = p.normal && p.normal.length === 3 ? v3(p.normal) : (z ? v3(z.n) : new THREE.Vector3(0, 1, 0));
    const size = (z && z.size) || 0.45;
    controls.enabled = false;
    // começa mostrando o caminhão inteiro
    if (mode === 'in') await goOutside(tk); if (tk !== token) return;
    const a = readSph();
    if (a.dist < 9) { await orbitTo(v3(HOME.t), a.yaw, 14 * D, 12.5, 1300); if (tk !== token) return; }
    if (inside) {
      let cam = z && z.cam ? v3(z.cam) : new THREE.Vector3(2.9, 2.55, 0.3);
      if (p.zone === 'personalizado' || (p.pos && p.pos.length === 3)) {
        const dir = new THREE.Vector3(2.4, 2.4, 0).sub(point); if (dir.length() < 0.2) dir.set(1, 0.4, 0.5);
        cam = point.clone().add(dir.normalize().multiplyScalar(Math.min(1.1, Math.max(0.6, p.dist || 0.9))));
      }
      await goInside(cam, point, tk);
    } else {
      const ext = (z && z.ext) || [-45, 15, 4];
      const yaw = (p.yaw != null ? p.yaw : ext[0]) * D, pitch = (p.pitch != null ? p.pitch : ext[1]) * D;
      const dist = p.dist != null ? p.dist : ext[2];
      limitsOut(); controls.minDistance = 1.2;
      await orbitTo(point, yaw, pitch, dist, 2600);
    }
    if (tk !== token) return;
    outline(z ? z.m : []);
    marker(point, normal);
    const cd = camera.position.distanceTo(point);
    await showProduct(p, point, normal, Math.max(0.16, Math.min(size, cd * 0.24)));
    controls.enabled = true;
  }
  async function reset() {
    const tk = ++token; clearFx(); controls.enabled = false;
    if (mode === 'in') await goOutside(tk); if (tk !== token) return;
    limitsOut(); await orbitTo(v3(HOME.t), HOME.ext[0] * D, HOME.ext[1] * D, HOME.ext[2], 1800);
    controls.enabled = true;
  }
  async function viewInside() {
    const tk = ++token; clearFx(); controls.autoRotate = false; controls.enabled = false;
    await goInside(v3(INSIDE_DEFAULT.cam), v3(INSIDE_DEFAULT.t), tk); controls.enabled = true;
  }
  async function viewOutside() {
    const tk = ++token; controls.autoRotate = false; controls.enabled = false;
    if (mode === 'in') await goOutside(tk); if (tk !== token) return;
    limitsOut(); await orbitTo(v3(HOME.t), -38 * D, 14 * D, 12, 1600); controls.enabled = true;
  }
  async function toggleRotate() {
    if (mode === 'in') { await viewOutside(); }
    controls.autoRotate = !controls.autoRotate; return controls.autoRotate;
  }
  function zoomIn() {
    const a = readSph(); const min = mode === 'in' ? 0.3 : 2.2;
    controls.enabled = false;
    orbitTo(a.t, a.yaw, a.pitch, Math.max(min, a.dist * 0.72), 700).then(() => { controls.enabled = true; });
  }

  /* --- escolha de ponto (painel do administrador) --- */
  let picking = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function onPick(ev) {
    if (!picking) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0]; if (!hit) return;
    const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    const p = hit.point;
    if (n.dot(camera.position.clone().sub(p)) < 0) n.negate();
    clearFx(); marker(p, n);
    const s = readSph(); const v = camera.position.clone().sub(p);
    picking({ pos: [p.x, p.y, p.z].map(x => +x.toFixed(3)), normal: [n.x, n.y, n.z].map(x => +x.toFixed(3)),
      yaw: Math.round(Math.atan2(v.z, v.x) / D), pitch: Math.round(Math.asin(THREE.MathUtils.clamp(v.y / v.length(), -1, 1)) / D), dist: +v.length().toFixed(2),
      part: hit.object.userData.zone || '', inside: mode === 'in', cur: s });
  }
  let downAt = null;
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) onPick(e); downAt = null; });
  function pick(cb) { picking = cb; renderer.domElement.style.cursor = cb ? 'crosshair' : ''; }
  function showPoint(p) { clearFx(); if (p && p.pos) marker(v3(p.pos), v3(p.normal || [0, 1, 0])); }

  /* --- laço de desenho --- */
  let w = 0, h = 0, w0 = 0, visible = true, running = false;
  function resize() {
    const r = container.getBoundingClientRect(); const nw = Math.max(1, r.width | 0), nh = Math.max(1, r.height | 0);
    if (nw === w && nh === h) return; w = nw; h = nh;
    renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    const first = !w0; w0 = 1; camera.aspect = w / h; fovOut = w < h ? 50 : 38;
    if (first && w < h) { HOME.ext = [-30, 14, 10.5]; setHome(); } fovIn = w < h ? 80 : 68; camera.fov = mode === 'in' ? fovIn : fovOut; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(container); resize();
  function frame(now) {
    if (anim) { const k = Math.max(0, Math.min(1, (now - anim.start) / anim.ms)); anim.update(k); if (k >= 1) { const r = anim.res; anim = null; r(); } }
    else controls.update();
    const pl = 0.55 + 0.45 * Math.sin(now / 260);
    pulse.forEach(m => { m.opacity = m.userData.glow ? 0.03 + 0.07 * pl : 0.4 + 0.55 * pl; });
    renderer.render(scene, camera);
  }
  function start() { if (!running) { running = true; renderer.setAnimationLoop(frame); } }
  function stop() { if (running) { running = false; renderer.setAnimationLoop(null); } }
  const io = new IntersectionObserver(en => { visible = en[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0.01 });
  io.observe(container); start();

  return {
    focus, reset, viewInside, viewOutside, toggleRotate, zoomIn, pick, showPoint,
    get mode() { return mode; }, resize,
    dispose() { stop(); io.disconnect(); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); }
  };
}
