// 毎日1回動かす。まだ植えていない日の木を足し、その月の絵と README を描き直す
import { readFile, writeFile } from 'node:fs/promises';
import { drawForest } from './forest.js';
import { fetchDays } from './open-meteo.js';
import { updateReadme } from './readme.js';

const root = new URL('../', import.meta.url);
const dataFile = new URL('data/days.json', root);
const readmeFile = new URL('README.md', root);

const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10); // 日本の日付

// 一度植えた日は変えない
export function addDays(saved, fetched) {
  const known = new Set(saved.map((day) => day.date));
  const added = fetched.filter((day) => !known.has(day.date));
  return { added, days: [...saved, ...added].sort((a, b) => a.date.localeCompare(b.date)) };
}

// 天気を受け取れなくても、次の回で埋まる。3日続けて増えていないときだけ失敗にして知らせる
export function canWait(saved, today) {
  const last = saved.at(-1)?.date;
  return Boolean(last) && Date.parse(today) - Date.parse(last) <= 3 * 86400_000;
}

async function main() {
  const saved = JSON.parse(await readFile(dataFile, 'utf8'));
  // はじめの1回は約3か月分。ふだんは、止まっていた日があっても埋まるように2週間分を見る
  let fetched;
  try {
    fetched = await fetchDays(saved.length ? 14 : 92, today);
  } catch (error) {
    if (!canWait(saved, today)) throw error;
    console.log(`天気を受け取れませんでした。次の回で埋めます（${error.message}）`);
    return;
  }
  const { added, days } = addDays(saved, fetched);
  if (!added.length) {
    console.log('新しい日はありません');
    return;
  }

  const newest = days.at(-1).date;
  // こだまは新しい木のところへ移るので、前にいた月も描き直す
  const months = new Set([...added, ...saved.slice(-1)].map((day) => day.date.slice(0, 7)));
  for (const month of months) {
    const monthDays = days.filter((day) => day.date.startsWith(month));
    await writeFile(new URL(`images/${month}.svg`, root), drawForest(month, monthDays, { newest }) + '\n');
  }
  await writeFile(dataFile, '[\n' + days.map((day) => '  ' + JSON.stringify(day)).join(',\n') + '\n]\n');
  await writeFile(readmeFile, updateReadme(await readFile(readmeFile, 'utf8'), days));
  console.log(`${added.length}本植えました（${newest} まで）`);
}

if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) await main();
