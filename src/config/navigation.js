// src/config/navigation.js

export const navItems = [
  {
    id: 'oop-kategorija',
    title: 'OOP (Java)',
    icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
    category: 'Java',
    subItems: [
      { id: 'oop-1', title: '1. Uvod i Klase', path: '/predmeti/oop-1' },
      { id: 'oop-2', title: '2. Enkapsulacija i Nasleđivanje', path: '/predmeti/oop-2' },
      { id: 'oop-3', title: '3. Polimorfizam i UML', path: '/predmeti/oop-3' },
      { id: 'oop-4', title: '4. Praktični Primeri i Zadaci', path: '/predmeti/oop-4' },
    ],
  },
  {
    id: 'baze-kategorija',
    title: 'Baze Podataka (SQL)',
    icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4M4 7v10M12 21v-8M20 7v10',
    category: 'SQL',
    subItems: [
      { id: 'baze-podataka', title: '1. Uvod i SELECT osnove', path: '/predmeti/baze-podataka' },
      { id: 'sql-2', title: '2. WHERE, LIKE i ORDER BY', path: '/predmeti/sql-2' },
      { id: 'sql-3', title: '3. Agregacija i GROUP BY', path: '/predmeti/sql-3' },
      { id: 'sql-4', title: '4. Relacije i JOIN', path: '/predmeti/sql-4' },
    ],
  },
  {
    id: 'veb-kategorija',
    title: 'Veb Razvoj',
    icon: 'M9.75 17.25l4.5-4.5-4.5-4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    category: 'Frontend',
    subItems: [
      { id: 'veb-1', title: '1. Osnove HTML-a', path: '/predmeti/veb-1' },
      { id: 'veb-2', title: '2. Stilizovanje uz CSS', path: '/predmeti/veb-2' },
      { id: 'veb-3', title: '3. JS: Temelji i logika', path: '/predmeti/veb-3' },
      { id: 'veb-4', title: '4. JS: Organizacija podataka', path: '/predmeti/veb-4' },
      { id: 'veb-5', title: '5. JS: DOM i Interfejs', path: '/predmeti/veb-5' },
      { id: 'veb-6', title: '6. JS: Validacija i API', path: '/predmeti/veb-6' },
    ],
  },
  {
    id: 'python-kategorija',
    title: 'Python i Algoritmi',
    icon: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    category: 'Python',
    subItems: [
      { id: 'python-1', title: '1. Promenljive i stringovi', path: '/predmeti/python-1' },
      { id: 'python-2', title: '2. Grananja i petlje', path: '/predmeti/python-2' },
      { id: 'python-3', title: '3. Liste i rečnici', path: '/predmeti/python-3' },
      { id: 'python-4', title: '4. Funkcije i mini-projekat', path: '/predmeti/python-4' },
    ],
  },
  {
    id: 'c-kategorija',
    title: 'C i C# Osnove',
    icon: 'M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5',
    category: 'C',
    subItems: [
      { id: 'c-1', title: '1. Osnove jezika C', path: '/predmeti/c-1' },
      { id: 'csharp-1', title: '2. Uvod u C# i klase', path: '/predmeti/csharp-1' },
    ],
  },
  {
    id: 'git-kategorija',
    title: 'Git i GitHub',
    icon: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4',
    category: 'Git',
    subItems: [
      { id: 'git-1', title: '1. Git osnove i grane', path: '/predmeti/git-1' },
      { id: 'git-2', title: '2. GitHub i timski rad', path: '/predmeti/git-2' },
    ],
  },
  {
    id: 'laboratorija',
    title: 'Laboratorija koda',
    icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
    path: '/vezbaonica',
  },
  {
    id: 'testovi',
    title: 'Školski testovi',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    path: '/testovi',
  },
  {
    id: 'podsetnik',
    title: 'Brzi podsetnik',
    icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    path: '/podsetnik',
  },
];

export const getAllLessons = () => {
  return navItems.flatMap((kategorija) => kategorija.subItems || []);
};

export const getAdjacentLessons = (currentSlug) => {
  const allLessons = getAllLessons();
  const currentIndex = allLessons.findIndex((lesson) => lesson.id === currentSlug);

  if (currentIndex === -1) {
    return { prev: null, next: null };
  }

  const prev = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const next = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  return { prev, next };
};
