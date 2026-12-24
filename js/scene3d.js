import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createFoodModel } from "./foods.js";

const standard = (color, roughness = .75, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

export class SofrehScene {
  constructor(canvas, onFoodClick = () => {}) {
    this.canvas = canvas;
    this.onFoodClick = onFoodClick;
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
    this.foodAnimations = new Map();
    this.flames = [];
    this.revealProgress = 0;
    this.revealStartedAt = null;
    this.isRevealed = false;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.canvas.addEventListener("pointerdown", event => this.handleFoodPointer(event));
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
    this.buildCover();
  }

  buildBackdrop() {
    const skylineMat = standard(0x5b6254, 1);
    const horizon = new THREE.Mesh(new THREE.BoxGeometry(42, 2.2, .5), skylineMat);
    horizon.position.set(0, 1.1, -13);
    this.scene.add(horizon);

    for (let i = 0; i < 9; i++) {
      const x = -17 + i * 4.2, h = 2.4 + (i % 3) * .8;
      const building = new THREE.Mesh(new THREE.BoxGeometry(2.8, h, .8), skylineMat);
      building.position.set(x, h / 2 + 1.9, -13.1);
      this.scene.add(building);
      if (i % 2 === 0) {
        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(.85, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
            standard(0x8b775b, .8)
        );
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

    const clothMat = new THREE.MeshStandardMaterial({color:0xeee2ca,roughness:.96,side:THREE.DoubleSide});
    const radialSegments = 128, verticalSegments = 8, positions = [], uvs = [], indices = [];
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

    const border = new THREE.Mesh(new THREE.TorusGeometry(4.4, .035, 8, 128), standard(0xb58a50, .35, .25));
    border.rotation.x = Math.PI / 2;
    border.position.y = .135;
    this.scene.add(border);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.55, .75, 1.65, 32), wood);
    leg.position.y = -1.02;
    leg.castShadow = true;
    this.scene.add(leg);

    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, x = Math.cos(a) * 3.65, z = Math.sin(a) * 3.65;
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
      base.position.set(x, .23, -2.95); this.scene.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.045, .07, .65, 16), gold);
      stem.position.set(x, .6, -2.95); this.scene.add(stem);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .35, 20, 1, true),
          new THREE.MeshStandardMaterial({color:0xf0c477,transparent:true,opacity:.32,side:THREE.DoubleSide}));
      glass.position.set(x, .98, -2.95); this.scene.add(glass);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(.075, .23, 12), new THREE.MeshBasicMaterial({color:0xffc15d}));
      flame.position.set(x, 1.2, -2.95); this.scene.add(flame);
      const light = new THREE.PointLight(0xffb85e, 1.2, 4);
      light.position.set(x, 1.25, -2.95); this.scene.add(light);
      this.flames.push({mesh:flame,light});
    }
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(.9, 32, 24), new THREE.MeshBasicMaterial({color:0xffd17c}));
    this.sunMesh.position.set(-6, 5, -12);
    this.scene.add(this.sunMesh);
  }

  buildCover() {
    this.coverGroup = new THREE.Group();
    const coverMaterial = new THREE.MeshStandardMaterial({
      color: 0xeadcc0, roughness: .98, side: THREE.DoubleSide,
      transparent: true, opacity: 1
    });
    const top = new THREE.Mesh(new THREE.CircleGeometry(4.28, 96), coverMaterial);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 1.08;
    top.castShadow = true;
    this.coverGroup.add(top);

    const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(4.28, 4.42, 1.02, 96, 1, true),
        coverMaterial
    );
    skirt.position.y = .56;
    skirt.castShadow = true;
    this.coverGroup.add(skirt);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(4.4, .045, 10, 96), standard(0xb58a50, .34, .25));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = .12;
    this.coverGroup.add(trim);

    this.scene.add(this.coverGroup);
  }

  setFoods(foods, guestCount = 2) {
    for (const object of this.foodObjects.values()) this.scene.remove(object);
    this.foodObjects.clear();
    this.foodAnimations.clear();

    const count = Math.max(1, foods.length);
    const radius = guestCount >= 7 ? 2.15 : 2.0;
    foods.slice(0, 8).forEach((food, index) => {
      const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
      const model = createFoodModel(food);
      model.position.set(Math.cos(angle) * radius, .24, Math.sin(angle) * radius);
      model.scale.setScalar(.001);
      model.userData.foodId = food.id;
      model.traverse(child => { if (child.isMesh) child.userData.foodId = food.id; });
      this.scene.add(model);
      this.foodObjects.set(food.id, model);
      this.foodAnimations.set(food.id, {delay:index * 0.13, started:false});
    });
    this.currentGuestCount = guestCount;
    if (this.isRevealed) this.animateFoodIn();
  }

  animateFoodIn() {
    let index = 0;
    for (const [id, object] of this.foodObjects) {
      const animation = this.foodAnimations.get(id) || {};
      animation.started = true;
      animation.startAt = performance.now() + index * 120;
      animation.fromY = object.position.y - .45;
      animation.targetY = .24;
      object.position.y = animation.fromY;
      object.scale.setScalar(.001);
      this.foodAnimations.set(id, animation);
      index++;
    }
  }

  reveal() {
    if (this.isRevealed || this.revealStartedAt !== null) return;
    this.revealStartedAt = performance.now();
    this.isRevealed = true;
    this.animateFoodIn();
  }

  handleFoodPointer(event) {
    if (!this.isRevealed) return;
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects([...this.foodObjects.values()], true);
    const foodId = hits.find(hit => hit.object.userData.foodId)?.object.userData.foodId;
    if (foodId) this.onFoodClick(foodId);
  }

  updateAnimations(now) {
    if (this.revealStartedAt !== null) {
      const t = Math.min(1, (now - this.revealStartedAt) / 1700);
      const eased = easeOutCubic(t);
      this.coverGroup.position.set(5.5 * eased, 2.0 * eased, 0);
      this.coverGroup.rotation.z = -.45 * eased;
      this.coverGroup.scale.setScalar(1 - .18 * eased);
      this.coverGroup.traverse(child => {
        if (child.material && child.material.transparent) child.material.opacity = 1 - eased;
      });
      if (t >= 1) this.coverGroup.visible = false;
    }

    for (const [id, animation] of this.foodAnimations) {
      if (!animation.started || now < animation.startAt) continue;
      const t = Math.min(1, (now - animation.startAt) / 520);
      const eased = easeOutCubic(t);
      const object = this.foodObjects.get(id);
      if (!object) continue;
      object.scale.setScalar(.88 * eased);
      object.position.y = animation.fromY + (animation.targetY - animation.fromY) * eased;
    }
  }

  setSun(value) {
    const t = value / 100;
    this.sunMesh.position.set(-7 + 14 * t, 1.1 + 5.2 * Math.sin(t * Math.PI), -12);
    const color = new THREE.Color().setHSL(.055 + t * .06, .48, .39 + .15 * Math.sin(t * Math.PI));
    this.scene.background = color;
    this.scene.fog.color.copy(color);
    this.sunLight.intensity = .55 + 2.7 * Math.sin(t * Math.PI / 2);
    this.sunLight.color.setHSL(.08 - t * .035, .7, .68);
    if (value >= 88) this.reveal();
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
    const now = performance.now(), time = now * .001;
    this.flames.forEach((item, i) => {
      item.mesh.scale.y = 1 + Math.sin(time * 7 + i * 2) * .035;
      item.light.intensity = 1.05 + Math.sin(time * 9 + i) * .18;
    });
    this.updateAnimations(now);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  reset() {
    this.camera.position.set(0, 8.7, 14.5);
    this.controls.target.set(0, .2, 0);
    this.controls.update();
  }
}

