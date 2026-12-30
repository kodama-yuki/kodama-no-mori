import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysInMonth, drawForest } from '../src/forest.js';
import { parseDays } from '../src/open-meteo.js';
import { updateReadme } from '../src/readme.js';
import { addDays, canWait } from '../src/update.js';
import { countKinds, kindOf } from '../src/weather.js';

const day = (date, rest = {}) => ({ date, code: 1, temp: 12, rain: 0, sun: 8, wind: 10, ...rest });

test('天気の境目で木が変わる', () => {
  assert.equal(kindOf(day('2027-01-01', { sun: 5 })), 'hare');
  assert.equal(kindOf(day('2027-01-01', { sun: 4.9 })), 'kumori');
  assert.equal(kindOf(day('2027-01-01', { rain: 1 })), 'ame');
  assert.equal(kindOf(day('2027-01-01', { rain: 30 })), 'ooame');
  assert.equal(kindOf(day('2027-01-01', { code: 73, rain: 40 })), 'yuki');
});

test('終わっていない日と、値が欠けた日は入れない', () => {
  const json = {
    daily: {
      time: ['2027-01-01', '2027-01-02', '2027-01-03'],
      weather_code: [61, 0, 0],
      temperature_2m_mean: [10.04, null, 9],
      precipitation_sum: [2.5, 0, 0],
      sunshine_duration: [5400, 0, 0],
      wind_speed_10m_max: [20, 5, 5],
    },
  };
  assert.deepEqual(parseDays(json, '2027-01-03'), [
    { date: '2027-01-01', code: 61, temp: 10, rain: 2.5, sun: 1.5, wind: 20 },
  ]);
});

test('植えた日は変えず、抜けた日は埋める', () => {
  const saved = [day('2027-01-01'), day('2027-01-03')];
  const { added, days } = addDays(saved, [day('2027-01-01', { rain: 50 }), day('2027-01-02')]);
  assert.deepEqual(
    added.map((d) => d.date),
    ['2027-01-02'],
  );
  assert.deepEqual(
    days.map((d) => d.date),
    ['2027-01-01', '2027-01-02', '2027-01-03'],
  );
  assert.equal(days[0].rain, 0);
});

test('ひと月の森に、記録のある日だけ木を描く', () => {
  assert.equal(daysInMonth('2028-02'), 29);
  const svg = drawForest('2027-02', [day('2027-02-01'), day('2027-02-02', { rain: 40, wind: 50 })], {
    newest: '2027-02-02',
  });
  assert.equal(svg.match(/data-date/g).length, 2);
  assert.equal(svg.match(/<g/g).length, 28);
  assert.doesNotMatch(svg, /NaN|undefined/);
});

test('README は目印の間だけ書き換え、何度でも動く', () => {
  const text = '前\n<!-- mori:start -->\n<!-- mori:end -->\n後\n';
  const once = updateReadme(text, [day('2027-01-01')]);
  assert.match(once, /^前\n[\s\S]*images\/2027-01\.svg[\s\S]*\n後\n$/);
  assert.equal(updateReadme(once, [day('2027-01-01')]), once);
  assert.throws(() => updateReadme('目印なし', [day('2027-01-01')]));
  assert.equal(countKinds([day('2027-01-01')]).hare, 1);
});

test('天気を受け取れないとき、3日までは待つ', () => {
  assert.equal(canWait([day('2027-01-01')], '2027-01-04'), true);
  assert.equal(canWait([day('2027-01-01')], '2027-01-05'), false);
  assert.equal(canWait([], '2027-01-05'), false);
});
