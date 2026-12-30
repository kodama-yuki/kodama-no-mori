import { KINDS, countKinds, isWindy, kindOf } from './weather.js';

const START = '<!-- mori:start -->';
const END = '<!-- mori:end -->';

export const formatDate = (date) => {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}年${month}月${day}日`;
};

export function updateReadme(text, days) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < start) throw new Error('README に森を入れる目印がありません');

  const last = days.at(-1);
  const month = last.date.slice(0, 7);
  const kind = KINDS[kindOf(last)];
  const counts = countKinds(days.filter((day) => day.date.startsWith(month)));
  const summary = Object.entries(counts)
    .filter(([, count]) => count)
    .map(([key, count]) => `${KINDS[key].name} ${count}日`)
    .join('、');
  const section = [
    `![${formatDate(last.date)}までの森](images/${month}.svg)`,
    '',
    `${formatDate(last.date)}は${kind.name}で、${kind.tree}が増えました。` +
      `平均 ${last.temp}℃、雨 ${last.rain}mm、日照 ${last.sun}時間です。` +
      (isWindy(last) ? '風が強く、葉が落ちています。' : ''),
    '',
    `今月は${summary}。はじめから数えて${days.length}本です。`,
  ].join('\n');
  return `${text.slice(0, start + START.length)}\n${section}\n${text.slice(end)}`;
}
