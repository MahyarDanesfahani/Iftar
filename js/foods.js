import * as THREE from "three";

// مدل‌های ساده و رویه‌ای غذا؛ در مرحله بعد جزئیات واقع‌گرایانه‌تر اضافه می‌کنیم.
const mat = (color, roughness = 0.72) => new THREE.MeshStandardMaterial({ color, roughness });
function plate(color = 0xf0e5cf) {
  const group = new THREE.Group();
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(.63, .57, .07, 48), mat(color, .28));
  dish.position.y = .05; dish.castShadow = true; dish.receiveShadow = true; group.add(dish);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.56, .025, 8, 48), mat(0xc5b18c, .35));
  rim.rotation.x = Math.PI / 2; rim.position.y = .09; group.add(rim);
  return group;
}
function makeRice(color = 0xf3e7c7) {
  const group = new THREE.Group();
  const riceMat = mat(color);
  for (let i = 0; i < 95; i++) {
    const grain = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), riceMat);
    grain.scale.set(.55, .35, 1.5);
    grain.position.set((Math.random() - .5) * .78, .16 + Math.random() * .12, (Math.random() - .5) * .72);
    grain.rotation.y = Math.random() * Math.PI; group.add(grain);
  }
  return group;
}
export function createFoodModel(food) {
  const group = plate();
  const color = food.color ?? 0xb77a43;
  if (food.id === "zereshk") {
    const rice = makeRice(); group.add(rice);
    const chicken = new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 12), mat(0xb96b3d));
    chicken.scale.set(1.25, .6, .8); chicken.position.set(.13, .29, .08); group.add(chicken);
    for (let i=0;i<24;i++){const berry=new THREE.Mesh(new THREE.SphereGeometry(.025,6,6),mat(0x9b2738));berry.position.set((Math.random()-.5)*.55,.29,(Math.random()-.5)*.5);group.add(berry);}
  } else if (food.id === "ghormeh" || food.id === "ash") {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.47,.37,.22,40),mat(0xe9ddc7,.3)); bowl.position.y=.17;group.add(bowl);
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.035,40),mat(color));soup.position.y=.29;group.add(soup);
    for(let i=0;i<18;i++){const bit=new THREE.Mesh(new THREE.SphereGeometry(.035,7,6),mat(food.id==="ash"?0xd4c18b:0x526d3e));bit.position.set((Math.random()-.5)*.65,.32,(Math.random()-.5)*.65);group.add(bit);}
  } else if (food.id === "kebab") {
    for(let i=0;i<3;i++){const sk=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.65,4,8),mat(color));sk.rotation.z=Math.PI/2;sk.rotation.y=.18;sk.position.set(0,.22,(i-1)*.23);group.add(sk);}
    const tomato=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat(0xc54d32));tomato.position.set(-.35,.2,.3);group.add(tomato);
  } else if (food.id === "dates") {
    for(let i=0;i<7;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.13,12,9),mat(0x57301e));d.scale.set(1,.7,.7);d.position.set(Math.cos(i)*.27,.2,Math.sin(i)*.27);group.add(d);}
  } else if (food.id === "salad") {
    for(let i=0;i<25;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),mat([0x6c9d46,0xd84d39,0x6c9d46,0xf0d45c][i%4]));b.position.set((Math.random()-.5)*.7,.18,(Math.random()-.5)*.7);group.add(b);}
  } else if (food.id === "tea") {
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.18,.15,.25,24),mat(0xf4e8d0,.25));cup.position.y=.2;group.add(cup);
    const liquid=new THREE.Mesh(new THREE.CircleGeometry(.15,24),mat(0x9b4d21));liquid.rotation.x=-Math.PI/2;liquid.position.y=.33;group.add(liquid);
    const handle=new THREE.Mesh(new THREE.TorusGeometry(.11,.025,8,18),mat(0xf4e8d0));handle.position.set(.18,.22,0);group.add(handle);
  } else {
    for(let i=0;i<5;i++){const sweet=new THREE.Mesh(new THREE.TorusGeometry(.15,.055,8,20),mat(color));sweet.position.set((i-2)*.19,.18,0);group.add(sweet);}
  }
  group.userData.foodId = food.id;
  return group;
}
