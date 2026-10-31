// Data-reading items: SAT-style questions on reading a table and on using data
// as evidence, written against the tables in src/content/data/tables.json.
// Each passage is a short text plus one table; each item names its target skill,
// every other skill it exercises, and a check that recomputes its answer from the
// table (build.mjs fails if a refetch changes a number an item depends on).
//
// Evidence ids: s1, s2 ... are the passage's sentences; t:<row> is a table row and
// t:<row>:<column> one cell.

/** Skills each kind of item exercises, beyond the target. */
const S = {
  read: [['details.key-details@T4', 0.3]],
  labels: [['structure.text-features@T4', 0.4]],
  table: [['visuals.charts-maps@T6', 0.6]],
  quant6: [['visuals.quantitative@T6', 0.5], ['visuals.charts-maps@T6', 0.4]],
  claim: [['argument.claims-evidence@T7', 0.4]],
  judge: [['argument.evaluate@T7', 0.4]],
  infer: [['infer.strongest-inference@T7', 0.3]],
};
const skills = (target, ...extra) => [[target, 1], ...extra.flat()];
const CHARTS = 'visuals.charts-maps@T6';
const QUANT6 = 'visuals.quantitative@T6';
const QUANT7 = 'visuals.quantitative@T7';

export const PASSAGES = [
  {
    id: 'us-temp', table: 'noaa-us-temperature', band: 'T6',
    paragraphs: [['NOAA scientists combine readings from thousands of weather stations to find one average temperature for the 48 contiguous states each year.', 'The table groups those yearly averages by period.']],
  },
  {
    id: 'us-temp-claim', table: 'noaa-us-temperature', band: 'T7',
    paragraphs: [['A student writing about climate in the United States claims that the warming in NOAA’s records has not been steady.', 'According to the student, temperatures rose only slightly for most of the twentieth century and then rose much faster after about 1980.']],
  },
  {
    id: 'co2', table: 'noaa-co2', band: 'T6',
    paragraphs: [['Since 1958, NOAA has measured carbon dioxide in the air at an observatory high on the Mauna Loa volcano in Hawaii, far from cities and factories.', 'The table shows the yearly average for selected years.']],
  },
  {
    id: 'co2-claim', table: 'noaa-co2', band: 'T7',
    paragraphs: [['A science writer argues that carbon dioxide in the air is not only rising but rising faster over time.', 'As evidence, the writer points to the record NOAA has kept at Mauna Loa, Hawaii, since 1958.']],
  },
  {
    id: 'global-temp', table: 'nasa-global-temperature', band: 'T6',
    paragraphs: [['NASA reports global temperature as a difference, or anomaly, from a baseline: the average for 1951 to 1980.', 'A value of 0 would mean a year matched that baseline exactly.']],
  },
  {
    id: 'global-temp-history', table: 'nasa-global-temperature', band: 'T7',
    paragraphs: [['Some people assume that global warming began only recently.', 'NASA’s record shows a more complicated history: an early period of warming, a long pause, and then a steep rise.']],
  },
  {
    id: 'regions', table: 'census-regions', band: 'T6',
    paragraphs: [['The Census Bureau estimates how the population changes between censuses.', 'A region can grow in three ways: more births than deaths (natural change), people arriving from other countries (international migration), and people arriving from other parts of the United States (domestic migration).']],
  },
  {
    id: 'regions-claim', table: 'census-regions', band: 'T7',
    paragraphs: [['A news report states that every US region grew in 2024 only because of people moving in from other countries.', 'Without international migration, the report says, each region would have shrunk.']],
  },
  {
    id: 'states', table: 'census-states', band: 'T6',
    paragraphs: [['Between the 2020 census and July 2024, some of the largest states grew quickly while others lost residents.', 'One reason is domestic migration: Americans moving from one state to another.']],
  },
  {
    id: 'states-claim', table: 'census-states', band: 'T7',
    paragraphs: [['A student claims that domestic migration explains which of these six states grew.', 'To test the claim, the student checks whether every state with positive domestic migration grew and every state with negative domestic migration lost residents.']],
  },
  {
    id: 'jobs', table: 'bls-unemployment-education', band: 'T6',
    paragraphs: [['Each month, the Bureau of Labor Statistics surveys about 60,000 households to measure unemployment.', 'The table compares adults with different amounts of education in 2019, before the COVID-19 pandemic; in 2020, the year the pandemic began; and in 2024.']],
  },
  {
    id: 'jobs-claim', table: 'bls-unemployment-education', band: 'T7',
    paragraphs: [['An economist argues that more education gave workers some protection during the downturn of 2020, though no group was spared.', 'The economist also notes that the job market had largely recovered by 2024.']],
  },
  {
    id: 'life', table: 'cdc-life-expectancy', band: 'T6',
    paragraphs: [['Life expectancy at birth is one of the most common measures of a population’s health.', 'The CDC’s National Center for Health Statistics has published it for the United States for more than a century.']],
  },
  {
    id: 'life-claim', table: 'cdc-life-expectancy', band: 'T7',
    paragraphs: [['A health researcher observes that the steady gains in American life expectancy during the twentieth century had stalled by the 2010s.']],
  },
  {
    id: 'quakes', table: 'usgs-earthquakes', band: 'T6',
    paragraphs: [['Earthquake magnitude is measured on a scale where each step up by one whole number means about 32 times more energy released.', 'The US Geological Survey keeps a catalog of earthquakes around the world.']],
  },
  {
    id: 'quakes-claim', table: 'usgs-earthquakes', band: 'T7',
    paragraphs: [['After a year with many large earthquakes, a blogger wrote that earthquakes of magnitude 7 or greater “are clearly becoming more common.”']],
  },
  {
    id: 'disasters', table: 'noaa-billion-dollar-disasters', band: 'T6',
    paragraphs: [['From 1980 to 2024, NOAA counted every US weather or climate disaster whose damage reached at least $1 billion, after adjusting for inflation.', 'The agency stopped updating this record in 2025.']],
  },
  {
    id: 'disasters-claim', table: 'noaa-billion-dollar-disasters', band: 'T7',
    paragraphs: [['A student argues that the number of billion-dollar disasters in a year is not a reliable guide to how much damage disasters caused that year.']],
  },
];

