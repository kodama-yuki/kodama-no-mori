import { drawForest } from './forest.js';
import { KINDS, countKinds, isWindy, kindOf } from './weather.js';

const $ = (id) => document.getElementById(id);
const days = await (await fetch('data/days.json')).json();
const months = [...new Set(days.map((day) => day.date.slice(0, 7)))];
const newest = days.at(-1).date;
let selected = days.length - 1;
let shownMonth = '';

function showMonth(month) {
  const monthDays = days.filter((day) => day.date.startsWith(month));
  $('forest').innerHTML = drawForest(month, monthDays, { newest });
  $('month').textContent = `${+month.slice(0, 4)}年${+month.slice(5)}月`;
  $('prev').disabled = month === months[0];
  $('next').disabled = month === months.at(-1);
  $('counts').replaceChildren(
    ...Object.entries(countKinds(monthDays)).map(([kind, count]) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = KINDS[kind].name;
      row.append(name, `${count}日`);
      return row;
    }),
  );
  shownMonth = month;
}

function select(index) {
  selected = index;
  const day = days[index];
  const month = day.date.slice(0, 7);
  if (month !== shownMonth) showMonth(month);

  document.querySelector('#forest .selected')?.classList.remove('selected');
  document.querySelector(`#forest [data-date="${day.date}"]`).classList.add('selected');

  const kind = KINDS[kindOf(day)];
  $('date').textContent = `${+month.slice(5)}月${+day.date.slice(8)}日 ${kind.name}`;
  $('planted').textContent = `${kind.tree}${isWindy(day) ? '。風が強く、葉が落ちています' : ''}`;
  const numbers = [
    ['平均気温', `${day.temp}℃`],
    ['雨', `${day.rain}mm`],
    ['日照', `${day.sun}時間`],
    ['最大風速', `${day.wind}km/h`],
  ];
  $('numbers').replaceChildren(
    ...numbers.flatMap(([label, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }),
  );
  $('yesterday').disabled = index === 0;
  $('tomorrow').disabled = index === days.length - 1;
}

// 月を変えたら、その月のいちばん新しい日を選ぶ
function moveMonth(step) {
  const month = months[months.indexOf(shownMonth) + step];
  select(days.findLastIndex((day) => day.date.startsWith(month)));
}

$('prev').addEventListener('click', () => moveMonth(-1));
$('next').addEventListener('click', () => moveMonth(1));
$('yesterday').addEventListener('click', () => select(selected - 1));
$('tomorrow').addEventListener('click', () => select(selected + 1));
$('forest').addEventListener('click', (event) => {
  const date = event.target.closest('[data-date]')?.dataset.date;
  if (date) select(days.findIndex((day) => day.date === date));
});

select(selected);
