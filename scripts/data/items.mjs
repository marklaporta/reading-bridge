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
/** The same skill one band down: always exercised (graph weight 1, kept at 0.5 like tagItem). */
const BAND_BELOW = {
  'visuals.charts-maps@T5': [['visuals.charts-maps@T4', 0.5]],
  'visuals.charts-maps@T6': [['visuals.charts-maps@T5', 0.5]],
};
const skills = (target, ...extra) => [[target, 1], ...(BAND_BELOW[target] ?? []), ...extra.flat()];
const CHARTS4 = 'visuals.charts-maps@T4';
const CHARTS5 = 'visuals.charts-maps@T5';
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
  {
    id: 'big-quakes', table: 'usgs-big-earthquakes', band: 'T4',
    paragraphs: [['Scientists at the US Geological Survey keep track of earthquakes all over the world.', 'The chart shows how many big earthquakes, magnitude 7 or more, happened each year.']],
  },
  {
    id: 'disaster-count', table: 'noaa-disaster-count', band: 'T4',
    paragraphs: [['NOAA kept count of US weather disasters, like hurricanes, floods and wildfires, that caused at least $1 billion in damage.', 'The chart shows the count for each year.']],
  },
  {
    id: 'life-simple', table: 'cdc-life-expectancy-simple', band: 'T5',
    paragraphs: [['Life expectancy tells about how long a baby born in a certain year could expect to live.', 'The CDC has kept these numbers for the United States for well over a hundred years.']],
  },
  {
    id: 'us-temp-simple', table: 'noaa-us-temperature', band: 'T5',
    paragraphs: [['NOAA uses thousands of weather stations to find the average temperature of the lower 48 states each year.', 'The table groups the years into periods.']],
  },
  {
    id: 'co2-simple', table: 'noaa-co2', band: 'T5',
    paragraphs: [['NOAA measures the carbon dioxide in the air from an observatory on a mountain in Hawaii.', 'The table shows the average amount for some years, in parts per million (ppm).']],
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
    prompt: 'Which period in the table had an average temperature closest to that of the 1900s?',
    answer: 'The 1960s', lures: [['The 1920s', 'close'], ['The 1940s', 'close'], ['The 1980s', 'close']],
    evidence: ['t:d1900:temp', 't:d1960:temp'], kind: 'inferred',
    explain: 'The 1900s averaged 51.6°F and the 1960s 51.7°F, only 0.1°F apart. The 1920s (51.8°F) are 0.2°F away.',
    check: (v, t) => t.rows.slice(1).reduce((a, r) => (Math.abs(r.cells[1] - 51.6) < Math.abs(a.cells[1] - 51.6) ? r : a)).id === 'd1960' && v('d1900', 'temp') === 51.6,
  },
  {
    passage: 'us-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'According to the table, how much higher was the average for the 2000s than the average for the 1980s?',
    answer: '1.0°F', lures: [['0.3°F', 'close'], ['0.6°F', 'close'], ['1.3°F', 'close']],
    evidence: ['t:d1980:temp', 't:d2000:temp'], kind: 'inferred',
    explain: '53.3°F minus 52.3°F is 1.0°F. 1.3°F compares the 2010s with the 1980s.',
    check: (v) => +(v('d2000', 'temp') - v('d1980', 'temp')).toFixed(1) === 1 && +(v('d2010', 'temp') - v('d2000', 'temp')).toFixed(1) === 0.3 && +(v('d1980', 'temp') - v('d1960', 'temp')).toFixed(1) === 0.6 && +(v('d2010', 'temp') - v('d1980', 'temp')).toFixed(1) === 1.3,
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
    prompt: 'According to the table, by how much did the average rise from 1980 to 1990?',
    answer: '15.6 ppm', lures: [['13.1 ppm', 'close'], ['15.3 ppm', 'close'], ['20.4 ppm', 'close']],
    evidence: ['t:y1980:co2', 't:y1990:co2'], kind: 'inferred',
    explain: '354.4 minus 338.8 is 15.6 ppm. 15.3 ppm is the rise from 1990 to 2000.',
    check: (v) => +(v('y1990', 'co2') - v('y1980', 'co2')).toFixed(1) === 15.6 && +(v('y1980', 'co2') - v('y1970', 'co2')).toFixed(1) === 13.1 && +(v('y2000', 'co2') - v('y1990', 'co2')).toFixed(1) === 15.3 && +(v('y2010', 'co2') - v('y2000', 'co2')).toFixed(1) === 20.4,
  },
  {
    passage: 'co2', target: QUANT6, skills: skills(QUANT6, S.table, S.read),
    prompt: 'Between which two years shown in the table did the average rise by 13.1 ppm?',
    answer: '1970 and 1980', lures: [['1960 and 1970', 'close'], ['1980 and 1990', 'close'], ['2020 and 2024', 'close']],
    evidence: ['t:y1970:co2', 't:y1980:co2'], kind: 'inferred',
    explain: '338.8 minus 325.7 is 13.1 ppm. The other pairs rose 8.8, 15.6 and 10.4 ppm.',
    check: (v) => +(v('y1980', 'co2') - v('y1970', 'co2')).toFixed(1) === 13.1 && +(v('y1970', 'co2') - v('y1960', 'co2')).toFixed(1) === 8.8 && +(v('y2024', 'co2') - v('y2020', 'co2')).toFixed(1) === 10.4,
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the writer’s argument?',
    answer: 'The average rose 8.8 ppm from 1960 to 1970 but 24.1 ppm from 2010 to 2020.',
    lures: [
      ['The average rose 13.1 ppm from 1960 to 1970 but 24.1 ppm from 2010 to 2020.', 'close'],
      ['The average rose 13.1 ppm from 1960 to 1970 but 20.4 ppm from 2010 to 2020.', 'close'],
      ['The average rose 8.8 ppm from 1960 to 1970 but 20.4 ppm from 2010 to 2020.', 'close'],
    ],
    evidence: ['s1', 't:y1960:co2', 't:y1970:co2', 't:y2010:co2', 't:y2020:co2'], kind: 'inferred',
    explain: 'Every choice would support the argument if it were true, so check each number. 1960 to 1970 rose 8.8 ppm (325.7 − 316.9) and 2010 to 2020 rose 24.1 ppm (414.2 − 390.1). 13.1 is the rise from 1970 to 1980 and 20.4 from 2000 to 2010.',
    check: (v) => +(v('y1970', 'co2') - v('y1960', 'co2')).toFixed(1) === 8.8 && +(v('y2020', 'co2') - v('y2010', 'co2')).toFixed(1) === 24.1 && +(v('y1980', 'co2') - v('y1970', 'co2')).toFixed(1) !== 8.8,
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which statement about the years 2020 to 2024 is best supported by the table?',
    answer: 'Carbon dioxide rose about 2.6 ppm a year, faster than its yearly pace from 2000 to 2010.',
    lures: [
      ['Carbon dioxide rose about 2.6 ppm a year, slower than its yearly pace from 2000 to 2010.', 'opposite'],
      ['Carbon dioxide rose about 2.0 ppm a year, slower than its yearly pace from 2000 to 2010.', 'close'],
      ['Carbon dioxide rose about 2.0 ppm a year, faster than its yearly pace from 2000 to 2010.', 'close'],
    ],
    evidence: ['t:y2000:co2', 't:y2010:co2', 't:y2020:co2', 't:y2024:co2'], kind: 'inferred',
    explain: 'The rise of 10.4 ppm took four years, about 2.6 ppm a year. From 2000 to 2010 it rose 20.4 ppm in ten years, about 2.0 ppm a year, so the later pace is faster.',
    check: (v) => +((v('y2024', 'co2') - v('y2020', 'co2')) / 4).toFixed(1) === 2.6 && +((v('y2010', 'co2') - v('y2000', 'co2')) / 10).toFixed(1) === 2,
  },
  {
    passage: 'co2-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'The writer adds that the yearly average rose more from 1980 to 2000 than from 1960 to 1980. Which choice correctly uses the table to support this?',
    answer: 'It rose 30.9 ppm from 1980 to 2000 and 21.9 ppm from 1960 to 1980.',
    lures: [
      ['It rose 30.9 ppm from 1980 to 2000 and 25.8 ppm from 1960 to 1980.', 'close'],
      ['It rose 35.0 ppm from 1980 to 2000 and 21.9 ppm from 1960 to 1980.', 'close'],
      ['It rose 35.0 ppm from 1980 to 2000 and 25.8 ppm from 1960 to 1980.', 'close'],
    ],
    evidence: ['t:y1960:co2', 't:y1980:co2', 't:y2000:co2'], kind: 'inferred',
    explain: '369.7 − 338.8 = 30.9 ppm, and 338.8 − 316.9 = 21.9 ppm. 35.0 and 25.8 don’t match the table.',
    check: (v) => +(v('y2000', 'co2') - v('y1980', 'co2')).toFixed(1) === 30.9 && +(v('y1980', 'co2') - v('y1960', 'co2')).toFixed(1) === 21.9,
  },

  // ---------- global temperature ----------
  {
    passage: 'global-temp', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which of these years was cooler than the year listed just before it in the table?',
    answer: '2000', lures: [['1990', 'close'], ['2010', 'close'], ['2020', 'close']],
    evidence: ['t:y1990:anomaly', 't:y2000:anomaly'], kind: 'inferred',
    explain: '2000 (0.39) was cooler than 1990 (0.45). 1990, 2010 and 2020 were each warmer than the year before them in the table.',
    check: (v) => v('y2000', 'anomaly') < v('y1990', 'anomaly') && v('y1990', 'anomaly') > v('y1970', 'anomaly') && v('y2010', 'anomaly') > v('y2000', 'anomaly') && v('y2020', 'anomaly') > v('y2010', 'anomaly'),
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
    prompt: 'According to the table, how much warmer was the world in 1990 than in 1970?',
    answer: '0.42°C', lures: [['0.33°C', 'close'], ['0.36°C', 'close'], ['0.45°C', 'word-match']],
    evidence: ['t:y1970:anomaly', 't:y1990:anomaly'], kind: 'inferred',
    explain: 'Both values are differences from the same baseline, so subtract them: 0.45 − 0.03 = 0.42°C. 0.45°C compares 1990 with the baseline, not with 1970.',
    check: (v) => +(v('y1990', 'anomaly') - v('y1970', 'anomaly')).toFixed(2) === 0.42 && +(v('y1990', 'anomaly') - v('y1940', 'anomaly')).toFixed(2) === 0.33 && +(v('y2000', 'anomaly') - v('y1970', 'anomaly')).toFixed(2) === 0.36,
  },
  {
    passage: 'global-temp-history', target: QUANT7, skills: skills(QUANT7, S.quant6, S.read),
    prompt: 'How does the rise in the “early period of warming,” from 1910 to 1940, compare with the rise from 1990 to 2020?',
    answer: 'The two rises were about the same size.',
    lures: [['The early rise was about half as large.', 'close'], ['The early rise was about twice as large.', 'close'], ['The early rise was about a quarter as large.', 'close']],
    evidence: ['s2', 't:y1910:anomaly', 't:y1940:anomaly', 't:y1990:anomaly', 't:y2020:anomaly'], kind: 'inferred',
    explain: '1910 to 1940: 0.12 − (−0.44) = 0.56°C. 1990 to 2020: 1.01 − 0.45 = 0.56°C. The same amount.',
    check: (v) => Math.abs((v('y1940', 'anomaly') - v('y1910', 'anomaly')) - (v('y2020', 'anomaly') - v('y1990', 'anomaly'))) < 0.03,
  },
  {
    passage: 'global-temp-history', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to illustrate the “steep rise” the text describes?',
    answer: 'The anomaly grew from 0.03°C in 1970 to 1.28°C in 2024.',
    lures: [
      ['The anomaly grew from 0.12°C in 1970 to 1.28°C in 2024.', 'close'],
      ['The anomaly grew from 0.03°C in 1970 to 1.01°C in 2024.', 'close'],
      ['The anomaly grew from 0.12°C in 1970 to 1.01°C in 2024.', 'close'],
    ],
    evidence: ['s2', 't:y1970:anomaly', 't:y2024:anomaly'], kind: 'inferred',
    explain: 'Each choice describes the same steep rise, so check the cells: 1970 is 0.03 and 2024 is 1.28. 0.12 is 1940 and 1.01 is 2020.',
    check: (v) => v('y1970', 'anomaly') === 0.03 && v('y2024', 'anomaly') === 1.28 && v('y1940', 'anomaly') === 0.12 && v('y2020', 'anomaly') === 1.01,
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
    prompt: 'Which region had the smallest natural change in 2024?',
    answer: 'The Midwest', lures: [['The Northeast', 'close'], ['The West', 'close'], ['The South', 'opposite']],
    evidence: ['t:mw:natural', 't:ne:natural'], kind: 'stated',
    explain: 'The Midwest’s natural change was 52,741, a little below the Northeast’s 59,344.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[3] < a.cells[3] ? r : a)).id === 'mw',
  },
  {
    passage: 'regions', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which region gained between 500,000 and 600,000 people from international migration in 2024?',
    answer: 'The Northeast', lures: [['The West', 'close'], ['The Midwest', 'close'], ['The South', 'close']],
    evidence: ['t:ne:intl'], kind: 'stated',
    explain: 'The Northeast gained 567,420. The West gained 667,794, the Midwest 406,737 and the South 1,144,168.',
    check: (v, t) => t.rows.filter((r) => r.cells[4] > 5e5 && r.cells[4] < 6e5).map((r) => r.id).join() === 'ne',
  },
  {
    passage: 'regions', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'About how many people did the West gain in 2024 from all three sources together?',
    answer: 'About 690,000', lures: [['About 860,000', 'close'], ['About 1.0 million', 'close'], ['About 1.4 million', 'word-match']],
    evidence: ['t:we:natural', 't:we:intl', 't:we:domestic'], kind: 'inferred',
    explain: '187,986 + 667,794 − 169,681 = 686,099. Domestic migration is negative, so it subtracts. 1.4 million is the growth from 2020 to 2024.',
    check: (v) => Math.round((v('we', 'natural') + v('we', 'intl') + v('we', 'domestic')) / 1e4) === 69 && Math.round((v('we', 'natural') + v('we', 'intl')) / 1e4) === 86 && Math.round((v('we', 'pop2024') - v('we', 'pop2020')) * 10) === 14,
  },
  {
    passage: 'regions-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice uses data from the table to most effectively weaken the report’s statement?',
    answer: 'The South gained 218,567 people from natural change and 411,004 from domestic migration, so it would have grown even without international migration.',
    lures: [
      ['The Northeast gained 59,344 people from natural change and 192,109 from domestic migration, so it would have grown even without international migration.', 'close'],
      ['The West gained 187,986 people from natural change and 169,681 from domestic migration, so it would have grown even without international migration.', 'close'],
      ['The South gained 218,567 people from natural change and 1,144,168 from domestic migration, so it would have grown even without international migration.', 'close'],
    ],
    evidence: ['s2', 't:so:natural', 't:so:domestic'], kind: 'inferred',
    explain: 'All four choices would weaken the report if true, so check the table. The Northeast and West lost people to domestic migration (the numbers are negative), and 1,144,168 is the South’s international migration, not its domestic migration.',
    check: (v) => v('so', 'natural') === 218567 && v('so', 'domestic') === 411004 && v('ne', 'domestic') < 0 && v('we', 'domestic') < 0 && v('so', 'intl') === 1144168,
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
    prompt: 'Which choice correctly describes the West in 2024?',
    answer: 'Natural change added more people than domestic migration took away.',
    lures: [
      ['Domestic migration took away more people than natural change added.', 'opposite'],
      ['It gained people from domestic migration.', 'opposite'],
      ['Natural change added more people than international migration did.', 'close'],
    ],
    evidence: ['t:we:natural', 't:we:domestic', 't:we:intl'], kind: 'inferred',
    explain: 'Natural change added 187,986 and domestic migration took away 169,681, so natural change was larger, by 18,305. International migration (667,794) added far more than natural change.',
    check: (v) => v('we', 'natural') + v('we', 'domestic') > 0 && v('we', 'domestic') < 0 && v('we', 'intl') > v('we', 'natural'),
  },

  // ---------- six states ----------
  {
    passage: 'states', target: CHARTS, skills: skills(CHARTS, S.read),
    prompt: 'Which states in the table gained more people from domestic migration in 2024 than Florida did?',
    answer: 'Texas and North Carolina', lures: [['Texas only', 'close'], ['North Carolina only', 'close'], ['None of them', 'opposite']],
    evidence: ['t:fl:domestic', 't:tx:domestic', 't:nc:domestic'], kind: 'inferred',
    explain: 'Florida gained 64,017. Texas gained 85,267 and North Carolina 82,288, both more.',
    check: (v, t) => t.rows.filter((r) => r.cells[3] > v('fl', 'domestic')).map((r) => r.id).join() === 'tx,nc',
  },
  {
    passage: 'states', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'Which state’s population changed the least between April 2020 and July 2024?',
    answer: 'Illinois', lures: [['California', 'close'], ['New York', 'close'], ['North Carolina', 'close']],
    evidence: ['t:il:pop2020', 't:il:pop2024', 't:ca:pop2020', 't:ca:pop2024'], kind: 'inferred',
    explain: 'Illinois went from 12.82 to 12.71 million, a change of 0.11 million. California changed by 0.13 million, New York by 0.33 million and North Carolina by 0.61 million.',
    check: (v, t) => t.rows.reduce((a, r) => (Math.abs(r.cells[2] - r.cells[1]) < Math.abs(a.cells[2] - a.cells[1]) ? r : a)).id === 'il',
  },
  {
    passage: 'states', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'About how many more people did Texas gain from domestic migration in 2024 than North Carolina did?',
    answer: 'About 3,000', lures: [['About 18,000', 'close'], ['About 21,000', 'close'], ['About 30,000', 'close']],
    evidence: ['t:tx:domestic', 't:nc:domestic'], kind: 'inferred',
    explain: '85,267 − 82,288 = 2,979, about 3,000. 21,000 compares Texas with Florida.',
    check: (v) => Math.round((v('tx', 'domestic') - v('nc', 'domestic')) / 1000) === 3 && Math.round((v('tx', 'domestic') - v('fl', 'domestic')) / 1000) === 21 && Math.round((v('nc', 'domestic') - v('fl', 'domestic')) / 1000) === 18,
  },
  {
    passage: 'states-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice best describes whether the table supports the student’s claim?',
    answer: 'It is consistent with the claim: the three states with positive domestic migration grew, and the three with negative domestic migration lost residents.',
    lures: [
      ['It contradicts the claim: Florida had negative domestic migration in 2024 but still grew.', 'close'],
      ['It contradicts the claim: Illinois had positive domestic migration in 2024 but lost residents.', 'close'],
      ['It is consistent with the claim: Texas, Florida and Illinois had positive domestic migration and grew, and California, New York and North Carolina had negative domestic migration and lost residents.', 'close'],
    ],
    evidence: ['s2', 't:tx', 't:fl', 't:nc', 't:ca', 't:ny', 't:il'], kind: 'inferred',
    explain: 'Check each state: Texas, Florida and North Carolina had positive domestic migration and grew; California, New York and Illinois had negative domestic migration and shrank. Each wrong choice gets at least one state’s domestic migration wrong.',
    check: (v, t) => t.rows.every((r) => r.cells[3] > 0 === r.cells[2] > r.cells[1]) && v('fl', 'domestic') > 0 && v('il', 'domestic') < 0 && v('nc', 'domestic') > 0,
  },
  {
    passage: 'states-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best completes the student’s summary? “Of the six states, the three that gained residents from other states in 2024 ____.”',
    answer: 'grew by about 4.6 million people together between 2020 and 2024',
    lures: [
      ['grew by about 3.0 million people together between 2020 and 2024', 'close'],
      ['grew by about 3.9 million people together between 2020 and 2024', 'close'],
      ['grew by about 5.4 million people together between 2020 and 2024', 'close'],
    ],
    evidence: ['t:tx', 't:fl', 't:nc'], kind: 'inferred',
    explain: 'Texas grew 2.14 million, Florida 1.83 million and North Carolina 0.61 million: about 4.58 million together.',
    check: (v) => ['tx', 'fl', 'nc'].every((r) => v(r, 'domestic') > 0) && Math.round(['tx', 'fl', 'nc'].reduce((a, r) => a + v(r, 'pop2024') - v(r, 'pop2020'), 0) * 10) === 46,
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
    prompt: 'For which groups did the unemployment rate rise by more than 5 percentage points from 2019 to 2020?',
    answer: 'Less than a high school diploma, and high school diploma with no college',
    lures: [
      ['Less than a high school diploma only', 'close'],
      ['Every group except bachelor’s degree or higher', 'close'],
      ['All four groups', 'close'],
    ],
    evidence: ['t:lths', 't:hs', 't:some'], kind: 'inferred',
    explain: 'The rises were 6.6, 5.7, 4.9 and 2.7 points. Only the first two are more than 5.',
    check: (v, t) => t.rows.filter((r) => r.cells[2] - r.cells[1] > 5).map((r) => r.id).join() === 'lths,hs',
  },
  {
    passage: 'jobs', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'In 2020, how many percentage points higher was the rate for adults with some college than for bachelor’s degree holders?',
    answer: '3.1', lures: [['1.4', 'close'], ['2.7', 'close'], ['4.5', 'close']],
    evidence: ['t:some:u2020', 't:ba:u2020'], kind: 'inferred',
    explain: '7.9 − 4.8 = 3.1 points. 1.4 is the gap between high school and some college.',
    check: (v) => +(v('some', 'u2020') - v('ba', 'u2020')).toFixed(1) === 3.1 && +(v('hs', 'u2020') - v('some', 'u2020')).toFixed(1) === 1.4 && +(v('ba', 'u2020') - v('ba', 'u2019')).toFixed(1) === 2.7,
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the economist’s argument about 2020?',
    answer: 'In 2020 the rate for bachelor’s degree holders more than doubled, from 2.1% to 4.8%, but stayed far below the 11.9% rate for adults without a high school diploma.',
    lures: [
      ['In 2020 the rate for bachelor’s degree holders more than doubled, from 2.1% to 4.8%, but stayed far below the 9.3% rate for adults without a high school diploma.', 'close'],
      ['In 2020 the rate for bachelor’s degree holders more than doubled, from 2.3% to 4.8%, but stayed far below the 11.9% rate for adults without a high school diploma.', 'close'],
      ['In 2020 the rate for bachelor’s degree holders more than doubled, from 2.3% to 4.8%, but stayed far below the 9.3% rate for adults without a high school diploma.', 'close'],
    ],
    evidence: ['s1', 't:ba:u2019', 't:ba:u2020', 't:lths:u2020'], kind: 'inferred',
    explain: 'The choices make the same argument, so check the numbers: bachelor’s holders went from 2.1% (2019) to 4.8% (2020), and adults without a diploma were at 11.9%. 9.3% is the high school group, and 2.3% is the 2024 rate.',
    check: (v) => v('ba', 'u2019') === 2.1 && v('ba', 'u2020') === 4.8 && v('lths', 'u2020') === 11.9 && v('hs', 'u2020') === 9.3 && v('ba', 'u2024') === 2.3,
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best completes the statement? “From 2019 to 2020, the unemployment rate for adults with a high school diploma and no college rose ____ the rate for adults with some college or an associate degree.”',
    answer: 'slightly more than', lures: [['slightly less than', 'opposite'], ['about twice as much as', 'close'], ['exactly as much as', 'close']],
    evidence: ['t:hs:u2019', 't:hs:u2020', 't:some:u2019', 't:some:u2020'], kind: 'inferred',
    explain: 'High school: 9.3 − 3.6 = 5.7 points. Some college: 7.9 − 3.0 = 4.9 points. 5.7 is slightly more than 4.9.',
    check: (v) => {
      const hs = v('hs', 'u2020') - v('hs', 'u2019');
      const some = v('some', 'u2020') - v('some', 'u2019');
      return hs > some && hs < 1.3 * some;
    },
  },
  {
    passage: 'jobs-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.infer),
    prompt: 'Which statement about 2024 is best supported by the table and backs up the economist’s note about recovery?',
    answer: 'Each group’s 2024 rate was within 1 percentage point of its 2019 rate.',
    lures: [
      ['Each group’s 2024 rate was within 1 percentage point of its 2020 rate.', 'close'],
      ['Each group’s 2024 rate was lower than its 2019 rate.', 'close'],
      ['Each group’s 2024 rate was within 0.5 percentage point of its 2019 rate.', 'close'],
    ],
    evidence: ['s2', 't:lths', 't:hs', 't:some', 't:ba'], kind: 'inferred',
    explain: 'The 2024 rates were 0.9, 0.6, 0.4 and 0.2 points above 2019. They were all above 2019, and two were more than half a point above it.',
    check: (v) => {
      const g = ['lths', 'hs', 'some', 'ba'];
      return g.every((r) => v(r, 'u2024') - v(r, 'u2019') > 0 && v(r, 'u2024') - v(r, 'u2019') < 1 && v(r, 'u2020') - v(r, 'u2024') > 1) && g.some((r) => v(r, 'u2024') - v(r, 'u2019') > 0.5);
    },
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
    prompt: 'In which year in the table was male life expectancy 74.3 years?',
    answer: '2000', lures: [['1980', 'close'], ['2010', 'close'], ['2018', 'close']],
    evidence: ['t:y2000:male'], kind: 'stated',
    explain: 'The Male column shows 74.3 in the 2000 row. It was 70.0 in 1980 and 76.2 in 2010 and 2018.',
    check: (v) => v('y2000', 'male') === 74.3 && v('y1980', 'male') !== 74.3 && v('y2010', 'male') !== 74.3,
  },
  {
    passage: 'life', target: QUANT6, skills: skills(QUANT6, S.table),
    prompt: 'Between which two years next to each other in the table did male life expectancy rise by 4.3 years?',
    answer: '1980 and 2000', lures: [['1950 and 1980', 'close'], ['2000 and 2010', 'close'], ['1920 and 1950', 'close']],
    evidence: ['t:y1980:male', 't:y2000:male'], kind: 'inferred',
    explain: '74.3 − 70.0 = 4.3 years. From 1950 to 1980 it rose 4.4 years, close but not the same.',
    check: (v) => +(v('y2000', 'male') - v('y1980', 'male')).toFixed(1) === 4.3 && +(v('y1980', 'male') - v('y1950', 'male')).toFixed(1) === 4.4,
  },
  {
    passage: 'life-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the researcher’s observation?',
    answer: 'Life expectancy for everyone was 78.7 years in both 2010 and 2018, after rising from 76.8 years in 2000.',
    lures: [
      ['Life expectancy for everyone was 76.2 years in both 2010 and 2018, after rising from 74.3 years in 2000.', 'close'],
      ['Life expectancy for everyone was 78.7 years in both 2010 and 2018, after rising from 74.3 years in 2000.', 'close'],
      ['Life expectancy for everyone was 78.7 years in both 2010 and 2018, after rising from 73.7 years in 2000.', 'close'],
    ],
    evidence: ['s1', 't:y2000:all', 't:y2010:all', 't:y2018:all'], kind: 'inferred',
    explain: 'All four choices describe a stall, so check the Everyone column: 76.8 in 2000, 78.7 in 2010 and 78.7 in 2018. 76.2 and 74.3 are male values, and 73.7 is 1980.',
    check: (v) => v('y2010', 'all') === 78.7 && v('y2018', 'all') === 78.7 && v('y2000', 'all') === 76.8 && v('y2000', 'male') === 74.3,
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
    answer: '116', lures: [['108', 'close'], ['112', 'close'], ['121', 'close']],
    evidence: ['t:y2022:m6', 't:y2022:m7'], kind: 'inferred',
    explain: 'The note says magnitude 7 earthquakes are counted in the magnitude 6 column too. So 127 − 11 = 116.',
    check: (v) => v('y2022', 'm6') - v('y2022', 'm7') === 116,
  },
  {
    passage: 'quakes', target: QUANT6, skills: skills(QUANT6, S.table, S.labels),
    prompt: 'In which year were magnitude 7 or greater earthquakes the largest share of the magnitude 6 or greater earthquakes?',
    answer: '2023', lures: [['2021', 'close'], ['2024', 'close'], ['2019', 'close']],
    evidence: ['t:y2023', 't:y2021'], kind: 'inferred',
    explain: '2023: 19 of 147, about 13 percent. 2021 also had 19, but out of 157, about 12 percent.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[2] / r.cells[1] > a.cells[2] / a.cells[1] ? r : a)).id === 'y2023',
  },
  {
    passage: 'quakes-claim', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice uses data from the table to most effectively challenge the blogger’s statement?',
    answer: 'There were 19 earthquakes of magnitude 7 or greater in 2021 and in 2023 but only 11 in 2022 and 10 in 2024, so the yearly count rises and falls rather than climbing.',
    lures: [
      ['There were 19 earthquakes of magnitude 7 or greater in 2021 and in 2023 but only 9 in 2022 and 10 in 2024, so the yearly count rises and falls rather than climbing.', 'close'],
      ['There were 19 earthquakes of magnitude 7 or greater in 2021 and in 2023 but only 11 in 2022 and 7 in 2024, so the yearly count rises and falls rather than climbing.', 'close'],
      ['There were 19 earthquakes of magnitude 7 or greater in 2021 and in 2023 but only 9 in 2022 and 7 in 2024, so the yearly count rises and falls rather than climbing.', 'close'],
    ],
    evidence: ['s1', 't:y2021:m7', 't:y2022:m7', 't:y2023:m7', 't:y2024:m7'], kind: 'inferred',
    explain: 'All four make the same argument, so check the magnitude 7 column: 19 in 2021, 11 in 2022, 19 in 2023, 10 in 2024.',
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
    prompt: 'In 2021, about what share of the billion-dollar disasters were severe storms?',
    answer: 'A little more than half', lures: [['About two thirds', 'close'], ['About one third', 'close'], ['About three quarters', 'close']],
    evidence: ['t:y2021:all', 't:y2021:storms'], kind: 'inferred',
    explain: '11 of the 20 disasters were severe storms: 55 percent, a little more than half.',
    check: (v) => v('y2021', 'storms') / v('y2021', 'all') > 0.5 && v('y2021', 'storms') / v('y2021', 'all') < 0.6,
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

  // ---------- simpler charts, grades 4 to 8 ----------
  {
    passage: 'big-quakes', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'How many big earthquakes happened in 2017?',
    answer: '7', lures: [['17', 'close'], ['16', 'close'], ['19', 'close']],
    evidence: ['t:y2017:count'], kind: 'stated',
    explain: 'Find 2017 in the chart: 7 big earthquakes. 17 is the number for 2018.',
    check: (v) => v('y2017', 'count') === 7 && v('y2018', 'count') === 17 && v('y2016', 'count') === 16,
  },
  {
    passage: 'big-quakes', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'Which year had the fewest big earthquakes?',
    answer: '2017', lures: [['2020', 'close'], ['2019', 'close'], ['2016', 'close']],
    evidence: ['t:y2017:count'], kind: 'stated',
    explain: '2017 had only 7. The next fewest was 2020, with 9.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] < a.cells[1] ? r : a)).id === 'y2017',
  },
  {
    passage: 'big-quakes', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'In how many of the years shown were there exactly 19 big earthquakes?',
    answer: '3', lures: [['1', 'close'], ['2', 'close'], ['4', 'close']],
    evidence: ['t:y2015:count', 't:y2021:count', 't:y2023:count'], kind: 'inferred',
    explain: '2015, 2021 and 2023 each had 19. That is 3 years.',
    check: (v, t) => t.rows.filter((r) => r.cells[1] === 19).length === 3,
  },
  {
    passage: 'big-quakes', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'Which year had more big earthquakes, 2016 or 2018?',
    answer: '2018', lures: [['2016', 'close'], ['They had the same number.', 'close'], ['The chart doesn’t say.', 'not-in-text']],
    evidence: ['t:y2016:count', 't:y2018:count'], kind: 'stated',
    explain: '2018 had 17 and 2016 had 16, so 2018 had one more.',
    check: (v) => v('y2018', 'count') > v('y2016', 'count'),
  },
  {
    passage: 'big-quakes', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'How many more big earthquakes were there in 2021 than in 2020?',
    answer: '10', lures: [['9', 'close'], ['19', 'word-match'], ['28', 'close']],
    evidence: ['t:y2020:count', 't:y2021:count'], kind: 'inferred',
    explain: '2021 had 19 and 2020 had 9. 19 − 9 = 10 more.',
    check: (v) => v('y2021', 'count') - v('y2020', 'count') === 10 && v('y2021', 'count') + v('y2020', 'count') === 28,
  },
  {
    passage: 'disaster-count', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'Which year had the most billion-dollar disasters?',
    answer: '2023', lures: [['2024', 'close'], ['2020', 'close'], ['2017', 'close']],
    evidence: ['t:y2023:count'], kind: 'stated',
    explain: '2023 had 28, one more than 2024’s 27.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] > a.cells[1] ? r : a)).id === 'y2023' && v('y2024', 'count') === 27,
  },
  {
    passage: 'disaster-count', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'How many billion-dollar disasters were there in 2019?',
    answer: '14', lures: [['16', 'close'], ['22', 'close'], ['11', 'close']],
    evidence: ['t:y2019:count'], kind: 'stated',
    explain: 'Find 2019 in the chart: 14. 16 is 2018 and 22 is 2020.',
    check: (v) => v('y2019', 'count') === 14 && v('y2018', 'count') === 16 && v('y2020', 'count') === 22 && v('y2015', 'count') === 11,
  },
  {
    passage: 'disaster-count', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'How many billion-dollar disasters were there in 2015 and 2016 put together?',
    answer: '26', lures: [['15', 'word-match'], ['4', 'close'], ['25', 'close']],
    evidence: ['t:y2015:count', 't:y2016:count'], kind: 'inferred',
    explain: '2015 had 11 and 2016 had 15. 11 + 15 = 26.',
    check: (v) => v('y2015', 'count') + v('y2016', 'count') === 26 && v('y2016', 'count') - v('y2015', 'count') === 4,
  },
  {
    passage: 'disaster-count', target: CHARTS4, skills: skills(CHARTS4, S.read),
    prompt: 'Reading from 2015, which is the first year in the chart with fewer disasters than the year before it?',
    answer: '2018', lures: [['2019', 'close'], ['2016', 'opposite'], ['2021', 'close']],
    evidence: ['t:y2017:count', 't:y2018:count'], kind: 'inferred',
    explain: 'The count went up in 2016 (15) and 2017 (19), then down to 16 in 2018. 2019 and 2021 also went down, but later.',
    check: (v, t) => t.rows.slice(1).find((r, i) => r.cells[1] < t.rows[i].cells[1]).id === 'y2018',
  },
  {
    passage: 'life-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'What was life expectancy for a baby born in 1940?',
    answer: '62.9 years', lures: [['69.7 years', 'close'], ['54.1 years', 'close'], ['47.3 years', 'close']],
    evidence: ['t:y1940:years'], kind: 'stated',
    explain: 'Find 1940 in the table: 62.9 years.',
    check: (v) => v('y1940', 'years') === 62.9 && v('y1960', 'years') === 69.7 && v('y1920', 'years') === 54.1,
  },
  {
    passage: 'life-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'Between which two years next to each other in the table did life expectancy rise the most?',
    answer: '1920 and 1940', lures: [['1900 and 1920', 'close'], ['1940 and 1960', 'close'], ['1960 and 1980', 'close']],
    evidence: ['t:y1920:years', 't:y1940:years'], kind: 'inferred',
    explain: 'From 1920 to 1940 it rose 8.8 years (54.1 to 62.9). The steps before and after rose 6.8 years each.',
    check: (v, t) => {
      const rise = t.rows.slice(1).map((r, i) => r.cells[1] - t.rows[i].cells[1]);
      return rise.indexOf(Math.max(...rise)) === 1;
    },
  },
  {
    passage: 'life-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'In which year shown was life expectancy above 70 years for the first time?',
    answer: '1980', lures: [['1960', 'close'], ['2000', 'close'], ['1940', 'close']],
    evidence: ['t:y1960:years', 't:y1980:years'], kind: 'inferred',
    explain: '1960 was 69.7, just under 70. The next year shown, 1980, was 73.7.',
    check: (v, t) => t.rows.find((r) => r.cells[1] > 70).id === 'y1980',
  },
  {
    passage: 'life-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'About how many more years could a baby born in 2018 expect to live than a baby born in 1900?',
    answer: 'About 31 years', lures: [['About 79 years', 'word-match'], ['About 47 years', 'word-match'], ['About 21 years', 'close']],
    evidence: ['t:y1900:years', 't:y2018:years'], kind: 'inferred',
    explain: '78.7 − 47.3 = 31.4, about 31 more years.',
    check: (v) => Math.round(v('y2018', 'years') - v('y1900', 'years')) === 31,
  },
  {
    passage: 'us-temp-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'Which of these periods was cooler than the 1940s?',
    answer: 'The 1960s', lures: [['The 1980s', 'close'], ['The 2000s', 'close'], ['The 2010s', 'close']],
    evidence: ['t:d1940:temp', 't:d1960:temp'], kind: 'inferred',
    explain: 'The 1940s averaged 52.0°F. The 1960s averaged 51.7°F, which is cooler. The 1980s, 2000s and 2010s were all warmer.',
    check: (v) => v('d1960', 'temp') < v('d1940', 'temp') && ['d1980', 'd2000', 'd2010'].every((r) => v(r, 'temp') > v('d1940', 'temp')),
  },
  {
    passage: 'us-temp-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'How much warmer was the 2010s than the 1900s?',
    answer: '2.0°F', lures: [['1.0°F', 'close'], ['0.3°F', 'close'], ['53.6°F', 'word-match']],
    evidence: ['t:d1900:temp', 't:d2010:temp'], kind: 'inferred',
    explain: '53.6°F − 51.6°F = 2.0°F. 53.6°F is the temperature itself, not the difference.',
    check: (v) => +(v('d2010', 'temp') - v('d1900', 'temp')).toFixed(1) === 2,
  },
  {
    passage: 'co2-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'In which year shown was carbon dioxide closest to 340 ppm?',
    answer: '1980', lures: [['1990', 'close'], ['1970', 'close'], ['2000', 'close']],
    evidence: ['t:y1980:co2'], kind: 'stated',
    explain: '1980 was 338.8 ppm, only 1.2 away from 340. 1990 was 354.4.',
    check: (v, t) => t.rows.reduce((a, r) => (Math.abs(r.cells[1] - 340) < Math.abs(a.cells[1] - 340) ? r : a)).id === 'y1980',
  },
  {
    passage: 'co2-simple', target: CHARTS5, skills: skills(CHARTS5, S.read),
    prompt: 'About how much did carbon dioxide go up from 1960 to 2024?',
    answer: 'About 108 ppm', lures: [['About 98 ppm', 'close'], ['About 317 ppm', 'word-match'], ['About 425 ppm', 'word-match']],
    evidence: ['t:y1960:co2', 't:y2024:co2'], kind: 'inferred',
    explain: '424.6 − 316.9 = 107.7, about 108 ppm. 317 and 425 are the amounts in those years, not the change.',
    check: (v) => Math.round(v('y2024', 'co2') - v('y1960', 'co2')) === 108,
  },
];
