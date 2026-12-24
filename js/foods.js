import * as THREE from "three";

const material = (color, roughness = 0.72, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

function addMesh(group, geometry, mat, position, rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createPlate() {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(.66, .59, .075, 56), material(0xf0e7d6, .26), [0, .055, 0]);
  addMesh(group, new THREE.TorusGeometry(.59, .022, 8, 56), material(0xc3a36c, .3, .25), [0, .096, 0], [Math.PI / 2, 0, 0]);
  addMesh(group, new THREE.CylinderGeometry(.48, .47, .012, 48), material(0xf8f0df, .35), [0, .101, 0]);
  return group;
}

function rice(group, color = 0xf2e5c4, count = 145) {
  const grainMat = material(color, .9);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * .43;
    addMesh(group, new THREE.SphereGeometry(.034, 7, 5), grainMat,
        [Math.cos(angle) * radius, .16 + Math.random() * .11, Math.sin(angle) * radius],
        [Math.random() * .5, angle, Math.random() * .5], [.55, .35, 1.65]);
  }
}

function herbs(group, count = 28, color = 0x54743b) {
  const green = material(color, .9);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .39;
    addMesh(group, new THREE.SphereGeometry(.045, 7, 5), green,
        [Math.cos(a) * r, .23, Math.sin(a) * r], [0, a, .4], [.7, .25, 1.5]);
  }
}

function makeZereshk() {
  const g = createPlate();
  rice(g);
  const chickenMat = material(0xa95731);
  addMesh(g, new THREE.SphereGeometry(.25, 20, 14), chickenMat, [.15, .29, .08], [0, 0, -.2], [1.25, .62, .83]);
  addMesh(g, new THREE.SphereGeometry(.15, 16, 12), material(0xd08b4c), [-.22, .25, -.1], [0, 0, .2], [1.3, .6, .8]);
  const berry = material(0x9b263c, .5);
  for (let i = 0; i < 38; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .38;
    addMesh(g, new THREE.SphereGeometry(.022, 7, 6), berry,
        [Math.cos(a) * r, .29 + Math.random() * .025, Math.sin(a) * r]);
  }
  return g;
}

function makeStew(color, herbColor) {
  const g = new THREE.Group();
  addMesh(g, new THREE.CylinderGeometry(.49, .4, .24, 48), material(0xe9dfca, .24), [0, .17, 0]);
  addMesh(g, new THREE.CylinderGeometry(.435, .435, .035, 48), material(color, .35), [0, .31, 0]);
  herbs(g, 26, herbColor);
  const beans = material(0xb7a06b);
  for (let i = 0; i < 13; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .34;
    addMesh(g, new THREE.SphereGeometry(.045, 9, 7), beans, [Math.cos(a) * r, .35, Math.sin(a) * r], [0, 0, .2], [1.3, .65, .8]);
  }
  return g;
}

function makeKebab() {
  const g = createPlate();
  const meat = material(0x965034, .88);
  for (let i = 0; i < 3; i++) {
    const skewer = addMesh(g, new THREE.CapsuleGeometry(.085, .68, 5, 10), meat,
        [0, .22, (i - 1) * .22], [0, 0, Math.PI / 2], [1, .72, 1]);
    skewer.rotation.z = Math.PI / 2;
  }
  addMesh(g, new THREE.SphereGeometry(.13, 16, 10), material(0xc64f35), [-.34, .2, .34], [0, 0, 0], [1.2, .65, 1]);
  addMesh(g, new THREE.SphereGeometry(.12, 16, 10), material(0x6b8a43), [.34, .18, -.32], [0, 0, 0], [1.2, .35, .8]);
  return g;
}

function makeDates() {
  const g = createPlate();
  const dateMat = material(0x4c291d, .45);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI * 2 / 8;
    addMesh(g, new THREE.SphereGeometry(.13, 14, 10), dateMat,
        [Math.cos(a) * .29, .2, Math.sin(a) * .29], [0, a, .2], [1.35, .75, .72]);
  }
  for (let i = 0; i < 4; i++) addMesh(g, new THREE.SphereGeometry(.065, 10, 8), material(0xd4b27a), [(i - 1.5) * .13, .18, 0], [0, 0, .3], [1.2, .6, .8]);
  return g;
}

function makeSalad() {
  const g = createPlate();
  const colors = [0x6f9c4a, 0xd64f3d, 0xe6c85b, 0x91ad58];
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .42;
    addMesh(g, new THREE.SphereGeometry(.07, 9, 7), material(colors[i % colors.length]),
        [Math.cos(a) * r, .18 + Math.random() * .03, Math.sin(a) * r],
        [Math.random(), a, Math.random()], [1.15, .65, .8]);
  }
  return g;
}

function makeTea() {
  const g = new THREE.Group();
  addMesh(g, new THREE.CylinderGeometry(.2, .16, .29, 32), material(0xf4ead8, .2), [0, .2, 0]);
  addMesh(g, new THREE.CylinderGeometry(.165, .165, .012, 32), material(0x8e431e, .25), [0, .35, 0]);
  addMesh(g, new THREE.TorusGeometry(.105, .027, 9, 24), material(0xf4ead8, .2), [.19, .23, 0], [0, Math.PI / 2, 0]);
  addMesh(g, new THREE.CylinderGeometry(.25, .25, .035, 40), material(0xd6c6a9, .3), [0, .045, 0]);
  return g;
}

function makeSweets() {
  const g = createPlate();
  const syrup = material(0xd69a3c, .3);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * .19;
    addMesh(g, new THREE.TorusGeometry(.105, .05, 10, 24), syrup, [x, .2, (i % 2) * .12], [Math.PI / 2, 0, 0], [1, 1, .8]);
  }
  return g;
}

export function createFoodModel(food) {
  let model;
  switch (food.id) {
    case "zereshk": model = makeZereshk(); break;
    case "ghormeh": model = makeStew(0x536d3c, 0x355a32); break;
    case "ash": model = makeStew(0x9b7545, 0x5c773b); break;
    case "kebab": model = makeKebab(); break;
    case "dates": model = makeDates(); break;
    case "salad": model = makeSalad(); break;
    case "tea": model = makeTea(); break;
    default: model = makeSweets();
  }
  model.userData.foodId = food.id;
  return model;
}
