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
      { id: 'veb-0-mreze', title: '0. Računarske mreže, OSI i HTTP', path: '/predmeti/veb-0-mreze' },
      { id: 'veb-1', title: '1. Osnove HTML-a', path: '/predmeti/veb-1' },
      { id: 'veb-2', title: '2. Stilizovanje uz CSS', path: '/predmeti/veb-2' },
      { id: 'veb-3', title: '3. JS: Temelji i logika', path: '/predmeti/veb-3' },
      { id: 'veb-4', title: '4. JS: Organizacija podataka', path: '/predmeti/veb-4' },
      { id: 'veb-5', title: '5. JS: DOM i Interfejs', path: '/predmeti/veb-5' },
      { id: 'veb-6', title: '6. JS: Validacija i API', path: '/predmeti/veb-6' },
      { id: 'veb-7-php-osnove', title: '7. PHP osnove, nizovi i forme', path: '/predmeti/veb-7-php-osnove' },
      { id: 'veb-8-php-mysql-sesije', title: '8. PHP + MySQL, kolačići i sesije', path: '/predmeti/veb-8-php-mysql-sesije' },
      { id: 'veb-9-oop-php-wp-aspnet', title: '9. OOP PHP, WordPress i ASP.NET', path: '/predmeti/veb-9-oop-php-wp-aspnet' },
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
    id: 'primena-kategorija',
    title: 'Primena računara (I razred)',
    icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    category: 'Primena',
    subItems: [
      { id: 'primena-1-ikt', title: '1. IKT u savremenom društvu', path: '/predmeti/primena-1-ikt' },
      { id: 'primena-2-os', title: '2. Operativni sistem i zaštita', path: '/predmeti/primena-2-os' },
      { id: 'primena-3-dokumenti', title: '3. Digitalni dokumenti i prezentacije', path: '/predmeti/primena-3-dokumenti' },
      { id: 'primena-4-tabele', title: '4. Tabelarna izračunavanja (Excel)', path: '/predmeti/primena-4-tabele' },
      { id: 'primena-5-otvoreni-podaci', title: '5. Otvoreni podaci (CSV/JSON)', path: '/predmeti/primena-5-otvoreni-podaci' },
    ],
  },
  {
    id: 'paradigme-kategorija',
    title: 'Programske paradigme (IV razred)',
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    category: 'Paradigme',
    subItems: [
      { id: 'paradigme-1-pregled', title: '1. Pregled programskih paradigmi', path: '/predmeti/paradigme-1-pregled' },
      { id: 'paradigme-2-logika', title: '2. Predikatska logika i Hornove klauzule', path: '/predmeti/paradigme-2-logika' },
      { id: 'paradigme-3-prolog-osnove', title: '3. PROLOG: Činjenice, pravila i unifikacija', path: '/predmeti/paradigme-3-prolog-osnove' },
      { id: 'paradigme-4-prolog-liste-rez', title: '4. PROLOG: Rekurzija, liste i rez (!)', path: '/predmeti/paradigme-4-prolog-liste-rez' },
      { id: 'paradigme-5-fp-osnove', title: '5. Funkcionalno prog. i Karijeve funkcije', path: '/predmeti/paradigme-5-fp-osnove' },
      { id: 'paradigme-6-fp-liste-hof', title: '6. Haskell: Liste, map/filter/fold', path: '/predmeti/paradigme-6-fp-liste-hof' },
      { id: 'paradigme-7-fp-tipovi-monade', title: '7. Algebarski tipovi, funktori i monade', path: '/predmeti/paradigme-7-fp-tipovi-monade' },
      { id: 'paradigme-8-ai-ml-uvod', title: '8. Savremena AI i Mašinsko učenje', path: '/predmeti/paradigme-8-ai-ml-uvod' },
      { id: 'paradigme-9-ml-knn-metrike', title: '9. Matrica konfuzije i kNN (Python)', path: '/predmeti/paradigme-9-ml-knn-metrike' },
      { id: 'paradigme-10-ai-etika', title: '10. Gotovi AI modeli, ograničenja i etika', path: '/predmeti/paradigme-10-ai-etika' },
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
