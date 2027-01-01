// src/lib/site.js
// St. Lucia Learning Centre's identity and contact details in ONE place.
// The admin panel (School details) edits these; every page reads them through useSiteInfo().
import { useSite } from './content';

export const siteDefaults = {
  schoolName: 'St. Lucia',
  schoolType: 'Learning Centre',
  motto: 'Strive to Excel',
  curriculum: 'Uganda National Curriculum (UNEB)',
  sectionsBadge: 'Day & Boarding · Since 2013',
  logo: '',
  phone: '0772 395 977',
  secondaryPhone: '0703 536 925',
  whatsapp: '0772 395 977',
  email: 'stlucia.lc17@gmail.com',
  tiktok: 'https://www.tiktok.com/@st.lucialearningcentre',
  address: "Wabigalo, Mityana (Magala 'A' Cell, Ttamu Division)",
  poBox: 'P.O. Box Mityana, Uganda',
  mapQuery: 'St. Lucia Learning Centre, Wabigalo, Mityana, Uganda',
  directorName: 'Lubega Michael',
  headteacherName: 'Nabanoba Margret',
  unebCentre: '670212',
  nurseryReg: 'MoESTS/ECD/06/2016/01',
  primaryReg: 'PPS/S/667',
  foundedYear: '2013',
  // 0 = Sunday ... 6 = Saturday
  hours: { days: [1, 2, 3, 4, 5, 6], open: '08:00', close: '17:00' },
};

export const digits = (p) => String(p || '').replace(/\D/g, '');
// 0772 395 977 -> 256772395977 (the form WhatsApp links need)
export const intl = (p) => {
  const d = digits(p);
  if (!d) return '';
  if (d.startsWith('256')) return d;
  if (d.startsWith('0')) return `256${d.slice(1)}`;
  return d.length === 9 ? `256${d}` : d;
};

const normalizeTiktok = (val) => {
  const s = String(val || '').trim();
  if (!s) return '';
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  const handle = s.startsWith('@') ? s : `@${s}`;
  return `https://www.tiktok.com/${handle}`;
};

const tiktokHandleOf = (url) => {
  const m = String(url || '').match(/@[A-Za-z0-9._-]+/);
  return m ? m[0] : '@st.lucialearningcentre';
};

export function useSiteInfo() {
  const s = useSite(siteDefaults);
  const tiktokUrl = normalizeTiktok(s.tiktok);
  return {
    ...s,
    phoneTel: digits(s.phone),
    secondaryPhoneTel: digits(s.secondaryPhone),
    waNumber: intl(s.whatsapp || s.phone),
    tiktokUrl,
    tiktokHandle: tiktokHandleOf(tiktokUrl),
    logoUrl: s.logo || '/logo.jpg',
    fullName: [s.schoolName, s.schoolType].filter(Boolean).join(' '),
  };
}

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // the week starts on Monday
export function daysLabel(days = []) {
  const on = WEEK.filter((d) => days.includes(d));
  if (!on.length) return 'Closed all week';
  const groups = [[on[0]]];
  for (let i = 1; i < on.length; i++) {
    if (WEEK.indexOf(on[i]) === WEEK.indexOf(on[i - 1]) + 1) groups[groups.length - 1].push(on[i]);
    else groups.push([on[i]]);
  }
  const parts = groups.map((g) => (g.length >= 3 ? `${DAY[g[0]]} to ${DAY[g[g.length - 1]]}` : g.map((d) => DAY[d]).join(' and ')));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}