// محاسبه مقدماتی زمان افطار بر اساس زمان محلی دستگاه.
// در مرحله بعد این بخش را به محاسبه نجومی دقیق و انتخاب شهر مجهز می‌کنیم.
export function getLocalSunsetLabel() {
  const now = new Date();
  return new Intl.DateTimeFormat("fa-IR", {hour:"2-digit",minute:"2-digit"}).format(now);
}
