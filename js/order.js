import { CONFIG } from "./config.js";
export function openWhatsApp({guests, selectedFoods, total}) {
  if (!CONFIG.whatsappNumber) {
    alert("برای فعال‌سازی سفارش، شماره واتساپ فروشگاه را در فایل js/config.js وارد کن.");
    return;
  }
  const lines = [
    `سلام، سفارش جدید از ${CONFIG.brand}`,
    `تعداد مهمان: ${guests}`,
    "اقلام سفارش:",
    ...selectedFoods.map(f => `- ${f.name}: ${formatPrice(f.price * guests)} تومان`),
    `مبلغ کل: ${formatPrice(total)} تومان`
  ];
  const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
function formatPrice(value){return new Intl.NumberFormat("fa-IR").format(value);}
