// src/config/searchIndex.js
import { navItems } from './navigation';

const lessonEntries = navItems.flatMap((cat) =>
  (cat.subItems || []).map((item) => ({
    id: item.id,
    title: item.title,
    category: cat.title,
    path: item.path,
  }))
);

export const searchIndex = [
  ...lessonEntries,
  { id: 'vezbaonica', title: 'Laboratorija koda (Web, Python, Java, C, C#, SQL)', category: 'Praksa', path: '/vezbaonica' },
  { id: 'podsetnik', title: 'Brzi podsetnik (Cheat Sheets)', category: 'Alati', path: '/podsetnik' },
  { id: 'moj-profil', title: 'Moj profil, statistika i dnevnik rada', category: 'Nalog', path: '/moj-profil' },
  { id: 'profesor', title: 'Profesorski panel (Ocenjivanje i izveštaji)', category: 'Profesor', path: '/profesor' },
];
