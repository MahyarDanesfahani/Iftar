import { CONFIG } from "./config.js";
import { SofrehScene } from "./scene3d.js";
import { openWhatsApp } from "./order.js";
import { getLocalSunsetLabel } from "./sunset.js";

const $ = (selector) => document.querySelector(selector);
const state = { guests: CONFIG.defaultGuests, selected: new Set(["zereshk","dates","tea"]) };
const scene = new SofrehScene($("#sceneCanvas"));
$("#sceneLoading").classList.add("hidden");
$("#iftarTime").textContent = getLocalSunsetLabel();

const format = (n) => new Intl.NumberFormat("fa-IR").format(n);
function renderMenu() {
  $("#foodList").innerHTML = CONFIG.foods.map(food => {
    const selected = state.selected.has(food.id);
    return `<button type="button" class="food-item ${selected?"selected":""}" data-food="${food.id}" aria-pressed="${selected}">
      <span class="food-emoji">${food.emoji}</span>
      <span class="food-meta"><strong>${food.name}</strong><small>${food.category}</small></span>
      <span class="food-price">${format(food.price)} تومان</span><span class="checkmark">${selected?"✓":""}</span>
    </button>`;
  }).join("");
  $("#selectedCount").textContent = `${format(state.selected.size)} انتخاب`;
  const selectedFoods = CONFIG.foods.filter(f=>state.selected.has(f.id));
  const total = selectedFoods.reduce((sum,f)=>sum+f.price*state.guests,0);
  $("#totalPrice").textContent = `${format(total)} تومان`;
  scene.setFoods(selectedFoods);
  $("#sceneGuestLabel").textContent = `${format(state.guests)} نفر`;
  $("#guestCount").textContent = format(state.guests);
  return {selectedFoods,total};
}
$("#foodList").addEventListener("click", event => {
  const button = event.target.closest("[data-food]"); if(!button)return;
  const id=button.dataset.food;
  state.selected.has(id)?state.selected.delete(id):state.selected.add(id);
  renderMenu();
});
function changeGuests(delta){state.guests=Math.max(1,Math.min(12,state.guests+delta));renderMenu();}
$("#guestMinus").addEventListener("click",()=>changeGuests(-1));
$("#guestPlus").addEventListener("click",()=>changeGuests(1));
$("#sunSlider").addEventListener("input",event=>{
  const value=Number(event.target.value);scene.setSun(value);
  $("#sunLabel").textContent=value<30?"روز":value<70?"عصر":"غروب";
});
$("#resetView").addEventListener("click",()=>scene.reset());
$("#orderButton").addEventListener("click",()=>{
  const {selectedFoods,total}=renderMenu();
  if(!selectedFoods.length){alert("حداقل یک خوراکی برای سفره انتخاب کن.");return;}
  openWhatsApp({guests:state.guests,selectedFoods,total});
});
scene.setSun(82);
renderMenu();
