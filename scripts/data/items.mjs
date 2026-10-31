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
    id: 'co2', table: 'noaa-co2', band: 'T6',
    paragraphs: [['Since 1958, NOAA has measured carbon dioxide in the air at an observatory high on the Mauna Loa volcano in Hawaii, far from cities and factories.', 'The table shows the yearly average for selected years.']],
  },
  {
    id: 'global-temp', table: 'nasa-global-temperature', band: 'T6',
    paragraphs: [['NASA reports global temperature as a difference, or anomaly, from a baseline: the average for 1951 to 1980.', 'A value of 0 would mean a year matched that baseline exactly.']],
  },
  {
    id: 'regions', table: 'census-regions', band: 'T6',
    paragraphs: [['The Census Bureau estimates how the population changes between censuses.', 'A region can grow in three ways: more births than deaths (natural change), people arriving from other countries (international migration), and people arriving from other parts of the United States (domestic migration).']],
  },
  {
    id: 'states', table: 'census-states', band: 'T6',
    paragraphs: [['Between the 2020 census and July 2024, some of the largest states grew quickly while others lost residents.', 'One reason is domestic migration: Americans moving from one state to another.']],
  },
  {
    id: 'jobs', table: 'bls-unemployment-education', band: 'T6',
    paragraphs: [['Each month, the Bureau of Labor Statistics surveys about 60,000 households to measure unemployment.', 'The table compares adults with different amounts of education in 2019, before the COVID-19 pandemic; in 2020, the year the pandemic began; and in 2024.']],
  },
  {
    id: 'life', table: 'cdc-life-expectancy', band: 'T6',
    paragraphs: [['Life expectancy at birth is one of the most common measures of a population’s health.', 'The CDC’s National Center for Health Statistics has published it for the United States for more than a century.']],
  },
  {
    id: 'quakes', table: 'usgs-earthquakes', band: 'T6',
    paragraphs: [['Earthquake magnitude is measured on a scale where each step up by one whole number means about 32 times more energy released.', 'The US Geological Survey keeps a catalog of earthquakes around the world.']],
  },
  {
    id: 'disasters', table: 'noaa-billion-dollar-disasters', band: 'T6',
    paragraphs: [['From 1980 to 2024, NOAA counted every US weather or climate disaster whose damage reached at least $1 billion, after adjusting for inflation.', 'The agency stopped updating this record in 2025.']],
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
  {
    id: 'river-swings', table: 'usgs-red-river-flow', band: 'T7',
    paragraphs: [['A local reporter writes that the Red River at Fargo swings between wet and dry years so sharply that one year’s flow says little about the next.', 'To make the point, the reporter compares years in the US Geological Survey’s record.']],
  },
  {
    id: 'river-periods', table: 'usgs-red-river-flow', band: 'T7',
    paragraphs: [['Fargo has faced serious spring floods, and city planners study how much water the Red River carries.', 'One planner claims that the river’s average flow was higher in the five years from 2010 to 2014 than in the five years from 2015 to 2019.']],
  },
  {
    id: 'fargo-snow', table: 'noaa-fargo-normals', band: 'T7',
    paragraphs: [['A student researching winter in Fargo, North Dakota, claims that the city’s snowiest month is not its coldest month.']],
  },
  {
    id: 'fargo-rain', table: 'noaa-fargo-normals', band: 'T7',
    paragraphs: [['A gardener in Fargo plans to rely on rain from May through August, the main growing season.', 'The gardener says that more than half of the city’s yearly precipitation falls in those four months.']],
  },
  {
    id: 'nd-oil', table: 'census-nd-counties', band: 'T7',
    paragraphs: [['Williams and McKenzie counties lie in North Dakota’s oil country, where jobs drew many newcomers in the 2010s.', 'A researcher claims that in 2024 these two counties were again gaining people from elsewhere in the United States, unlike several of the state’s larger counties.']],
  },
  {
    id: 'nd-cass', table: 'census-nd-counties', band: 'T7',
    paragraphs: [['Cass County, home to the city of Fargo, is North Dakota’s largest county.', 'An economist argues that Cass County’s recent growth has come from births and from people arriving from other countries, not from people moving in from other parts of the United States.']],
  },
  {
    id: 'small-states', table: 'census-small-states', band: 'T7',
    paragraphs: [['In several states, more people now die each year than are born.', 'A demographer notes that some of these states still grew in 2024 because more people moved in than moved away.']],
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

  // ---------- SAT level: less familiar data ----------
  {
    passage: 'river-swings', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the reporter’s point?',
    answer: 'The average flow was 3,976 cubic feet per second in 2011 but only 740 in 2012.',
    lures: [
      ['The average flow was 3,976 cubic feet per second in 2011 but only 1,782 in 2012.', 'close'],
      ['The average flow was 4,310 cubic feet per second in 2011 but only 740 in 2012.', 'close'],
      ['The average flow was 4,310 cubic feet per second in 2011 but only 1,782 in 2012.', 'close'],
    ],
    evidence: ['s1', 't:y2011:flow', 't:y2012:flow'], kind: 'inferred',
    explain: 'All four make the same point, so check the cells: 2011 was 3,976 and 2012 was 740. No year reached 4,310, and 1,782 is 2013.',
    check: (v, t) => v('y2011', 'flow') === 3976 && v('y2012', 'flow') === 740 && v('y2013', 'flow') === 1782 && t.rows.every((r) => r.cells[1] !== 4310),
  },
  {
    passage: 'river-swings', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'According to the table, in which year was the average flow closest to 2,000 cubic feet per second?',
    answer: '2020', lures: [['2022', 'close'], ['2014', 'close'], ['2013', 'close']],
    evidence: ['t:y2020:flow', 't:y2022:flow', 't:y2014:flow'], kind: 'inferred',
    explain: '2020 was 1,982, only 18 away from 2,000. 2022 (2,029) was 29 away and 2014 (1,947) was 53 away.',
    check: (v, t) => t.rows.reduce((a, r) => (Math.abs(r.cells[1] - 2000) < Math.abs(a.cells[1] - 2000) ? r : a)).id === 'y2020',
  },
  {
    passage: 'river-swings', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which choice best completes the statement? “The largest change from one year to the next in the table came between ____, when the average flow ____.”',
    answer: '2011 and 2012; fell by about 3,200 cubic feet per second',
    lures: [
      ['2011 and 2012; rose by about 2,400 cubic feet per second', 'close'],
      ['2011 and 2012; fell by about 4,100 cubic feet per second', 'close'],
      ['2018 and 2019; rose by about 2,400 cubic feet per second', 'close'],
    ],
    evidence: ['t:y2011:flow', 't:y2012:flow', 't:y2018:flow', 't:y2019:flow'], kind: 'inferred',
    explain: '2011 to 2012 fell 3,236 (3,976 to 740), the largest change. 2018 to 2019 rose 2,448, the second largest.',
    check: (v, t) => {
      const d = t.rows.slice(1).map((r, i) => ({ id: r.id, d: r.cells[1] - t.rows[i].cells[1] }));
      const big = d.reduce((a, x) => (Math.abs(x.d) > Math.abs(a.d) ? x : a));
      return big.id === 'y2012' && Math.round(big.d / 100) === -32 && Math.round((v('y2019', 'flow') - v('y2018', 'flow')) / 100) === 24;
    },
  },
  {
    passage: 'river-periods', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the planner’s claim?',
    answer: 'The flow averaged about 2,290 cubic feet per second from 2010 to 2014 and about 1,450 from 2015 to 2019.',
    lures: [
      ['The flow averaged about 2,290 cubic feet per second from 2010 to 2014 and about 1,180 from 2015 to 2019.', 'close'],
      ['The flow averaged about 2,650 cubic feet per second from 2010 to 2014 and about 1,450 from 2015 to 2019.', 'close'],
      ['The flow averaged about 2,650 cubic feet per second from 2010 to 2014 and about 1,180 from 2015 to 2019.', 'close'],
    ],
    evidence: ['s2', 't:y2010', 't:y2011', 't:y2012', 't:y2013', 't:y2014', 't:y2015', 't:y2016', 't:y2017', 't:y2018', 't:y2019'], kind: 'inferred',
    explain: '2010 to 2014: 11,450 ÷ 5 = 2,290. 2015 to 2019: 7,262 ÷ 5 = about 1,450. Every choice supports the claim, so only the numbers decide.',
    check: (v) => {
      const avg = (a, b) => { let s = 0; for (let y = a; y <= b; y++) s += v(`y${y}`, 'flow'); return s / (b - a + 1); };
      return Math.round(avg(2010, 2014) / 10) === 229 && Math.round(avg(2015, 2019) / 50) * 50 === 1450;
    },
  },
  {
    passage: 'river-periods', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'How many years from 2010 to 2014 had a higher average flow than 2019, the wettest year from 2015 to 2019?',
    answer: '1', lures: [['0', 'close'], ['2', 'close'], ['3', 'close']],
    evidence: ['t:y2019:flow', 't:y2010:flow', 't:y2011:flow'], kind: 'inferred',
    explain: '2019 had 3,391. Only 2011 (3,976) was higher; 2010 came close at 3,005.',
    check: (v) => [2010, 2011, 2012, 2013, 2014].filter((y) => v(`y${y}`, 'flow') > v('y2019', 'flow')).length === 1 && [2015, 2016, 2017, 2018].every((y) => v(`y${y}`, 'flow') < v('y2019', 'flow')),
  },
  {
    passage: 'river-periods', target: QUANT7, skills: skills(QUANT7, S.quant6, S.judge),
    prompt: 'The planner notes that one very wet year can pull a five-year average up. Leaving out which year would lower the 2015 to 2019 average the most?',
    answer: '2019', lures: [['2017', 'close'], ['2015', 'close'], ['2011', 'word-match']],
    evidence: ['t:y2019:flow'], kind: 'inferred',
    explain: 'Leaving out the highest year lowers the average most. From 2015 to 2019 that is 2019, at 3,391. 2011 is not in that period.',
    check: (v) => [2015, 2016, 2017, 2018].every((y) => v(`y${y}`, 'flow') < v('y2019', 'flow')),
  },
  {
    passage: 'fargo-snow', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the student’s claim?',
    answer: 'December has the most snowfall, 11.7 inches, but January has the lowest average high, 18.2°F.',
    lures: [
      ['December has the most snowfall, 11.7 inches, but February has the lowest average high, 22.7°F.', 'close'],
      ['March has the most snowfall, 9.2 inches, but January has the lowest average high, 18.2°F.', 'close'],
      ['March has the most snowfall, 9.2 inches, but February has the lowest average high, 22.7°F.', 'close'],
    ],
    evidence: ['s1', 't:dec:snow', 't:jan:high'], kind: 'inferred',
    explain: 'December’s 11.7 inches is the most snow of any month, and January’s 18.2°F is the lowest high. March (9.2 inches) is not the snowiest, and February (22.7°F) is not the coldest.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[4] > a.cells[4] ? r : a)).id === 'dec' && t.rows.reduce((a, r) => (r.cells[1] < a.cells[1] ? r : a)).id === 'jan' && v('mar', 'snow') === 9.2 && v('feb', 'high') === 22.7,
  },
  {
    passage: 'fargo-snow', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'In how many months is Fargo’s average low below 20°F?',
    answer: '4', lures: [['3', 'close'], ['5', 'close'], ['6', 'close']],
    evidence: ['t:jan:low', 't:feb:low', 't:mar:low', 't:dec:low', 't:nov:low'], kind: 'inferred',
    explain: 'January (0.2), February (4.1), March (18.1) and December (7.5). November’s low is 20.9°F, just above 20.',
    check: (v, t) => t.rows.filter((r) => r.cells[2] < 20).length === 4 && v('nov', 'low') > 20,
  },
  {
    passage: 'fargo-snow', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'In which month is the gap between Fargo’s average high and average low the largest?',
    answer: 'May', lures: [['August', 'close'], ['September', 'close'], ['July', 'close']],
    evidence: ['t:may:high', 't:may:low'], kind: 'inferred',
    explain: 'May: 68.7 − 44.4 = 24.3°F. August and September are close, at 23.9°F each.',
    check: (v, t) => t.rows.reduce((a, r) => (r.cells[1] - r.cells[2] > a.cells[1] - a.cells[2] ? r : a)).id === 'may',
  },
  {
    passage: 'fargo-rain', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the gardener’s statement?',
    answer: 'About 13.1 of Fargo’s 24.0 inches of yearly precipitation fall from May through August.',
    lures: [
      ['About 13.1 of Fargo’s 25.2 inches of yearly precipitation fall from May through August.', 'close'],
      ['About 15.4 of Fargo’s 24.0 inches of yearly precipitation fall from May through August.', 'close'],
      ['About 15.4 of Fargo’s 25.2 inches of yearly precipitation fall from May through August.', 'close'],
    ],
    evidence: ['s2', 't:may:precip', 't:jun:precip', 't:jul:precip', 't:aug:precip'], kind: 'inferred',
    explain: 'May through August: 3.09 + 4.29 + 3.07 + 2.60 = 13.05 inches. All twelve months add to 23.95 inches. Every choice would support the gardener, so the sums decide.',
    check: (v, t) => {
      const four = ['may', 'jun', 'jul', 'aug'].reduce((a, r) => a + v(r, 'precip'), 0);
      const year = t.rows.reduce((a, r) => a + r.cells[3], 0);
      return Math.abs(four - 13.05) < 0.01 && Math.abs(year - 23.95) < 0.01 && four / year > 0.5;
    },
  },
  {
    passage: 'fargo-rain', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'Which month gets more precipitation than July but less than June?',
    answer: 'May', lures: [['August', 'close'], ['September', 'close'], ['April', 'close']],
    evidence: ['t:may:precip', 't:jun:precip', 't:jul:precip'], kind: 'inferred',
    explain: 'July gets 3.07 inches and June 4.29. Only May, at 3.09, falls between them.',
    check: (v, t) => t.rows.filter((r) => r.cells[3] > v('jul', 'precip') && r.cells[3] < v('jun', 'precip')).map((r) => r.id).join() === 'may',
  },
  {
    passage: 'nd-oil', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the researcher’s claim?',
    answer: 'In 2024 Williams County gained 794 people and McKenzie County 334 from domestic migration, while Ward County lost 725.',
    lures: [
      ['In 2024 Williams County gained 1,251 people and McKenzie County 334 from domestic migration, while Ward County lost 725.', 'close'],
      ['In 2024 Williams County gained 794 people and McKenzie County 334 from domestic migration, while Ward County lost 293.', 'close'],
      ['In 2024 Williams County gained 1,251 people and McKenzie County 334 from domestic migration, while Ward County lost 293.', 'close'],
    ],
    evidence: ['s2', 't:williams:domestic', 't:mckenzie:domestic', 't:ward:domestic'], kind: 'inferred',
    explain: 'Domestic migration: Williams +794, McKenzie +334, Ward −725. No county gained 1,251, and Ward gained 293 from international migration.',
    check: (v) => v('williams', 'domestic') === 794 && v('mckenzie', 'domestic') === 334 && v('ward', 'domestic') === -725 && v('ward', 'intl') === 293,
  },
  {
    passage: 'nd-oil', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which county lost population between April 2020 and July 2024 even though it gained people from domestic migration in 2024?',
    answer: 'Williams County', lures: [['Ward County', 'close'], ['McKenzie County', 'close'], ['Stark County', 'close']],
    evidence: ['t:williams'], kind: 'inferred',
    explain: 'Williams went from 40,951 to 40,763 but gained 794 from domestic migration in 2024. Ward also shrank, but its domestic migration was negative; McKenzie and Stark grew.',
    check: (v, t) => t.rows.filter((r) => r.cells[2] < r.cells[1] && r.cells[5] > 0).map((r) => r.id).join() === 'williams',
  },
  {
    passage: 'nd-oil', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'How many of the eight counties gained people from domestic migration in 2024?',
    answer: '4', lures: [['2', 'close'], ['3', 'close'], ['5', 'close']],
    evidence: ['t:burleigh:domestic', 't:williams:domestic', 't:stark:domestic', 't:mckenzie:domestic'], kind: 'inferred',
    explain: 'Burleigh, Williams, Stark and McKenzie had positive domestic migration. The other four were negative.',
    check: (v, t) => t.rows.filter((r) => r.cells[5] > 0).length === 4,
  },
  {
    passage: 'nd-cass', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim),
    prompt: 'Which choice most effectively uses data from the table to support the economist’s argument?',
    answer: 'In 2024 Cass County gained 1,151 people from natural change and 2,190 from international migration but lost 551 to domestic migration.',
    lures: [
      ['In 2024 Cass County gained 1,151 people from natural change and 2,190 from international migration but lost 375 to domestic migration.', 'close'],
      ['In 2024 Cass County gained 450 people from natural change and 2,190 from international migration but lost 551 to domestic migration.', 'close'],
      ['In 2024 Cass County gained 450 people from natural change and 2,190 from international migration but lost 375 to domestic migration.', 'close'],
    ],
    evidence: ['s2', 't:cass:natural', 't:cass:intl', 't:cass:domestic'], kind: 'inferred',
    explain: 'Cass County’s row: natural change 1,151, international migration 2,190, domestic migration −551. 450 is Ward County’s natural change and −375 is Grand Forks County’s domestic migration.',
    check: (v) => v('cass', 'natural') === 1151 && v('cass', 'intl') === 2190 && v('cass', 'domestic') === -551 && v('ward', 'natural') === 450 && v('grand-forks', 'domestic') === -375,
  },
  {
    passage: 'nd-cass', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'About how many people did Cass County gain between April 2020 and July 2024?',
    answer: 'About 16,400', lures: [['About 2,800', 'close'], ['About 18,000', 'close'], ['About 4,700', 'close']],
    evidence: ['t:cass:pop2020', 't:cass:pop2024'], kind: 'inferred',
    explain: '200,945 − 184,531 = 16,414. About 2,800 is the change from the three sources in 2024 alone; about 4,700 is Burleigh County’s growth.',
    check: (v) => Math.round((v('cass', 'pop2024') - v('cass', 'pop2020')) / 100) === 164 && Math.round((v('cass', 'natural') + v('cass', 'intl') + v('cass', 'domestic')) / 100) === 28 && Math.round((v('burleigh', 'pop2024') - v('burleigh', 'pop2020')) / 100) === 47,
  },
  {
    passage: 'nd-cass', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Which counties gained more people from international migration than from natural change in 2024?',
    answer: 'Cass, Burleigh and Grand Forks', lures: [['Cass and Burleigh only', 'close'], ['Cass only', 'too-narrow'], ['Cass, Burleigh, Grand Forks and Ward', 'close']],
    evidence: ['t:cass', 't:burleigh', 't:grand-forks', 't:ward'], kind: 'inferred',
    explain: 'Cass (2,190 vs 1,151), Burleigh (713 vs 331) and Grand Forks (685 vs 267). In Ward, natural change (450) beat international migration (293).',
    check: (v, t) => t.rows.filter((r) => r.cells[4] > r.cells[3]).map((r) => r.id).join() === 'cass,burleigh,grand-forks',
  },
  {
    passage: 'small-states', target: QUANT7, skills: skills(QUANT7, S.quant6, S.claim, S.judge),
    prompt: 'Which choice most effectively uses data from the table to support the demographer’s note?',
    answer: 'Maine had 11,609 births and 16,766 deaths but gained 5,196 people from other countries and 5,329 from other states.',
    lures: [
      ['West Virginia had 16,680 births and 24,524 deaths but gained 2,841 people from other countries and 4,520 from other states.', 'plausible'],
      ['Vermont had 5,039 births and 6,762 deaths but gained 2,024 people from other countries and 511 from other states.', 'close'],
      ['Maine had 11,609 births and 16,766 deaths but gained 5,196 people from other countries and 1,329 from other states.', 'close'],
    ],
    evidence: ['s2', 't:maine'], kind: 'inferred',
    explain: 'Maine lost 5,157 to more deaths than births but gained 10,525 by migration, so it grew. West Virginia’s numbers are right, but they add up to a loss of 483, so it did not grow. Vermont lost 511 to other states, and Maine’s domestic migration was 5,329.',
    check: (v) => {
      const net = (r) => v(r, 'births') - v(r, 'deaths') + v(r, 'intl') + v(r, 'domestic');
      return net('maine') > 0 && v('maine', 'deaths') > v('maine', 'births') && net('west-virginia') < 0 && v('vermont', 'domestic') === -511 && v('maine', 'domestic') === 5329;
    },
  },
  {
    passage: 'small-states', target: QUANT7, skills: skills(QUANT7, S.quant6),
    prompt: 'In how many of the eight states were there more deaths than births in 2024?',
    answer: '5', lures: [['4', 'close'], ['6', 'close'], ['3', 'close']],
    evidence: ['t:delaware', 't:maine', 't:new-mexico', 't:vermont', 't:west-virginia', 't:montana'], kind: 'inferred',
    explain: 'Delaware (by just 21), Maine, New Mexico, Vermont and West Virginia. Montana had 12 more births than deaths.',
    check: (v, t) => t.rows.filter((r) => r.cells[2] > r.cells[1]).length === 5 && v('montana', 'births') > v('montana', 'deaths'),
  },
  {
    passage: 'small-states', target: QUANT7, skills: skills(QUANT7, S.quant6, S.infer),
    prompt: 'Adding births minus deaths, international migration and domestic migration, which state’s 2024 change came closest to zero?',
    answer: 'Vermont', lures: [['West Virginia', 'close'], ['Wyoming', 'close'], ['Montana', 'close']],
    evidence: ['t:vermont', 't:west-virginia'], kind: 'inferred',
    explain: 'Vermont: −1,723 + 2,024 − 511 = −210. West Virginia: −7,844 + 2,841 + 4,520 = −483. Wyoming and Montana gained thousands.',
    check: (v, t) => t.rows.reduce((a, r) => (Math.abs(r.cells[1] - r.cells[2] + r.cells[3] + r.cells[4]) < Math.abs(a.cells[1] - a.cells[2] + a.cells[3] + a.cells[4]) ? r : a)).id === 'vermont',
  },
];
