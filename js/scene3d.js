import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createFoodModel } from "./foods.js";

export class SofrehScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xd98e6b, 13, 30);
    this.camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    this.camera.position.set(0, 7.8, 12.5);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.maxPolarAngle = Math.PI / 2.05;
    this.controls.minDistance = 8; this.controls.maxDistance = 18;
    this.foodObjects = new Map();
    this.buildWorld(); this.resize();
    window.addEventListener("resize", () => this.resize());
    this.animate();
  }
  buildWorld() {
    this.scene.background = new THREE.Color(0xd98e6b);
    const hemi = new THREE.HemisphereLight(0xffe6c3, 0x304b42, 2.1); this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight(0xffd49a, 3.2); this.sun.position.set(-5, 9, 6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024,1024); this.scene.add(this.sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.MeshStandardMaterial({color:0x405b50,roughness:1}));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;this.scene.add(floor);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,.28,80),new THREE.MeshStandardMaterial({color:0x9a6846,roughness:.65}));
    table.position.y=0;table.receiveShadow=true;table.castShadow=true;this.scene.add(table);
    const cloth = new THREE.Mesh(new THREE.CylinderGeometry(4.38,4.38,.035,80),new THREE.MeshStandardMaterial({color:0xe9ddc6,roughness:.95}));
    cloth.position.y=.16;cloth.receiveShadow=true;this.scene.add(cloth);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.35,.045,10,100),new THREE.MeshStandardMaterial({color:0xb78a52,metalness:.25,roughness:.4}));
    rim.rotation.x=Math.PI/2;rim.position.y=.19;this.scene.add(rim);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.38,.55,2.4,24),new THREE.MeshStandardMaterial({color:0x69432e}));
    leg.position.y=-1.2;this.scene.add(leg);
    // شمعدان‌های کوچک برای حس سفره ایرانی
    for(const x of [-3.5,3.5]){const base=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.12,24),new THREE.MeshStandardMaterial({color:0xb68b4d,metalness:.65,roughness:.3}));base.position.set(x,.28,-2.8);this.scene.add(base);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,.7,16),base.material);stem.position.set(x,.67,-2.8);this.scene.add(stem);const flame=new THREE.Mesh(new THREE.ConeGeometry(.09,.28,12),new THREE.MeshBasicMaterial({color:0xffc15d}));flame.position.set(x,1.15,-2.8);this.scene.add(flame);}
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(.8,32,24),new THREE.MeshBasicMaterial({color:0xffd17c}));this.sunMesh.position.set(-6,5,-12);this.scene.add(this.sunMesh);
  }
  setFoods(foods) {
    for(const [id,obj] of this.foodObjects){this.scene.remove(obj);this.foodObjects.delete(id);}
    const positions = [[-2.2,.3,-1.7],[0,.3,-2.2],[2.2,.3,-1.7],[-2.5,.3,.7],[0,.3,.8],[2.5,.3,.7],[-1.2,.3,2.4],[1.2,.3,2.4]];
    foods.slice(0,8).forEach((food,i)=>{const model=createFoodModel(food);model.position.set(...positions[i]);model.scale.setScalar(.85);this.scene.add(model);this.foodObjects.set(food.id,model);});
  }
  setSun(value) {
    const t=value/100; this.sunMesh.position.set(-7+14*t,1+5*Math.sin(t*Math.PI),-12);
    const color=new THREE.Color().setHSL(.055 + t*.06,.48,.42 + .12*Math.sin(t*Math.PI));
    this.scene.background=color;this.scene.fog.color.copy(color);
    this.sun.intensity=.7+2.6*Math.sin(t*Math.PI/2);
  }
  resize(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
  animate=()=>{requestAnimationFrame(this.animate);this.controls.update();this.renderer.render(this.scene,this.camera);};
  reset(){this.camera.position.set(0,7.8,12.5);this.controls.target.set(0,0,0);this.controls.update();}
}
