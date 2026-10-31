// Fetches the public-domain US federal data behind the data-reading items and
// cuts each source down to one small table: src/content/data/tables.json.
// Every table records the agency, the page a reader can check, the file it came
// from and the day it was fetched. Rerun to refresh; tables keep their ids.
//
//   node scripts/data/fetch.mjs [repo root]
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
const today = new Date().toISOString().slice(0, 10);

async function get(url, init) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...init, headers: { 'User-Agent': 'reading-bridge data fetch (curl-compatible)', Accept: '*/*', ...init?.headers } });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return await r.text();
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * 2 ** i));
    }
  }
}

const csvRows = (text) =>
  text
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.match(/("([^"]*)"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '')).slice(0, -1));

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round = (x, d = 1) => +x.toFixed(d);

/** A table: columns, then rows of cells in column order. Row ids are what evidence points at. */
function table(t) {
  for (const r of t.rows) if (r.cells.length !== t.columns.length) throw new Error(`${t.id}: row ${r.id} has ${r.cells.length} cells`);
  return { ...t, retrieved: today };
}

const sources = {
  async 'noaa-us-temperature'() {
    const dataUrl = 'https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/national/time-series/110/tavg/12/12/1895-2025/data.csv';
    const rows = csvRows(await get(dataUrl)).slice(1).map(([d, v]) => [+d.slice(0, 4), +v]);
    const decades = [1900, 1920, 1940, 1960, 1980, 2000, 2010];
    const out = decades.map((d) => ({ id: `d${d}`, cells: [`${d}s`, round(mean(rows.filter(([y]) => y >= d && y < d + 10).map(([, v]) => v)), 1)] }));
    const recent = rows.filter(([y]) => y >= 2020 && y <= 2024).map(([, v]) => v);
    out.push({ id: 'd2020', cells: ['2020 to 2024', round(mean(recent), 1)] });
    return table({
      id: 'noaa-us-temperature',
      title: 'Average Yearly Temperature in the Contiguous United States',
      agency: 'National Oceanic and Atmospheric Administration (NOAA), National Centers for Environmental Information',
      sourceUrl: 'https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/national/time-series',
      dataUrl,
      note: 'Each value is the average of the yearly averages for that period. The contiguous United States is the 48 states other than Alaska and Hawaii.',
      columns: [{ key: 'period', label: 'Period' }, { key: 'temp', label: 'Average temperature', unit: '°F' }],
      rows: out,
      display: { kind: 'bar', x: 'period', y: ['temp'] },
    });
  },

  async 'noaa-co2'() {
    const dataUrl = 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.csv';
    const rows = new Map(csvRows(await get(dataUrl)).slice(1).map(([y, v]) => [+y, +v]));
    const years = [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2024];
    return table({
      id: 'noaa-co2',
      title: 'Carbon Dioxide in the Air at Mauna Loa, Hawaii',
      agency: 'National Oceanic and Atmospheric Administration (NOAA), Global Monitoring Laboratory',
      sourceUrl: 'https://gml.noaa.gov/ccgg/trends/data.html',
      dataUrl,
      note: 'Yearly average. Parts per million (ppm) means molecules of carbon dioxide in every million molecules of dry air.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'co2', label: 'Carbon dioxide', unit: 'ppm' }],
      rows: years.map((y) => ({ id: `y${y}`, cells: [y, round(rows.get(y), 1)] })),
      display: { kind: 'line', x: 'year', y: ['co2'] },
    });
  },

  async 'nasa-global-temperature'() {
    const dataUrl = 'https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv';
    const lines = (await get(dataUrl)).split(/\r?\n/).slice(1);
    const rows = new Map(csvRows(lines.join('\n')).slice(1).map((r) => [+r[0], +r[13]]));
    const years = [1880, 1910, 1940, 1970, 1990, 2000, 2010, 2020, 2024];
    return table({
      id: 'nasa-global-temperature',
      title: 'Global Surface Temperature Compared with the 1951 to 1980 Average',
      agency: 'National Aeronautics and Space Administration (NASA), Goddard Institute for Space Studies',
      sourceUrl: 'https://data.giss.nasa.gov/gistemp/',
      dataUrl,
      note: 'Land and ocean together, yearly. A positive number means warmer than the 1951 to 1980 average; a negative number means cooler.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'anomaly', label: 'Difference from 1951 to 1980 average', unit: '°C' }],
      rows: years.map((y) => ({ id: `y${y}`, cells: [y, round(rows.get(y), 2)] })),
      display: { kind: 'bar', x: 'year', y: ['anomaly'] },
    });
  },

  async 'census-regions'() {
    const dataUrl = 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/state/totals/NST-EST2024-ALLDATA.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const by = new Map(rows.map((r) => [r[h.indexOf('NAME')], Object.fromEntries(h.map((k, i) => [k, r[i]]))]));
    const pick = (name, label, id) => {
      const r = by.get(name);
      const m = (k) => round(+r[k] / 1e6, 2);
      return { id, cells: [label, m('ESTIMATESBASE2020'), m('POPESTIMATE2024'), +r.NATURALCHG2024, +r.INTERNATIONALMIG2024, +r.DOMESTICMIG2024] };
    };
    return table({
      id: 'census-regions',
      title: 'Population of US Regions, 2020 and 2024, and Sources of Change in 2024',
      agency: 'US Census Bureau, Population Estimates Program (Vintage 2024)',
      sourceUrl: 'https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html',
      dataUrl,
      note: 'Natural change is births minus deaths. Domestic migration is people moving in from other parts of the US minus people moving out to them. The changes cover July 1, 2023, to July 1, 2024.',
      columns: [
        { key: 'region', label: 'Region' },
        { key: 'pop2020', label: 'Population, April 2020', unit: 'millions' },
        { key: 'pop2024', label: 'Population, July 2024', unit: 'millions' },
        { key: 'natural', label: 'Natural change, 2024', unit: 'people' },
        { key: 'intl', label: 'International migration, 2024', unit: 'people' },
        { key: 'domestic', label: 'Domestic migration, 2024', unit: 'people' },
      ],
      rows: [pick('Northeast Region', 'Northeast', 'ne'), pick('Midwest Region', 'Midwest', 'mw'), pick('South Region', 'South', 'so'), pick('West Region', 'West', 'we')],
    });
  },

  async 'census-states'() {
    const dataUrl = 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/state/totals/NST-EST2024-ALLDATA.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const by = new Map(rows.map((r) => [r[h.indexOf('NAME')], Object.fromEntries(h.map((k, i) => [k, r[i]]))]));
    const states = [['California', 'ca'], ['Texas', 'tx'], ['Florida', 'fl'], ['New York', 'ny'], ['North Carolina', 'nc'], ['Illinois', 'il']];
    return table({
      id: 'census-states',
      title: 'Population Change in Six Large States, 2020 to 2024',
      agency: 'US Census Bureau, Population Estimates Program (Vintage 2024)',
      sourceUrl: 'https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html',
      dataUrl,
      note: 'Domestic migration is people moving in from other states minus people moving out to other states, July 1, 2023, to July 1, 2024.',
      columns: [
        { key: 'state', label: 'State' },
        { key: 'pop2020', label: 'Population, April 2020', unit: 'millions' },
        { key: 'pop2024', label: 'Population, July 2024', unit: 'millions' },
        { key: 'domestic', label: 'Domestic migration, 2024', unit: 'people' },
      ],
      rows: states.map(([name, id]) => {
        const r = by.get(name);
        return { id, cells: [name, round(+r.ESTIMATESBASE2020 / 1e6, 2), round(+r.POPESTIMATE2024 / 1e6, 2), +r.DOMESTICMIG2024] };
      }),
    });
  },

  async 'bls-unemployment-education'() {
    const series = { LNS14027659: ['lths', 'Less than a high school diploma'], LNS14027660: ['hs', 'High school diploma, no college'], LNS14027689: ['some', 'Some college or associate degree'], LNS14027662: ['ba', "Bachelor's degree or higher"] };
    const dataUrl = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
    const body = JSON.parse(await get(dataUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seriesid: Object.keys(series), startyear: '2019', endyear: '2024' }) }));
    if (body.status !== 'REQUEST_SUCCEEDED') throw new Error(`BLS: ${body.message}`);
    const avg = (s, y) => {
      const v = s.data.filter((d) => d.year === String(y) && /^M(0[1-9]|1[0-2])$/.test(d.period)).map((d) => +d.value);
      if (v.length !== 12) throw new Error(`BLS ${s.seriesID} ${y}: ${v.length} months`);
      return round(mean(v), 1);
    };
    return table({
      id: 'bls-unemployment-education',
      title: 'Unemployment Rate by Education, Adults 25 and Older',
      agency: 'US Bureau of Labor Statistics, Current Population Survey',
      sourceUrl: 'https://www.bls.gov/cps/',
      dataUrl: `${dataUrl} (series ${Object.keys(series).join(', ')})`,
      note: 'Average of the 12 monthly seasonally adjusted rates. The unemployment rate is the percent of people in the labor force (working or looking for work) who do not have a job.',
      columns: [{ key: 'education', label: 'Highest education' }, { key: 'u2019', label: '2019', unit: '%' }, { key: 'u2020', label: '2020', unit: '%' }, { key: 'u2024', label: '2024', unit: '%' }],
      rows: body.Results.series.map((s) => ({ id: series[s.seriesID][0], cells: [series[s.seriesID][1], avg(s, 2019), avg(s, 2020), avg(s, 2024)] })),
      display: { kind: 'bar', x: 'education', y: ['u2019', 'u2020', 'u2024'] },
    });
  },

  async 'cdc-life-expectancy'() {
    const dataUrl = 'https://data.cdc.gov/resource/w9j2-ggv5.json?race=All%20Races&$limit=1000';
    const rows = JSON.parse(await get(dataUrl));
    const v = (y, sex) => +rows.find((r) => r.year === String(y) && r.sex === sex).average_life_expectancy;
    const years = [1920, 1950, 1980, 2000, 2010, 2018];
    return table({
      id: 'cdc-life-expectancy',
      title: 'Life Expectancy at Birth in the United States',
      agency: 'Centers for Disease Control and Prevention (CDC), National Center for Health Statistics',
      sourceUrl: 'https://data.cdc.gov/NCHS/NCHS-Death-rates-and-life-expectancy-at-birth/w9j2-ggv5',
      dataUrl,
      note: 'Life expectancy at birth is how many years a baby born that year would live, on average, if death rates stayed as they were that year.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'female', label: 'Female', unit: 'years' }, { key: 'male', label: 'Male', unit: 'years' }, { key: 'all', label: 'Everyone', unit: 'years' }],
      rows: years.map((y) => ({ id: `y${y}`, cells: [y, v(y, 'Female'), v(y, 'Male'), v(y, 'Both Sexes')] })),
      display: { kind: 'line', x: 'year', y: ['female', 'male'] },
    });
  },

  async 'usgs-earthquakes'() {
    const years = [2019, 2020, 2021, 2022, 2023, 2024];
    const count = async (y, m) => +(await get(`https://earthquake.usgs.gov/fdsnws/event/1/count?starttime=${y}-01-01&endtime=${y + 1}-01-01&minmagnitude=${m}`)).trim();
    const rows = [];
    for (const y of years) rows.push({ id: `y${y}`, cells: [y, await count(y, 6), await count(y, 7)] });
    return table({
      id: 'usgs-earthquakes',
      title: 'Strong Earthquakes Around the World',
      agency: 'US Geological Survey (USGS), Earthquake Hazards Program',
      sourceUrl: 'https://earthquake.usgs.gov/earthquakes/search/',
      dataUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/count?starttime=YYYY-01-01&endtime=YYYY+1-01-01&minmagnitude=6 (and 7)',
      note: 'Counts of earthquakes in the USGS catalog. Every magnitude 7 or greater earthquake is also counted in the magnitude 6 or greater column.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'm6', label: 'Magnitude 6 or greater', unit: 'earthquakes' }, { key: 'm7', label: 'Magnitude 7 or greater', unit: 'earthquakes' }],
      rows,
      display: { kind: 'bar', x: 'year', y: ['m6', 'm7'] },
    });
  },

  async 'noaa-billion-dollar-disasters'() {
    const dataUrl = 'https://www.ncei.noaa.gov/access/billions/time-series-US-1980-2024.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const at = (r, k) => +r[h.indexOf(k)];
    const want = [1985, 1995, 2005, 2015, 2020, 2021, 2022, 2023, 2024];
    return table({
      id: 'noaa-billion-dollar-disasters',
      title: 'US Weather and Climate Disasters Costing at Least $1 Billion',
      agency: 'National Oceanic and Atmospheric Administration (NOAA), National Centers for Environmental Information',
      sourceUrl: 'https://www.ncei.noaa.gov/access/billions/',
      dataUrl,
      note: 'Costs are adjusted for inflation (2024 dollars). Severe storms include tornadoes, hail and damaging winds.',
      columns: [
        { key: 'year', label: 'Year' },
        { key: 'all', label: 'All disasters', unit: 'events' },
        { key: 'storms', label: 'Severe storms', unit: 'events' },
        { key: 'cost', label: 'Total cost', unit: 'billions of dollars' },
      ],
      rows: want.map((y) => {
        const r = rows.find((x) => +x[1] === y);
        return { id: `y${y}`, cells: [y, at(r, 'All Disasters Count'), at(r, 'Severe Storm Count'), round(at(r, 'All Disasters Cost'), 1)] };
      }),
      display: { kind: 'bar', x: 'year', y: ['all'] },
    });
  },

  // Simpler one-column tables for grades 4 to 8.
  async 'usgs-big-earthquakes'() {
    const rows = [];
    for (let y = 2015; y <= 2024; y++) {
      const n = +(await get(`https://earthquake.usgs.gov/fdsnws/event/1/count?starttime=${y}-01-01&endtime=${y + 1}-01-01&minmagnitude=7`)).trim();
      rows.push({ id: `y${y}`, cells: [y, n] });
    }
    return table({
      id: 'usgs-big-earthquakes',
      title: 'Big Earthquakes Around the World Each Year',
      agency: 'US Geological Survey (USGS), Earthquake Hazards Program',
      sourceUrl: 'https://earthquake.usgs.gov/earthquakes/search/',
      dataUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/count?starttime=YYYY-01-01&endtime=YYYY+1-01-01&minmagnitude=7',
      note: 'Earthquakes of magnitude 7 or greater.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'count', label: 'Big earthquakes' }],
      rows,
      display: { kind: 'bar', x: 'year', y: ['count'] },
    });
  },

  async 'cdc-life-expectancy-simple'() {
    const dataUrl = 'https://data.cdc.gov/resource/w9j2-ggv5.json?race=All%20Races&sex=Both%20Sexes&$limit=1000';
    const rows = JSON.parse(await get(dataUrl));
    const years = [1900, 1920, 1940, 1960, 1980, 2000, 2018];
    return table({
      id: 'cdc-life-expectancy-simple',
      title: 'How Long Americans Could Expect to Live',
      agency: 'Centers for Disease Control and Prevention (CDC), National Center for Health Statistics',
      sourceUrl: 'https://data.cdc.gov/NCHS/NCHS-Death-rates-and-life-expectancy-at-birth/w9j2-ggv5',
      dataUrl,
      note: 'Life expectancy at birth: about how many years a baby born that year would live.',
      columns: [{ key: 'year', label: 'Year born' }, { key: 'years', label: 'Life expectancy', unit: 'years' }],
      rows: years.map((y) => ({ id: `y${y}`, cells: [y, +rows.find((r) => r.year === String(y)).average_life_expectancy] })),
      display: { kind: 'line', x: 'year', y: ['years'] },
    });
  },

  async 'noaa-disaster-count'() {
    const dataUrl = 'https://www.ncei.noaa.gov/access/billions/time-series-US-1980-2024.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const out = [];
    for (let y = 2015; y <= 2024; y++) out.push({ id: `y${y}`, cells: [y, +rows.find((x) => +x[1] === y)[h.indexOf('All Disasters Count')]] });
    return table({
      id: 'noaa-disaster-count',
      title: 'US Weather Disasters That Cost $1 Billion or More',
      agency: 'National Oceanic and Atmospheric Administration (NOAA), National Centers for Environmental Information',
      sourceUrl: 'https://www.ncei.noaa.gov/access/billions/',
      dataUrl,
      note: 'Number of weather and climate disasters each year with at least $1 billion in damage, after adjusting for inflation.',
      columns: [{ key: 'year', label: 'Year' }, { key: 'count', label: 'Disasters' }],
      rows: out,
      display: { kind: 'bar', x: 'year', y: ['count'] },
    });
  },

  // Less familiar series for the SAT-level items: local and small-area data a
  // reader can't know in advance.
  async 'usgs-red-river-flow'() {
    const dataUrl = 'https://waterservices.usgs.gov/nwis/stat/?format=rdb&sites=05054000&statReportType=annual&statTypeCd=mean&parameterCd=00060&startDT=2010&endDT=2024';
    const lines = (await get(dataUrl)).split('\n').filter((l) => l.startsWith('USGS\t'));
    return table({
      id: 'usgs-red-river-flow',
      title: 'Average Flow of the Red River of the North at Fargo, North Dakota',
      agency: 'US Geological Survey (USGS), National Water Information System, streamgage 05054000',
      sourceUrl: 'https://waterdata.usgs.gov/monitoring-location/05054000/',
      dataUrl,
      note: 'Yearly average flow in cubic feet per second (how much water passes the gage each second).',
      columns: [{ key: 'year', label: 'Year' }, { key: 'flow', label: 'Average flow', unit: 'cubic feet per second' }],
      rows: lines.map((l) => {
        const c = l.split('\t');
        return { id: `y${c[5]}`, cells: [+c[5], Math.round(+c[6])] };
      }),
      display: { kind: 'bar', x: 'year', y: ['flow'] },
    });
  },

  async 'noaa-fargo-normals'() {
    const dataUrl = 'https://www.ncei.noaa.gov/access/services/data/v1?dataset=normals-monthly-1991-2020&stations=USW00014914&format=json';
    const rows = JSON.parse(await get(dataUrl));
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return table({
      id: 'noaa-fargo-normals',
      title: 'Climate Normals for Fargo, North Dakota, 1991 to 2020',
      agency: 'National Oceanic and Atmospheric Administration (NOAA), National Centers for Environmental Information',
      sourceUrl: 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals',
      dataUrl,
      note: 'Averages for 1991 to 2020 at Hector International Airport, Fargo. Precipitation includes rain and the water in melted snow.',
      columns: [
        { key: 'month', label: 'Month' },
        { key: 'high', label: 'Average high', unit: '°F' },
        { key: 'low', label: 'Average low', unit: '°F' },
        { key: 'precip', label: 'Precipitation', unit: 'inches' },
        { key: 'snow', label: 'Snowfall', unit: 'inches' },
      ],
      rows: rows
        .sort((a, b) => +a.DATE - +b.DATE)
        .map((m) => ({ id: MONTHS[+m.DATE - 1].slice(0, 3).toLowerCase(), cells: [MONTHS[+m.DATE - 1], +m['MLY-TMAX-NORMAL'], +m['MLY-TMIN-NORMAL'], +m['MLY-PRCP-NORMAL'], +m['MLY-SNOW-NORMAL']] })),
      display: { kind: 'bar', x: 'month', y: ['precip'] },
    });
  },

  async 'census-nd-counties'() {
    const dataUrl = 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/counties/totals/co-est2024-alldata.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const col = (r, k) => r[h.indexOf(k)];
    const counties = ['Cass', 'Burleigh', 'Grand Forks', 'Ward', 'Williams', 'Morton', 'Stark', 'McKenzie'];
    return table({
      id: 'census-nd-counties',
      title: 'Population Change in Eight North Dakota Counties',
      agency: 'US Census Bureau, Population Estimates Program (Vintage 2024)',
      sourceUrl: 'https://www.census.gov/data/tables/time-series/demo/popest/2020s-counties-total.html',
      dataUrl,
      note: 'Changes are for July 1, 2023, to July 1, 2024. Natural change is births minus deaths. Domestic migration is people moving in from elsewhere in the US minus people moving out.',
      columns: [
        { key: 'county', label: 'County' },
        { key: 'pop2020', label: 'Population, April 2020', unit: 'people' },
        { key: 'pop2024', label: 'Population, July 2024', unit: 'people' },
        { key: 'natural', label: 'Natural change, 2024', unit: 'people' },
        { key: 'intl', label: 'International migration, 2024', unit: 'people' },
        { key: 'domestic', label: 'Domestic migration, 2024', unit: 'people' },
      ],
      rows: counties.map((c) => {
        const r = rows.find((x) => col(x, 'STNAME') === 'North Dakota' && col(x, 'CTYNAME') === `${c} County`);
        return { id: c.toLowerCase().replace(/\s/g, '-'), cells: [`${c} County`, +col(r, 'ESTIMATESBASE2020'), +col(r, 'POPESTIMATE2024'), +col(r, 'NATURALCHG2024'), +col(r, 'INTERNATIONALMIG2024'), +col(r, 'DOMESTICMIG2024')] };
      }),
    });
  },

  async 'census-small-states'() {
    const dataUrl = 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/state/totals/NST-EST2024-ALLDATA.csv';
    const [h, ...rows] = csvRows(await get(dataUrl));
    const by = new Map(rows.map((r) => [r[h.indexOf('NAME')], Object.fromEntries(h.map((k, i) => [k, r[i]]))]));
    const states = ['Delaware', 'Maine', 'Montana', 'New Mexico', 'South Dakota', 'Vermont', 'West Virginia', 'Wyoming'];
    return table({
      id: 'census-small-states',
      title: 'Births, Deaths and Migration in Eight Smaller States, 2024',
      agency: 'US Census Bureau, Population Estimates Program (Vintage 2024)',
      sourceUrl: 'https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html',
      dataUrl,
      note: 'July 1, 2023, to July 1, 2024. Domestic migration is people moving in from other states minus people moving out to other states.',
      columns: [
        { key: 'state', label: 'State' },
        { key: 'births', label: 'Births', unit: 'people' },
        { key: 'deaths', label: 'Deaths', unit: 'people' },
        { key: 'intl', label: 'International migration', unit: 'people' },
        { key: 'domestic', label: 'Domestic migration', unit: 'people' },
      ],
      rows: states.map((name) => {
        const r = by.get(name);
        return { id: name.toLowerCase().replace(/\s/g, '-'), cells: [name, +r.BIRTHS2024, +r.DEATHS2024, +r.INTERNATIONALMIG2024, +r.DOMESTICMIG2024] };
      }),
    });
  },
};

const tables = [];
for (const [id, f] of Object.entries(sources)) {
  tables.push(await f());
  console.log(`${id}: ${tables.at(-1).rows.length} rows`);
}
mkdirSync(join(root, 'src/content/data'), { recursive: true });
writeFileSync(join(root, 'src/content/data/tables.json'), JSON.stringify({ tables }, null, 1) + '\n');
