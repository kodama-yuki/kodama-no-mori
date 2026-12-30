// 1日の天気を、どの木を植えるかに置き換える。画面と毎日の更新の両方から使う

export const KINDS = {
  hare: { name: '晴れ', tree: '枝を広げた丸い木' },
  kumori: { name: 'くもり', tree: '小さめの若木' },
  ame: { name: '雨', tree: 'まっすぐな杉と苔' },
  ooame: { name: '大雨', tree: 'しめ縄の大杉と水たまり' },
  yuki: { name: '雪', tree: '雪をのせた杉' },
};

const SNOW_CODES = [71, 73, 75, 77, 85, 86];

export function kindOf(day) {
  if (SNOW_CODES.includes(day.code)) return 'yuki';
  if (day.rain >= 30) return 'ooame';
  if (day.rain >= 1) return 'ame';
  return day.sun >= 5 ? 'hare' : 'kumori';
}

// 風の強い日は、足もとに葉が落ちる
export const isWindy = (day) => day.wind >= 20;

export function countKinds(days) {
  const counts = Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, 0]));
  for (const day of days) counts[kindOf(day)] += 1;
  return counts;
}
