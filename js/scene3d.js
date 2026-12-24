import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createFoodModel } from "./foods.js";

const standard = (color, roughness = .75, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

export class SofrehScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xd98e6b, 18, 42);
    this.camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
    this.camera.position.set(0, 8.7, 14.5);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = .06;
    this.controls.maxPolarAngle = Math.PI / 2.08;
    this.controls.minDistance = 9;
    this.controls.maxDistance = 20;
    this.controls.target.set(0, .2, 0);
    this.foodObjects = new Map();
    this.flames = [];
    this.buildWorld();
    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement);
    this.animate();
  }

  buildWorld() {
    this.scene.background = new THREE.Color(0xd98e6b);
    this.scene.add(new THREE.HemisphereLight(0xffe9cf, 0x344c43, 2.15));

    this.sunLight = new THREE.DirectionalLight(0xffd5a0, 3.1);
    this.sunLight.position.set(-7, 10, 6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -10;
    this.sunLight.shadow.camera.right = 10;
    this.sunLight.shadow.camera.top = 10;
    this.sunLight.shadow.camera.bottom = -10;
    this.scene.add(this.sunLight);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), standard(0x405a4f, 1));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.65;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.buildBackdrop();
    this.buildTable();
    this.buildLanterns();
  }

  buildBackdrop() {
    // افق و سیلوئت معماری الهام‌گرفته از شهرهای ایرانی
    const skylineMat = standard(0x5b6254, 1);
    const horizon = new THREE.Mesh(new THREE.BoxGeometry(42, 2.2, .5), skylineMat);
    horizon.position.set(0, 1.1, -13);
    this.scene.add(horizon);

    for (let i = 0; i < 9; i++) {
      const x = -17 + i * 4.2;
      const h = 2.4 + (i % 3) * .8;
      const building = new THREE.Mesh(new THREE.BoxGeometry(2.8, h, .8), skylineMat);
      building.position.set(x, h / 2 + 1.9, -13.1);
      this.scene.add(building);
      if (i % 2 === 0) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(.85, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), standard(0x8b775b, .8));
        dome.position.set(x, h + 1.9, -13.1);
        dome.scale.y = .8;
        this.scene.add(dome);
      }
    }

    const rug = new THREE.Mesh(new THREE.CircleGeometry(5.3, 80), standard(0x7d4637, .95));
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = -1.58;
    this.scene.add(rug);
    for (const radius of [4.95, 4.75, 4.55]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .025, 6, 100), standard(0xd1ae76, .75));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.56;
      this.scene.add(ring);
    }
  }

  buildTable() {
    const wood = standard(0x815438, .52);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .34, 96), wood);
    top.position.y = -.05;
    top.castShadow = true;
    top.receiveShadow = true;
    this.scene.add(top);

    // پارچه روی سطح و لبه آویزان با چین‌های ملایم
    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xeee2ca, roughness: .96, side: THREE.DoubleSide
    });
    const radialSegments = 128, verticalSegments = 8;
    const positions = [], uvs = [], indices = [];
    for (let y = 0; y <= verticalSegments; y++) {
      const v = y / verticalSegments;
      for (let i = 0; i <= radialSegments; i++) {
        const a = i / radialSegments * Math.PI * 2;
        const fold = Math.sin(a * 24) * .055 + Math.sin(a * 12) * .025;
        const r = 4.38 + v * (.17 + fold);
        const yy = .14 - v * .55 + Math.sin(a * 24) * v * .045;
        positions.push(Math.cos(a) * r, yy, Math.sin(a) * r);
        uvs.push(i / radialSegments, v);
      }
    }
    for (let y = 0; y < verticalSegments; y++) {
      for (let i = 0; i < radialSegments; i++) {
        const a = y * (radialSegments + 1) + i, b = a + radialSegments + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const clothGeometry = new THREE.BufferGeometry();
    clothGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    clothGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    clothGeometry.setIndex(indices);
    clothGeometry.computeVertexNormals();
    const cloth = new THREE.Mesh(clothGeometry, clothMat);
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    this.scene.add(cloth);

    // حاشیه طلایی سفره
    const border = new THREE.Mesh(new THREE.TorusGeometry(4.4, .035, 8, 128), standard(0xb58a50, .35, .25));
    border.rotation.x = Math.PI / 2;
    border.position.y = .135;
    this.scene.add(border);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.55, .75, 1.65, 32), wood);
    leg.position.y = -1.02;
    leg.castShadow = true;
    this.scene.add(leg);

    // بشقاب‌های خالی تزئینی در حاشیه سفره
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const x = Math.cos(a) * 3.65, z = Math.sin(a) * 3.65;
      const charger = new THREE.Mesh(new THREE.CylinderGeometry(.42, .39, .045, 40), standard(0xe8ddc8, .25));
      charger.position.set(x, .18, z);
      charger.castShadow = true;
      this.scene.add(charger);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.36, .018, 8, 40), standard(0xb58a50, .3, .2));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, .21, z);
      this.scene.add(rim);
    }
  }

  buildLanterns() {
    const gold = standard(0xb78a4c, .28, .65);
    for (const x of [-3.35, 3.35]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(.23, .3, .12, 24), gold);
      base.position.set(x, .23, -2.95);
      this.scene.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.045, .07, .65, 16), gold);
      stem.position.set(x, .6, -2.95);
      this.scene.add(stem);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .35, 20, 1, true), new THREE.MeshStandardMaterial({color:0xf0c477,transparent:true,opacity:.32,side:THREE.DoubleSide}));
      glass.position.set(x, .98, -2.95);
      this.scene.add(glass);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(.075, .23, 12), new THREE.MeshBasicMaterial({color:0xffc15d}));
      flame.position.set(x, 1.2, -2.95);
      this.scene.add(flame);
      const light = new THREE.PointLight(0xffb85e, 1.2, 4);
      light.position.set(x, 1.25, -2.95);
      this.scene.add(light);
      this.flames.push({mesh:flame,light,baseY:1.2});
    }
    const sunMat = new THREE.MeshBasicMaterial({color:0xffd17c});
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(.9, 32, 24), sunMat);
    this.sunMesh.position.set(-6, 5, -12);
    this.scene.add(this.sunMesh);
  }

  setFoods(foods) {
    for (const object of this.foodObjects.values()) this.scene.remove(object);
    this.foodObjects.clear();
    const positions = [
      [-2.15,.22,-1.7], [0,.22,-2.05], [2.15,.22,-1.7],
      [-2.5,.22,.65], [0,.22,.85], [2.5,.22,.65],
      [-1.25,.22,2.45], [1.25,.22,2.45]
    ];
    foods.slice(0, 8).forEach((food, index) => {
      const model = createFoodModel(food);
      model.position.set(...positions[index]);
      model.scale.setScalar(food.id === "tea" ? .92 : .88);
      this.scene.add(model);
      this.foodObjects.set(food.id, model);
    });
  }

  setSun(value) {
    const t = value / 100;
    this.sunMesh.position.set(-7 + 14 * t, 1.1 + 5.2 * Math.sin(t * Math.PI), -12);
    const color = new THREE.Color().setHSL(.055 + t * .06, .48, .39 + .15 * Math.sin(t * Math.PI));
    this.scene.background = color;
    this.scene.fog.color.copy(color);
    this.sunLight.intensity = .55 + 2.7 * Math.sin(t * Math.PI / 2);
    this.sunLight.color.setHSL(.08 - t * .035, .7, .68);
  }

  resize() {
    const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate = () => {
    requestAnimationFrame(this.animate);
    const time = performance.now() * .001;
    this.flames.forEach((item, i) => {
      const flicker = Math.sin(time * 7 + i * 2) * .035;
      item.mesh.scale.y = 1 + flicker;
      item.light.intensity = 1.05 + Math.sin(time * 9 + i) * .18;
    });
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  reset() {
    this.camera.position.set(0, 8.7, 14.5);
    this.controls.target.set(0, .2, 0);
    this.controls.update();
  }
}
