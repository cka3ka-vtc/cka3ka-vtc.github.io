import { CONFIG } from '../config.js';

export function initFooterAge() {
  const el = document.getElementById('footerAgeNum');
  if (!el) return;

  const { year, month, day } = CONFIG.foundedDate;
  const founded = new Date(year, month, day);
  const now = new Date();

  let years = now.getFullYear() - founded.getFullYear();
  const monthDiff = now.getMonth() - founded.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < founded.getDate())) {
    years--;
  }

  const plural = (n) => {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n100 >= 11 && n100 <= 19) return 'лет';
    if (n10 === 1) return 'год';
    if (n10 >= 2 && n10 <= 4) return 'года';
    return 'лет';
  };

  el.textContent = `${years} ${plural(years)}`;
}