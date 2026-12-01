/* =========================================================================
   VERIFIED SOLVABLE PUZZLES & DETERMINISTIC DAILY SEED GENERATOR
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.HERO_PUZZLES = [
  {
    id: 'classic',
    shortLabel: 'Lv 4',
    name: 'Level 4 • Classic',
    size: 5,
    arrows: [
      { id: 1, cells: [{ r: 1, c: 0 }, { r: 0, c: 0 }], dir: 'UP', color: '#2563EB' },
      { id: 2, cells: [{ r: 0, c: 2 }, { r: 0, c: 1 }], dir: 'LEFT', color: '#0D9488' },
      { id: 3, cells: [{ r: 3, c: 3 }, { r: 3, c: 4 }, { r: 2, c: 4 }], dir: 'UP', color: '#E05A47' },
      { id: 4, cells: [{ r: 3, c: 1 }, { r: 3, c: 2 }], dir: 'RIGHT', color: '#0F172A' },
      { id: 5, cells: [{ r: 2, c: 1 }, { r: 2, c: 2 }, { r: 1, c: 2 }], dir: 'UP', color: '#2563EB' },
      { id: 6, cells: [{ r: 4, c: 0 }, { r: 4, c: 1 }], dir: 'UP', color: '#0D9488' },
      { id: 7, cells: [{ r: 0, c: 3 }, { r: 1, c: 3 }], dir: 'DOWN', color: '#E05A47' },
    ],
  },
  {
    id: 'lbends',
    shortLabel: 'Lv 12',
    name: 'Level 12 • L-Bends',
    size: 6,
    arrows: [
      { id: 1, cells: [{ r: 1, c: 1 }, { r: 1, c: 0 }, { r: 0, c: 0 }], dir: 'UP', color: '#0D9488' },
      { id: 2, cells: [{ r: 0, c: 3 }, { r: 0, c: 2 }, { r: 0, c: 1 }], dir: 'LEFT', color: '#2563EB' },
      { id: 3, cells: [{ r: 2, c: 4 }, { r: 1, c: 4 }, { r: 1, c: 5 }], dir: 'RIGHT', color: '#E05A47' },
      { id: 4, cells: [{ r: 4, c: 4 }, { r: 4, c: 5 }, { r: 3, c: 5 }], dir: 'UP', color: '#0F172A' },
      { id: 5, cells: [{ r: 3, c: 2 }, { r: 3, c: 3 }, { r: 2, c: 3 }], dir: 'UP', color: '#2563EB' },
      { id: 6, cells: [{ r: 5, c: 1 }, { r: 4, c: 1 }, { r: 4, c: 2 }], dir: 'RIGHT', color: '#0D9488' },
      { id: 7, cells: [{ r: 2, c: 1 }, { r: 3, c: 1 }], dir: 'DOWN', color: '#E05A47' },
      { id: 8, cells: [{ r: 5, c: 3 }, { r: 5, c: 4 }], dir: 'RIGHT', color: '#0F172A' },
    ],
  },
  {
    id: 'diamond',
    shortLabel: 'Lv 15',
    name: 'Level 15 • Diamond',
    size: 7,
    mask: [
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ],
    arrows: [
      { id: 1, cells: [{ r: 1, c: 3 }, { r: 0, c: 3 }], dir: 'UP', color: '#2563EB' },
      { id: 2, cells: [{ r: 3, c: 1 }, { r: 3, c: 0 }], dir: 'LEFT', color: '#0D9488' },
      { id: 3, cells: [{ r: 3, c: 5 }, { r: 3, c: 6 }], dir: 'RIGHT', color: '#E05A47' },
      { id: 4, cells: [{ r: 5, c: 3 }, { r: 6, c: 3 }], dir: 'DOWN', color: '#0F172A' },
      { id: 5, cells: [{ r: 2, c: 1 }, { r: 2, c: 2 }, { r: 1, c: 2 }], dir: 'RIGHT', color: '#2563EB' },
      { id: 6, cells: [{ r: 1, c: 4 }, { r: 2, c: 4 }, { r: 2, c: 5 }], dir: 'DOWN', color: '#0D9488' },
      { id: 7, cells: [{ r: 4, c: 5 }, { r: 4, c: 4 }, { r: 5, c: 4 }], dir: 'LEFT', color: '#E05A47' },
      { id: 8, cells: [{ r: 5, c: 2 }, { r: 4, c: 2 }, { r: 4, c: 1 }], dir: 'LEFT', color: '#0F172A' },
      { id: 9, cells: [{ r: 3, c: 2 }, { r: 3, c: 3 }, { r: 4, c: 3 }], dir: 'DOWN', color: '#2563EB' },
    ],
  },
];

/**
 * Computes today's deterministic daily puzzle index in [100, 2599]
 * from the local calendar date (YYYY-MM-DD), matching the app's salted seed.
 */
window.ArrowDrift.getDailySeedInfo = function getDailySeedInfo(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const key = `${y}-${m}-${d}`;

  // Deterministic 32-bit FNV-1a hash salted with ArrowDrift daily key
  let hash = 0x811c9dc5;
  const input = `ArrowDrift::Daily::${key}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unsigned = hash >>> 0;
  const levelNumber = 100 + (unsigned % 2500);
  const puzzleIndex = unsigned % window.ArrowDrift.HERO_PUZZLES.length;

  return {
    dateKey: key,
    levelNumber,
    puzzleIndex,
    seedHex: unsigned.toString(16).toUpperCase().padStart(8, '0'),
  };
};