// v('y1960', 'co2') reads a cell of the item's table.
export const ITEMS = [
  // ---------- US temperature ----------
  {
    passage: 'us-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'According to the table, what was the average temperature in the contiguous United States in the 1940s?',
    answer: '52.0°F', lures: [['51.7°F', 'close'], ['53.3°F', 'close'], ['51.6°F', 'close']],
    evidence: ['t:d1940:temp'], kind: 'stated',
    explain: 'Find the row for the 1940s and read across: 52.0°F.',
    check: (v) => v('d1940', 'temp') === 52 && v('d1960', 'temp') === 51.7 && v('d2000', 'temp') === 53.3 && v('d1900', 'temp') === 51.6,
  },
  {
    passage: 'us-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which period in the table had a lower average temperature than the period listed just before it?',
    answer: 'The 1960s', lures: [['The 1940s', 'close'], ['The 1980s', 'close'], ['The 2000s', 'close']],
    evidence: ['t:d1940:temp', 't:d1960:temp'], kind: 'inferred',
    explain: 'The 1960s averaged 51.7°F, lower than the 52.0°F of the 1940s. Every other period was warmer than the one before it.',
    check: (v, t) => t.rows.slice(1).filter((r, i) => r.cells[1] < t.rows[i].cells[1]).map((r) => r.id).join() === 'd1960',
  },
  {
    passage: 'us-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'According to the table, how much warmer was the average for 2020 to 2024 than the average for the 1900s?',
    answer: '2.8°F', lures: [['0.8°F', 'close'], ['1.1°F', 'close'], ['54.4°F', 'word-match']],
    evidence: ['t:d1900:temp', 't:d2020:temp'], kind: 'inferred',
    explain: '54.4°F minus 51.6°F is 2.8°F. 54.4°F is the temperature itself, not the difference.',
    check: (v) => +(v('d2020', 'temp') - v('d1900', 'temp')).toFixed(1) === 2.8 && +(v('d2020', 'temp') - v('d2010', 'temp')).toFixed(1) === 0.8 && +(v('d2020', 'temp') - v('d2000', 'temp')).toFixed(1) === 1.1,
  },
  {
    passage: 'us-temp-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the student’s claim?',
    answer: 'The average rose 0.4°F from the 1900s to the 1940s but 1.3°F from the 1980s to the 2010s.',
    lures: [
      ['The average was 51.6°F in the 1900s and 54.4°F from 2020 to 2024.', 'word-match'],
      ['The average in the 1960s, 51.7°F, was lower than the average in the 1940s, 52.0°F.', 'too-narrow'],
      ['The average rose 0.1°F from the 1900s to the 1960s but 2.6°F from the 1980s to the period 2020 to 2024.', 'close'],
    ],
    evidence: ['s2', 't:d1900:temp', 't:d1940:temp', 't:d1980:temp', 't:d2010:temp'], kind: 'inferred',
    explain: 'The claim is about the pace changing: slow before 1980, fast after. Only this choice compares a slow early rise (0.4°F over four decades) with a fast later one (1.3°F over three).',
    check: (v) => +(v('d1940', 'temp') - v('d1900', 'temp')).toFixed(1) === 0.4 && +(v('d2010', 'temp') - v('d1980', 'temp')).toFixed(1) === 1.3 && +(v('d2020', 'temp') - v('d1980', 'temp')).toFixed(1) !== 2.6,
  },

  {
    passage: 'us-temp', target: QUANT6, skills: skills(QUANT6, S.table, S.read),
    prompt: 'How did the average temperature change from the 1940s to the 1960s?',
    answer: 'It fell 0.3°F.', lures: [['It rose 0.3°F.', 'opposite'], ['It fell 0.6°F.', 'close'], ['It stayed the same.', 'plausible']],
    evidence: ['t:d1940:temp', 't:d1960:temp'], kind: 'inferred',
    explain: 'The 1940s averaged 52.0°F and the 1960s 51.7°F: 0.3°F cooler.',
    check: (v) => +(v('d1940', 'temp') - v('d1960', 'temp')).toFixed(1) === 0.3,
  },

  // ---------- carbon dioxide ----------
  {
    passage: 'co2', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Of the years shown in the table, which is the earliest with an average above 400 ppm?',
    answer: '2020', lures: [['2010', 'close'], ['2024', 'close'], ['1990', 'close']],
    evidence: ['t:y2010:co2', 't:y2020:co2'], kind: 'stated',
    explain: '2010 was 390.1 ppm, still below 400. The next year shown, 2020, was 414.2 ppm.',
    check: (v, t) => t.rows.find((r) => r.cells[1] > 400).id === 'y2020',
  },
  {
    passage: 'co2', target: QUANT6, skills: skills(QUANT6, S.table, S.read),
    prompt: 'Of the ten-year periods shown in the table, during which did the average rise the most?',
    answer: '2010 to 2020', lures: [['2000 to 2010', 'close'], ['1980 to 1990', 'close'], ['1960 to 1970', 'opposite']],
    evidence: ['t:y2010:co2', 't:y2020:co2'], kind: 'inferred',
    explain: 'From 2010 to 2020 the average rose 24.1 ppm (390.1 to 414.2), more than in any other decade shown. 1960 to 1970 had the smallest rise.',
    check: (v) => {
      const rise = [1960, 1970, 1980, 1990, 2000, 2010].map((y) => v(`y${y + 10}`, 'co2') - v(`y${y}`, 'co2'));
      return rise.indexOf(Math.max(...rise)) === 5 && rise.indexOf(Math.min(...rise)) === 0;
    },
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the writer’s argument?',
    answer: 'The average rose 8.8 ppm from 1960 to 1970 but 24.1 ppm from 2010 to 2020.',
    lures: [
      ['The average was 316.9 ppm in 1960 and 424.6 ppm in 2024.', 'word-match'],
      ['The average rose 10.4 ppm from 2020 to 2024, less than the 24.1 ppm it rose from 2010 to 2020.', 'opposite'],
      ['The average rose 12.1 ppm from 1960 to 1970 but 31.4 ppm from 2010 to 2020.', 'close'],
    ],
    evidence: ['s1', 't:y1960:co2', 't:y1970:co2', 't:y2010:co2', 't:y2020:co2'], kind: 'inferred',
    explain: 'The writer says carbon dioxide is rising faster over time. Comparing two ten-year periods, one early and one late, shows the rise speeding up. The 2020 to 2024 figure covers only four years, so it can’t be compared with a ten-year rise.',
    check: (v) => +(v('y1970', 'co2') - v('y1960', 'co2')).toFixed(1) === 8.8 && +(v('y2020', 'co2') - v('y2010', 'co2')).toFixed(1) === 24.1 && +(v('y2024', 'co2') - v('y2020', 'co2')).toFixed(1) === 10.4,
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which statement about the years 2020 to 2024 is best supported by the table?',
    answer: 'Carbon dioxide rose about 2.6 ppm a year, faster than its yearly pace from 2000 to 2010.',
    lures: [
      ['Carbon dioxide rose more slowly than in any decade since 1970, since 10.4 ppm is less than each of those ten-year rises.', 'plausible'],
      ['Carbon dioxide rose about 3.5 ppm a year, faster than its yearly pace from 2000 to 2010.', 'close'],
      ['Carbon dioxide rose about 10.4 ppm a year.', 'close'],
    ],
    evidence: ['t:y2000:co2', 't:y2010:co2', 't:y2020:co2', 't:y2024:co2'], kind: 'inferred',
    explain: 'The rise of 10.4 ppm took four years, about 2.6 ppm a year. From 2000 to 2010 it rose 20.4 ppm in ten years, about 2.0 ppm a year.',
    check: (v) => +((v('y2024', 'co2') - v('y2020', 'co2')) / 4).toFixed(1) === 2.6 && (v('y2010', 'co2') - v('y2000', 'co2')) / 10 < 2.6,
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'The writer adds that at the pace of the 2010s, carbon dioxide took less than five years to rise by 10 ppm. Which data from the table support this statement?',
    answer: 'The average rose 24.1 ppm from 2010 to 2020.',
    lures: [
      ['The average rose 10.4 ppm from 2020 to 2024.', 'word-match'],
      ['The average rose 18.2 ppm from 2010 to 2020.', 'close'],
      ['The average rose 15.3 ppm from 1990 to 2000.', 'close'],
    ],
    evidence: ['t:y2010:co2', 't:y2020:co2'], kind: 'inferred',
    explain: 'A rise of 24.1 ppm in ten years is about 10 ppm every four years, which is less than five. The 2020 to 2024 rise is about a different period, not the 2010s.',
    check: (v) => +(v('y2020', 'co2') - v('y2010', 'co2')).toFixed(1) === 24.1 && 10 / ((v('y2020', 'co2') - v('y2010', 'co2')) / 10) < 5 && +(v('y2000', 'co2') - v('y1990', 'co2')).toFixed(1) === 15.3,
  },

  // ---------- global temperature ----------
  {
    passage: 'global-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which year in the table was the coolest compared with the 1951 to 1980 average?',
    answer: '1910', lures: [['1880', 'close'], ['1970', 'close'], ['2000', 'close']],
    evidence: ['t:y1910:anomaly'], kind: 'stated',
    explain: '1910 has the lowest value, −0.44°C. 1880 was also cooler than the baseline, but only by 0.17°C.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] < a.cells[1] ? r : a)).id === 'y1910' && v('y1880', 'anomaly') < 0,
  },
  {
    passage: 'global-temp', target: CHARTS, skills: skills(CHARTS, S.labels, S.read),
    prompt: 'What does the value 0.03 for 1970 mean?',
    answer: 'Global surface temperature in 1970 was 0.03°C warmer than the 1951 to 1980 average.',
    lures: [
      ['Global surface temperature in 1970 was 0.03°C.', 'word-match'],
      ['1970 was 0.03°C warmer than 1940.', 'close'],
      ['Global temperature rose 0.03°C each year from 1940 to 1970.', 'plausible'],
    ],
    evidence: ['s1', 't:y1970:anomaly'], kind: 'stated',
    explain: 'The column heading and the text say each value is a difference from the 1951 to 1980 average, not a temperature and not a change from an earlier year.',
    check: (v) => v('y1970', 'anomaly') === 0.03 && v('y1940', 'anomaly') > v('y1970', 'anomaly'),
  },
  {
    passage: 'global-temp', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'According to the table, how much warmer was the world in 2024 than in 2010?',
    answer: '0.56°C', lures: [['1.28°C', 'word-match'], ['2.00°C', 'close'], ['0.27°C', 'close']],
    evidence: ['t:y2010:anomaly', 't:y2024:anomaly'], kind: 'inferred',
    explain: 'Both values are differences from the same baseline, so subtract them: 1.28 − 0.72 = 0.56°C. 1.28°C compares 2024 with the baseline, not with 2010.',
    check: (v) => +(v('y2024', 'anomaly') - v('y2010', 'anomaly')).toFixed(2) === 0.56 && +(v('y2024', 'anomaly') - v('y2020', 'anomaly')).toFixed(2) === 0.27,
  },
  {
    passage: 'global-temp-history', target: QUANT7, skills: skills(QUANT7, S.quant6, S.read),
    prompt: 'Which choice best describes the data in the table from 1910 to 1970?',
    answer: 'Temperatures rose from 1910 to 1940 and then changed little through 1970.',
    lures: [
      ['Temperatures fell steadily from 1910 to 1970.', 'opposite'],
      ['Temperatures stayed about the same from 1910 to 1970.', 'plausible'],
      ['Temperatures rose steeply from 1940 to 1970.', 'close'],
    ],
    evidence: ['s2', 't:y1910:anomaly', 't:y1940:anomaly', 't:y1970:anomaly'], kind: 'inferred',
    explain: 'The value went from −0.44 in 1910 to 0.12 in 1940, then to 0.03 in 1970: the early warming and the pause the text describes.',
    check: (v) => v('y1940', 'anomaly') - v('y1910', 'anomaly') > 0.5 && Math.abs(v('y1970', 'anomaly') - v('y1940', 'anomaly')) < 0.15,
  },
  {
    passage: 'global-temp-history', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to illustrate the “steep rise” the text describes?',
    answer: 'The anomaly grew from 0.03°C in 1970 to 1.28°C in 2024.',
    lures: [
      ['The anomaly grew from −0.44°C in 1910 to 0.12°C in 1940.', 'close'],
      ['The anomaly fell from 0.45°C in 1990 to 0.39°C in 2000.', 'opposite'],
      ['The anomaly grew from 0.03°C in 1970 to 0.98°C in 2024.', 'close'],
    ],
    evidence: ['s2', 't:y1970:anomaly', 't:y2024:anomaly'], kind: 'inferred',
    explain: 'The text lists the steep rise last, after the early warming and the pause. The rise since 1970, 1.25°C, is the steep one. 1910 to 1940 is the early warming.',
    check: (v) => v('y1970', 'anomaly') === 0.03 && v('y2024', 'anomaly') === 1.28 && v('y1990', 'anomaly') > v('y2000', 'anomaly'),
  },
  {
    passage: 'global-temp-history', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best compares the change from 1990 to 2024 with the change from 1910 to 1990?',
    answer: 'It rose 0.83°C in 34 years, almost as much as the 0.89°C it rose in the 80 years before.',
    lures: [
      ['It rose 1.28°C, more than in the 80 years before.', 'close'],
      ['It rose 0.83°C in 34 years, more than the 0.61°C it rose in the 80 years before.', 'close'],
      ['It rose 0.83°C, about a third as fast as from 1910 to 1990.', 'opposite'],
    ],
    evidence: ['t:y1910:anomaly', 't:y1990:anomaly', 't:y2024:anomaly'], kind: 'inferred',
    explain: '1.28 − 0.45 = 0.83 since 1990; 0.45 − (−0.44) = 0.89 from 1910 to 1990. 1.28 is the 2024 value, not the change.',
    check: (v) => +(v('y2024', 'anomaly') - v('y1990', 'anomaly')).toFixed(2) === 0.83 && +(v('y1990', 'anomaly') - v('y1910', 'anomaly')).toFixed(2) === 0.89,
  },

  // ---------- census regions ----------
  {
    passage: 'regions', target: CHARTS, skills: skills(CHARTS, S.labels, S.read),
    prompt: 'Which region had the largest net loss from domestic migration in 2024?',
    answer: 'The Northeast', lures: [['The West', 'close'], ['The Midwest', 'close'], ['The South', 'opposite']],
    evidence: ['t:ne:domestic', 't:we:domestic'], kind: 'stated',
    explain: 'The Northeast’s domestic migration was −192,109, the most negative. The South gained people from domestic migration.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[5] < a.cells[5] ? r : a)).id === 'ne' && v('so', 'domestic') > 0,
  },
  {
    passage: 'regions', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'In 2024, which source added the most people to the Midwest?',
    answer: 'International migration',
    lures: [['Natural change', 'close'], ['Domestic migration', 'opposite'], ['All three sources added about the same number of people.', 'plausible']],
    evidence: ['t:mw'], kind: 'stated',
    explain: 'International migration added 406,737 people, far more than natural change (52,741). Domestic migration took people away (−49,214).',
    check: (v) => v('mw', 'intl') > 5 * v('mw', 'natural') && v('mw', 'domestic') < 0,
  },
  {
    passage: 'regions', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'About how many people did the South gain in 2024 from all three sources together?',
    answer: 'About 1.8 million', lures: [['About 1.1 million', 'close'], ['About 6.4 million', 'word-match'], ['About 0.4 million', 'close']],
    evidence: ['t:so:natural', 't:so:intl', 't:so:domestic'], kind: 'inferred',
    explain: '218,567 + 1,144,168 + 411,004 = 1,773,739, about 1.8 million. 6.4 million is the growth from 2020 to 2024, not in 2024 alone.',
    check: (v) => Math.round((v('so', 'natural') + v('so', 'intl') + v('so', 'domestic')) / 1e5) === 18 && Math.round((v('so', 'pop2024') - v('so', 'pop2020')) * 10) === 64,
  },
  {
    passage: 'regions-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice uses data from the table to most effectively weaken the report’s statement?',
    answer: 'The South gained 218,567 people from natural change and 411,004 from domestic migration, so it would have grown even without international migration.',
    lures: [
      ['The Northeast lost 192,109 people to domestic migration but gained 567,420 from international migration.', 'word-match'],
      ['The Midwest’s natural change, 52,741, was smaller than its international migration, 406,737.', 'word-match'],
      ['The West gained 187,986 people from natural change and 41,000 from domestic migration, so it would have grown even without international migration.', 'close'],
    ],
    evidence: ['s2', 't:so:natural', 't:so:domestic'], kind: 'inferred',
    explain: 'The report says every region would have shrunk without international migration. A region that grew from the other two sources alone shows the report is wrong. The Northeast and Midwest choices fit the report instead of weakening it.',
    check: (v) => v('so', 'natural') + v('so', 'domestic') > 0 && v('ne', 'natural') + v('ne', 'domestic') < 0 && v('we', 'domestic') < 0,
  },
  {
    passage: 'regions-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'If international migration is set aside, how many of the four regions still gained people in 2024 from natural change and domestic migration combined?',
    answer: 'Three: the Midwest, the South and the West',
    lures: [['One: the South', 'too-narrow'], ['Two: the South and the West', 'close'], ['None of them', 'reported']],
    evidence: ['t:ne', 't:mw', 't:so', 't:we'], kind: 'inferred',
    explain: 'Midwest: 52,741 − 49,214 = 3,527. South: 218,567 + 411,004. West: 187,986 − 169,681 = 18,305. Only the Northeast comes out negative.',
    check: (v) => ['ne', 'mw', 'so', 'we'].filter((r) => v(r, 'natural') + v(r, 'domestic') > 0).join() === 'mw,so,we',
  },
  {
    passage: 'regions-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice correctly states what the table shows about the Northeast?',
    answer: 'Without international migration it would have lost people in 2024, since domestic migration took away more people than natural change added.',
    lures: [
      ['It gained people from domestic migration in 2024.', 'opposite'],
      ['Without international migration it would have gained people in 2024, since natural change added more people than domestic migration took away.', 'opposite'],
      ['Its population fell between April 2020 and July 2024.', 'close'],
    ],
    evidence: ['t:ne:natural', 't:ne:domestic'], kind: 'inferred',
    explain: 'Natural change added 59,344 and domestic migration removed 192,109, a net loss of 132,765 before international migration. Its population still rose from 57.62 to 57.83 million.',
    check: (v, t) => v('ne', 'natural') + v('ne', 'domestic') < 0 && v('ne', 'pop2024') > v('ne', 'pop2020') && t.rows.reduce((a, r) => (r.cells[3] > a.cells[3] ? r : a)).id !== 'ne',
  },

  // ---------- six states ----------
  {
    passage: 'states', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which state in the table had the smallest population in July 2024?',
    answer: 'North Carolina', lures: [['Illinois', 'close'], ['New York', 'close'], ['California', 'opposite']],
    evidence: ['t:nc:pop2024'], kind: 'stated',
    explain: 'North Carolina had 11.05 million people in July 2024, fewer than Illinois’s 12.71 million.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[2] < a.cells[2] ? r : a)).id === 'nc',
  },
  {
    passage: 'states', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'Which state in the table gained the most people between April 2020 and July 2024?',
    answer: 'Texas', lures: [['Florida', 'close'], ['North Carolina', 'close'], ['California', 'word-match']],
    evidence: ['t:tx:pop2020', 't:tx:pop2024', 't:fl:pop2020', 't:fl:pop2024'], kind: 'inferred',
    explain: 'Texas grew by about 2.14 million (29.15 to 31.29), more than Florida’s 1.83 million. California is the largest state but lost people.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[2] - r.cells[1] > a.cells[2] - a.cells[1] ? r : a)).id === 'tx' && v('ca', 'pop2024') < v('ca', 'pop2020'),
  },
  {
    passage: 'states', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'What do the three states in the table that lost population between 2020 and 2024 have in common?',
    answer: 'Each had more people move out to other states than move in from them in 2024.',
    lures: [
      ['Each had fewer than 20 million people in 2024.', 'plausible'],
      ['Each lost more than 1 million people.', 'close'],
      ['Each had the smallest population of the six states in 2020.', 'plausible'],
    ],
    evidence: ['t:ca', 't:ny', 't:il'], kind: 'inferred',
    explain: 'California, New York and Illinois lost people, and all three had negative domestic migration in 2024. California still had more than 39 million people, and none lost a million.',
    check: (v, t) => {
      const lost = t.rows.filter((r) => r.cells[2] < r.cells[1]).map((r) => r.id);
      return lost.join() === 'ca,ny,il' && lost.every((r) => v(r, 'domestic') < 0 && v(r, 'pop2020') - v(r, 'pop2024') < 1);
    },
  },
  {
    passage: 'states-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice best describes whether the table supports the student’s claim?',
    answer: 'It is consistent with the claim: the three states with positive domestic migration grew, and the three with negative domestic migration lost residents.',
    lures: [
      ['It contradicts the claim: Florida had negative domestic migration in 2024 but still grew.', 'close'],
      ['It contradicts the claim, because California lost residents even though it is the largest state.', 'word-match'],
      ['It cannot be used, because it gives no data on domestic migration.', 'not-in-text'],
    ],
    evidence: ['s2', 't:tx', 't:fl', 't:nc', 't:ca', 't:ny', 't:il'], kind: 'inferred',
    explain: 'The student’s test asks whether the sign of domestic migration matches growth. It does for all six states. The size of a state or of its growth doesn’t bear on the test.',
    check: (v, t) => t.rows.every((r) => r.cells[3] > 0 === r.cells[2] > r.cells[1]) && v('fl', 'domestic') > 0,
  },
  {
    passage: 'states-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best completes the student’s summary? “Of the six states, the three that gained residents from other states in 2024 ____.”',
    answer: 'all grew between 2020 and 2024, together adding more than 4.5 million people',
    lures: [
      ['all lost population between 2020 and 2024', 'opposite'],
      ['all grew between 2020 and 2024, together adding about 1.8 million people', 'close'],
      ['all grew between 2020 and 2024, together adding more than 7 million people', 'close'],
    ],
    evidence: ['t:tx', 't:fl', 't:nc'], kind: 'inferred',
    explain: 'Texas (2.14 million), Florida (1.83 million) and North Carolina (0.61 million) grew by about 4.58 million together. 1.8 million is Florida alone.',
    check: (v) => ['tx', 'fl', 'nc'].every((r) => v(r, 'domestic') > 0) && [4.5, 7].map((x) => ['tx', 'fl', 'nc'].reduce((a, r) => a + v(r, 'pop2024') - v(r, 'pop2020'), 0) > x).join() === 'true,false',
  },

  // ---------- unemployment by education ----------
  {
    passage: 'jobs', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'According to the table, what was the 2020 unemployment rate for adults whose highest education was a high school diploma?',
    answer: '9.3%', lures: [['3.6%', 'close'], ['4.2%', 'close'], ['7.9%', 'close']],
    evidence: ['t:hs:u2020'], kind: 'stated',
    explain: 'Find the high school row and the 2020 column: 9.3%.',
    check: (v) => v('hs', 'u2020') === 9.3 && v('hs', 'u2019') === 3.6 && v('hs', 'u2024') === 4.2 && v('some', 'u2020') === 7.9,
  },
  {
    passage: 'jobs', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'For which group did the unemployment rate rise the least, in percentage points, from 2019 to 2020?',
    answer: 'Bachelor’s degree or higher',
    lures: [['Less than a high school diploma', 'opposite'], ['High school diploma, no college', 'close'], ['Some college or associate degree', 'close']],
    evidence: ['t:ba:u2019', 't:ba:u2020'], kind: 'inferred',
    explain: 'Bachelor’s degree holders rose 2.7 points (2.1% to 4.8%). The other groups rose 4.9 to 6.6 points.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[2] - r.cells[1] < a.cells[2] - a.cells[1] ? r : a)).id === 'ba' && t.rows.reduce((a, r) => (r.cells[2] - r.cells[1] > a.cells[2] - a.cells[1] ? r : a)).id === 'lths',
  },
  {
    passage: 'jobs', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'In 2024, about how many times higher was the unemployment rate for adults without a high school diploma than for bachelor’s degree holders?',
    answer: 'About 2.7 times', lures: [['About 3.9 times', 'close'], ['About 1.5 times', 'close'], ['About 6 times', 'plausible']],
    evidence: ['t:lths:u2024', 't:ba:u2024'], kind: 'inferred',
    explain: '6.2 ÷ 2.3 is about 2.7. The 3.9 is the difference in percentage points (6.2 − 2.3), not how many times higher.',
    check: (v) => +(v('lths', 'u2024') / v('ba', 'u2024')).toFixed(1) === 2.7 && +(v('lths', 'u2024') - v('ba', 'u2024')).toFixed(1) === 3.9,
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the economist’s argument about 2020?',
    answer: 'In 2020 the rate for bachelor’s degree holders more than doubled, from 2.1% to 4.8%, but stayed far below the 11.9% rate for adults without a high school diploma.',
    lures: [
      ['In 2024 the rate for every group was close to its 2019 rate.', 'word-match'],
      ['The rate for adults without a high school diploma was 5.3% in 2019.', 'too-narrow'],
      ['In 2020 the rate for bachelor’s degree holders more than tripled, from 2.1% to 7.9%, but stayed below the 11.9% rate for adults without a high school diploma.', 'close'],
    ],
    evidence: ['s1', 't:ba:u2019', 't:ba:u2020', 't:lths:u2020'], kind: 'inferred',
    explain: 'The argument has two parts: no group was spared (bachelor’s holders’ rate more than doubled) and education helped (their rate stayed much lower). Only this choice shows both.',
    check: (v) => v('ba', 'u2020') > 2 * v('ba', 'u2019') && v('ba', 'u2020') < 3 * v('ba', 'u2019') && v('lths', 'u2020') === 11.9 && ['lths', 'hs', 'some', 'ba'].every((r) => v(r, 'u2024') > v(r, 'u2019')),
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best completes the statement? “Measured in percentage points, the 2019-to-2020 rise in unemployment for adults without a high school diploma was ____ the rise for bachelor’s degree holders.”',
    answer: 'more than twice', lures: [['about the same as', 'opposite'], ['about four times', 'close'], ['more than five times', 'close']],
    evidence: ['t:lths:u2019', 't:lths:u2020', 't:ba:u2019', 't:ba:u2020'], kind: 'inferred',
    explain: 'Without a diploma: 11.9 − 5.3 = 6.6 points. Bachelor’s: 4.8 − 2.1 = 2.7 points. 6.6 is more than twice 2.7 but not five times. (11.9 is more than five times 2.1, but those are rates, not rises.)',
    check: (v) => {
      const r = (v('lths', 'u2020') - v('lths', 'u2019')) / (v('ba', 'u2020') - v('ba', 'u2019'));
      return r > 2 && r < 3 && v('lths', 'u2020') / v('ba', 'u2019') > 5;
    },
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.infer),
    prompt: 'Which statement about 2024 is best supported by the table and backs up the economist’s note about recovery?',
    answer: 'Each group’s rate was within 1 percentage point of its 2019 rate.',
    lures: [
      ['Each group’s rate was within 1 percentage point of its 2020 rate.', 'close'],
      ['Every group’s rate was lower than in 2019.', 'plausible'],
      ['The rate for bachelor’s degree holders was double its 2019 rate.', 'close'],
    ],
    evidence: ['s2', 't:lths', 't:hs', 't:some', 't:ba'], kind: 'inferred',
    explain: 'The 2024 rates were 0.9, 0.6, 0.4 and 0.2 points above 2019: close to the pre-pandemic level, though not below it.',
    check: (v) => ['lths', 'hs', 'some', 'ba'].every((r) => Math.abs(v(r, 'u2024') - v(r, 'u2019')) < 1 && v(r, 'u2024') > v(r, 'u2019') && v(r, 'u2020') - v(r, 'u2024') > 1),
  },

  // ---------- life expectancy ----------
  {
    passage: 'life', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'In which year in the table was the gap between female and male life expectancy largest?',
    answer: '1980', lures: [['1950', 'close'], ['2018', 'close'], ['1920', 'opposite']],
    evidence: ['t:y1980:female', 't:y1980:male'], kind: 'inferred',
    explain: 'In 1980 the gap was 77.4 − 70.0 = 7.4 years, the largest shown. In 1920 it was only 1.0 year.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] - r.cells[2] > a.cells[1] - a.cells[2] ? r : a)).id === 'y1980' && t.rows.reduce((a, r) => (r.cells[1] - r.cells[2] < a.cells[1] - a.cells[2] ? r : a)).id === 'y1920',
  },
  {
    passage: 'life', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'According to the table, what was life expectancy at birth for everyone in 2000?',
    answer: '76.8 years', lures: [['79.7 years', 'close'], ['74.3 years', 'close'], ['78.7 years', 'close']],
    evidence: ['t:y2000:all'], kind: 'stated',
    explain: 'The 2000 row, Everyone column: 76.8 years. 79.7 and 74.3 are the female and male values.',
    check: (v) => v('y2000', 'all') === 76.8 && v('y2000', 'female') === 79.7 && v('y2000', 'male') === 74.3 && v('y2010', 'all') === 78.7,
  },
  {
    passage: 'life', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'Between which two years next to each other in the table did life expectancy for everyone rise the most?',
    answer: '1920 and 1950', lures: [['1950 and 1980', 'close'], ['1980 and 2000', 'close'], ['2010 and 2018', 'opposite']],
    evidence: ['t:y1920:all', 't:y1950:all'], kind: 'inferred',
    explain: 'It rose 14.1 years from 1920 to 1950 (54.1 to 68.2), far more than in any later step. From 2010 to 2018 it did not change.',
    check: (v, t) => {
      const rise = t.rows.slice(1).map((r, i) => r.cells[3] - t.rows[i].cells[3]);
      return rise.indexOf(Math.max(...rise)) === 0 && rise[4] === 0;
    },
  },
  {
    passage: 'life-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the researcher’s observation?',
    answer: 'Life expectancy for everyone was 78.7 years in both 2010 and 2018, after rising from 76.8 years in 2000.',
    lures: [
      ['Female life expectancy rose from 54.6 years in 1920 to 81.2 years in 2018.', 'word-match'],
      ['Life expectancy for everyone rose only 0.1 year, from 78.6 years in 2010 to 78.7 years in 2018, after rising from 76.8 years in 2000.', 'close'],
      ['Female life expectancy was higher than male life expectancy in every year shown.', 'word-match'],
    ],
    evidence: ['s1', 't:y2000:all', 't:y2010:all', 't:y2018:all'], kind: 'inferred',
    explain: 'The observation is that gains stopped in the 2010s. Only this choice shows a rise followed by no change from 2010 to 2018.',
    check: (v) => v('y2010', 'all') === v('y2018', 'all') && v('y2000', 'all') < v('y2010', 'all'),
  },
  {
    passage: 'life-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.infer),
    prompt: 'Which claim about the years 2010 to 2018 is supported by the table?',
    answer: 'Female life expectancy rose slightly while male life expectancy did not change.',
    lures: [
      ['Female and male life expectancy each rose by more than a year.', 'plausible'],
      ['Male life expectancy fell.', 'close'],
      ['The gap between female and male life expectancy narrowed.', 'opposite'],
    ],
    evidence: ['t:y2010:female', 't:y2018:female', 't:y2010:male', 't:y2018:male'], kind: 'inferred',
    explain: 'Female: 81.0 to 81.2. Male: 76.2 both years. So the gap widened slightly, from 4.8 to 5.0 years.',
    check: (v) => v('y2018', 'female') > v('y2010', 'female') && v('y2018', 'female') - v('y2010', 'female') < 1 && v('y2018', 'male') === v('y2010', 'male'),
  },

  // ---------- earthquakes ----------
  {
    passage: 'quakes', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'In which year did the catalog record the most earthquakes of magnitude 6 or greater?',
    answer: '2021', lures: [['2023', 'close'], ['2019', 'close'], ['2024', 'opposite']],
    evidence: ['t:y2021:m6'], kind: 'stated',
    explain: '2021 had 157, more than 2023 (147) or 2019 (145). 2024 had the fewest.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] > a.cells[1] ? r : a)).id === 'y2021' && t.rows.reduce((a, r) => (r.cells[1] < a.cells[1] ? r : a)).id === 'y2024',
  },
  {
    passage: 'quakes', target: CHARTS, skills: skills(CHARTS, S.labels, S.read),
    prompt: 'How many earthquakes in 2022 were at least magnitude 6 but less than magnitude 7?',
    answer: '116', lures: [['127', 'word-match'], ['11', 'close'], ['138', 'close']],
    evidence: ['t:y2022:m6', 't:y2022:m7'], kind: 'inferred',
    explain: 'The note says magnitude 7 earthquakes are counted in the magnitude 6 column too. So 127 − 11 = 116.',
    check: (v) => v('y2022', 'm6') - v('y2022', 'm7') === 116 && v('y2022', 'm6') + v('y2022', 'm7') === 138,
  },
  {
    passage: 'quakes', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'About what fraction of the magnitude 6 or greater earthquakes in 2024 were magnitude 7 or greater?',
    answer: 'About one tenth', lures: [['About one half', 'plausible'], ['About one fourth', 'close'], ['About one hundredth', 'close']],
    evidence: ['t:y2024:m6', 't:y2024:m7'], kind: 'inferred',
    explain: '10 out of 99 is about one tenth.',
    check: (v) => Math.abs(v('y2024', 'm7') / v('y2024', 'm6') - 0.1) < 0.02,
  },
  {
    passage: 'quakes-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice uses data from the table to most effectively challenge the blogger’s statement?',
    answer: 'There were 19 earthquakes of magnitude 7 or greater in 2021 and in 2023 but only 11 in 2022 and 10 in 2024, so the yearly count rises and falls rather than climbing.',
    lures: [
      ['There were 157 earthquakes of magnitude 6 or greater in 2021.', 'word-match'],
      ['Earthquakes of magnitude 7 or greater rose from 9 in 2020 to 19 in 2021.', 'opposite'],
      ['There were 19 earthquakes of magnitude 7 or greater in 2021 but only 6 in 2022 and 4 in 2024, so the yearly count rises and falls rather than climbing.', 'close'],
    ],
    evidence: ['s1', 't:y2021:m7', 't:y2022:m7', 't:y2023:m7', 't:y2024:m7'], kind: 'inferred',
    explain: 'To challenge “becoming more common,” show that the count does not keep going up. The 2020 to 2021 jump would support the blogger instead.',
    check: (v) => v('y2021', 'm7') === 19 && v('y2023', 'm7') === 19 && v('y2022', 'm7') === 11 && v('y2024', 'm7') === 10 && v('y2020', 'm7') === 9,
  },

  // ---------- billion-dollar disasters ----------
  {
    passage: 'disasters', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which year in the table had the highest total cost?',
    answer: '2005', lures: [['2022', 'close'], ['2024', 'close'], ['2023', 'word-match']],
    evidence: ['t:y2005:cost'], kind: 'stated',
    explain: '2005 cost $268.5 billion, the most shown. 2023 had the most disasters, not the highest cost.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[3] > a.cells[3] ? r : a)).id === 'y2005' && t.rows.reduce((a, r) => (r.cells[1] > a.cells[1] ? r : a)).id === 'y2023',
  },
  {
    passage: 'disasters', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'In 2023, about what share of the billion-dollar disasters were severe storms?',
    answer: 'About two thirds', lures: [['About one third', 'close'], ['About one fifth', 'close'], ['Nearly all of them', 'plausible']],
    evidence: ['t:y2023:all', 't:y2023:storms'], kind: 'inferred',
    explain: '19 of the 28 disasters were severe storms, about 68 percent, or two thirds.',
    check: (v) => Math.abs(v('y2023', 'storms') / v('y2023', 'all') - 2 / 3) < 0.05,
  },
  {
    passage: 'disasters-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the student’s argument?',
    answer: '2005 had only 6 such disasters but the highest total cost shown, $268.5 billion, while 2023 had 28 but cost $95.3 billion.',
    lures: [
      ['The number of such disasters rose from 7 in 1985 to 27 in 2024.', 'word-match'],
      ['Severe storms made up 17 of the 27 such disasters in 2024.', 'too-narrow'],
      ['2015 had only 11 such disasters but cost $268.5 billion, while 2023 had 28 but cost $95.3 billion.', 'close'],
    ],
    evidence: ['s1', 't:y2005', 't:y2023'], kind: 'inferred',
    explain: 'To show the count is a poor guide to damage, find a year with few disasters and high cost next to one with many and lower cost.',
    check: (v) => v('y2005', 'all') === 6 && v('y2005', 'cost') === 268.5 && v('y2023', 'all') === 28 && v('y2023', 'cost') === 95.3 && v('y2015', 'cost') < 100,
  },
  {
    passage: 'disasters-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.infer),
    prompt: 'Which statement is best supported by the table?',
    answer: 'Each year from 2020 to 2024 had more billion-dollar disasters than 1985, 1995 or 2005.',
    lures: [
      ['Total cost rose every year from 2020 to 2024.', 'close'],
      ['Severe storms were fewer than half of the disasters each year from 2020 to 2024.', 'opposite'],
      ['Each year from 2020 to 2024 had at least 20 billion-dollar disasters.', 'close'],
    ],
    evidence: ['t:y1985:all', 't:y1995:all', 't:y2005:all', 't:y2020:all', 't:y2021:all', 't:y2022:all', 't:y2023:all', 't:y2024:all'], kind: 'inferred',
    explain: 'Every year from 2020 on had at least 18; the three earlier years had 7 or fewer. Cost fell in 2023, and the table can’t show what caused costs to change.',
    check: (v) => {
      const late = [2020, 2021, 2022, 2023, 2024];
      return Math.min(...late.map((y) => v(`y${y}`, 'all'))) < 20 && Math.min(...late.map((y) => v(`y${y}`, 'all'))) > Math.max(...[1985, 1995, 2005].map((y) => v(`y${y}`, 'all'))) && v('y2023', 'cost') < v('y2022', 'cost') && late.every((y) => v(`y${y}`, 'storms') > v(`y${y}`, 'all') / 2);
    },
  },
];
