// ひと月分の森を SVG の文字列にする。横が曜日（日曜から）、縦が週
import { isWindy, kindOf } from './weather.js';

const W = 36; // マスの横半分
const H = 18; // マスの縦半分
const Z = 36; // 高さ1の長さ

const LEAF = [
  { below: 8, round: '#a8813f', cedar: '#4d5a30' },
  { below: 14, round: '#b8743a', cedar: '#566630' },
  { below: 20, round: '#8c8f3e', cedar: '#5f7335' },
  { below: Infinity, round: '#6f8a3a', cedar: '#4f7038' },
];
const BARK = '#6b4a33';
const SOIL = '#a5825a';
const MOSS = '#7d8a45';
const WATER = '#7f9a94';
const SNOW = '#f4efe2';
const ROPE = '#e6d3a0';

const shade = (hex, rate) =>
  '#' +
  [1, 3, 5]
    .map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * rate))
    .map((value) => Math.min(255, value).toString(16).padStart(2, '0'))
    .join('');

const point = (x, y, z) => `${+((x - y) * W).toFixed(1)},${+((x + y) * H - z * Z).toFixed(1)}`;

// 箱を1つ描く。見える3面（上・左・右）だけ
function box(x, y, z, w, d, h, color) {
  const top = [
    point(x, y, z + h),
    point(x + w, y, z + h),
    point(x + w, y + d, z + h),
    point(x, y + d, z + h),
  ];
  const left = [
    point(x, y + d, z + h),
    point(x + w, y + d, z + h),
    point(x + w, y + d, z),
    point(x, y + d, z),
  ];
  const right = [
    point(x + w, y, z + h),
    point(x + w, y + d, z + h),
    point(x + w, y + d, z),
    point(x + w, y, z),
  ];
  return (
    `<path fill="${color}" d="M${top.join('L')}Z"/>` +
    `<path fill="${shade(color, 0.84)}" d="M${left.join('L')}Z"/>` +
    `<path fill="${shade(color, 0.68)}" d="M${right.join('L')}Z"/>`
  );
}

// マスの中央に置く箱
const block = (x, y, z, size, h, color) =>
  box(x + (1 - size) / 2, y + (1 - size) / 2, z, size, size, h, color);

const leafColor = (temp) => LEAF.find((row) => temp < row.below);

const trees = {
  hare(x, y, day) {
    const leaf = leafColor(day.temp).round;
    return (
      block(x, y, 0, 0.18, 0.55, BARK) +
      block(x, y, 0.5, 0.78, 0.42, leaf) +
      block(x, y, 0.92, 0.5, 0.26, shade(leaf, 1.12))
    );
  },
  kumori(x, y, day) {
    const leaf = leafColor(day.temp).round;
    return block(x, y, 0, 0.14, 0.3, BARK) + block(x, y, 0.28, 0.46, 0.4, shade(leaf, 0.92));
  },
  ame: (x, y, day) => cedar(x, y, 1, leafColor(day.temp).cedar),
  ooame(x, y, day) {
    const leaf = leafColor(day.temp).cedar;
    return (
      block(x, y, 0, 0.36, 0.75, BARK) +
      block(x, y, 0.36, 0.44, 0.12, ROPE) +
      block(x, y, 0.72, 0.84, 0.36, shade(leaf, 0.92)) +
      block(x, y, 1.08, 0.62, 0.36, leaf) +
      block(x, y, 1.44, 0.36, 0.36, shade(leaf, 1.14))
    );
  },
  yuki: (x, y, day) => cedar(x, y, 1, leafColor(day.temp).cedar, true),
};

function cedar(x, y, scale, leaf, snowy = false) {
  const layers = [
    [0.3, 0.66, 0.95],
    [0.62, 0.48, 1.05],
    [0.94, 0.28, 1.18],
  ];
  return (
    block(x, y, 0, 0.18, 0.32, BARK) +
    layers
      .map(
        ([z, size, light]) =>
          block(x, y, z * scale, size, 0.32, shade(leaf, light)) +
          (snowy ? block(x, y, z * scale + 0.32, size, 0.07, SNOW) : ''),
      )
      .join('')
  );
}

const GROUND = { hare: SOIL, kumori: SOIL, ame: MOSS, ooame: WATER, yuki: SNOW };

const ground = (x, y, color) =>
  box(x, y, -0.3, 1, 1, 0.3, shade(SOIL, 0.8)) + box(x + 0.02, y + 0.02, 0, 0.96, 0.96, 0.02, color);

const fallenLeaves = (x, y, day) =>
  [
    [0.1, 0.8],
    [0.8, 0.84],
    [0.84, 0.3],
  ]
    .map(([dx, dy]) => box(x + dx, y + dy, 0.02, 0.1, 0.1, 0.03, shade(leafColor(day.temp).round, 1.15)))
    .join('');

// いちばん新しい木のそばにいるこだま。葉の耳と、木のしっぽ
function kodama(x, y) {
  const px = x + 0.46;
  const py = y + 0.5;
  const fur = '#f0e2c0';
  const ear = (dx) =>
    box(px + dx, py + 0.18, 0.56, 0.12, 0.08, 0.14, '#7d8f3c') +
    box(px + dx + 0.03, py + 0.18, 0.7, 0.06, 0.08, 0.12, '#9bb050');
  const eye = (dx) => box(px + dx, py + 0.4, 0.29, 0.07, 0.01, 0.13, '#33241a');
  return (
    box(px + 0.38, py - 0.04, 0.06, 0.1, 0.12, 0.3, BARK) +
    box(px + 0.36, py - 0.06, 0.34, 0.14, 0.16, 0.12, '#7d8f3c') +
    box(px + 0.07, py + 0.06, 0.02, 0.34, 0.28, 0.2, shade(fur, 0.9)) +
    box(px, py, 0.2, 0.48, 0.4, 0.36, fur) +
    ear(0) +
    ear(0.36) +
    eye(0.09) +
    eye(0.32) +
    box(px + 0.215, py + 0.4, 0.26, 0.05, 0.01, 0.04, '#9a4524')
  );
}

export const daysInMonth = (month) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();

export function drawForest(month, days, { newest } = {}) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const offset = new Date(`${month}-01T00:00:00Z`).getUTCDay();
  const total = daysInMonth(month);
  const cells = [];

  for (let number = 1; number <= total; number += 1) {
    const date = `${month}-${String(number).padStart(2, '0')}`;
    const x = (offset + number - 1) % 7;
    const y = Math.floor((offset + number - 1) / 7);
    cells.push({ date, x, y, day: byDate.get(date) });
  }
  // 奥から順に描く
  cells.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);

  const body = cells
    .map(({ date, x, y, day }) => {
      if (!day) return `<g>${ground(x, y, shade(SOIL, 1.12))}</g>`;
      const kind = kindOf(day);
      return (
        `<g data-date="${date}">${ground(x, y, GROUND[kind])}` +
        `${isWindy(day) ? fallenLeaves(x, y, day) : ''}${trees[kind](x, y, day)}` +
        `${date === newest ? kodama(x, y) : ''}</g>`
      );
    })
    .join('');

  const rows = Math.ceil((offset + total) / 7);
  const left = -rows * W - 8;
  const top = -Z * 2 - 8;
  const width = (7 + rows) * W + 16;
  const height = (7 + rows) * H + Z * 2.3 + 16;
  const [year, monthNumber] = month.split('-').map(Number);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${width} ${height}" role="img" ` +
    `aria-label="${year}年${monthNumber}月の森。${days.length}本の木">${body}</svg>`
  );
}
