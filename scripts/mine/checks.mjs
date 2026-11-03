// Pure checks used by llm.mjs (and its tests): skill ids, choice counts,
// giveaways a reader could spot without the text, and trimming pair sides.

export const SAID = 'The story said it';
export const FIGURED = 'We figured it out';
export const wordsOf = (t) => t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

/** The writer sometimes drops the band from a skill id ("words.context-clues"): add the passage's band. */
export const normSkill = (skill, band) => (skill && !skill.includes('@') ? `${skill}@${band}` : skill);

const answersOf = (q) => q.format === 'choose-two' ? q.answers : [q.answer];
const choicesOf = (q) => [...answersOf(q), ...(q.lures ?? []).map((l) => l[0])];

// Candidates for a contextual judgement, NOT a blacklist. Include historical uses
// that are easy to misread in the public-domain readers. The hints aren't exhaustive.
export const WORD_SENSES = {
  draw: 'pull / make a picture / take out',
  gay: 'merry or bright / gay identity',
  want: 'lack or need / wish for',
  presently: 'soon / now',
  mean: 'intend or signify / unkind / lowly / average',
  kind: 'sort / caring',
  fair: 'beautiful / just / pale / fine weather / gathering',
  fast: 'firmly fixed / quickly / go without food',
  light: 'brightness / not heavy / pale / ignite / land',
  bear: 'animal / carry / endure / produce',
  bank: 'river edge / money institution / heap / tilt',
  bat: 'animal / hitting stick / hit',
  left: 'remaining / departed / direction',
  well: 'water hole / healthy / skilfully',
  run: 'move quickly / flow / manage / extend',
  play: 'game / perform / drama / movement',
  spring: 'season / jump / water source / coil',
  train: 'vehicles / teach / trailing part or group',
  story: 'tale / floor of a building',
  close: 'near / shut / oppressive',
  lead: 'guide / metal / foremost position',
  wind: 'moving air / turn or twist',
  tear: 'rip / drop from an eye',
  bow: 'bend or salute / weapon / ribbon knot / front of a boat',
  row: 'line / propel a boat / quarrel',
  sound: 'noise / healthy or solid / body of water',
  still: 'motionless / yet / quiet',
  fine: 'good / thin or delicate / money penalty',
  cross: 'angry / go across / intersecting mark',
  quarter: 'fourth / coin / lodging / mercy',
  mind: 'thought / obey or watch / object to',
  saw: 'noticed / cutting tool / cut',
  pine: 'tree / long for or waste away',
  back: 'body part / return / support / rear',
  ball: 'round object / dance',
  bark: 'tree covering / dog sound / boat',
  bill: 'beak / charge / proposed law',
  board: 'plank / meals / governing group / get on',
  bolt: 'fastener / flee / swallow / cloth roll',
  bound: 'tied / jump / headed for / obliged',
  box: 'container / fight / shrub',
  bright: 'shining / clever / cheerful',
  brook: 'stream / tolerate',
  capital: 'city / money / excellent / uppercase',
  case: 'container / instance / legal matter',
  care: 'attention / worry / look after',
  cast: 'throw / actors / mould',
  charge: 'price / attack / responsibility / accuse',
  check: 'inspect / stop / pattern / payment',
  chest: 'body part / storage box',
  club: 'group / heavy stick',
  coat: 'clothing / fur or feathers / layer',
  coach: 'carriage / teacher',
  company: 'companions / business / military unit',
  content: 'satisfied / what is inside',
  court: 'courtyard / legal body / seek favour',
  crane: 'bird / machine / stretch the neck',
  current: 'flow / present time',
  date: 'time / fruit / meeting',
  dear: 'beloved / expensive',
  down: 'lower / feathers / grassy hill',
  dress: 'clothing / prepare or arrange / bandage',
  duck: 'bird / lower the head',
  dull: 'not bright / boring / blunt',
  even: 'level or equal / also / divisible by two',
  express: 'say / fast transport',
  face: 'front of head / surface / confront',
  fan: 'admirer / device to move air / spread out',
  fall: 'drop / autumn / downfall',
  fancy: 'imagine or like / elaborate',
  fault: 'mistake / blame / break in rock',
  fell: 'dropped / cut down / fierce',
  fit: 'suitable / healthy / sudden spell / match in size',
  flat: 'level / apartment / musical note',
  fly: 'insect / move through air / flee',
  fold: 'bend over / sheep enclosure',
  foot: 'body part / base / measure',
  game: 'play / hunted animals / willing',
  grave: 'serious / burial place',
  ground: 'earth / crushed / reason',
  hail: 'ice / greet or call',
  hand: 'body part / helper / give',
  hard: 'solid / difficult / with force',
  hide: 'conceal / animal skin',
  hold: 'grasp / contain / ship storage',
  home: 'dwelling of a person or animal / birthplace / destination',
  homely: 'plain or unattractive / warm and comfortable like home',
  house: 'dwelling / business / provide shelter',
  last: 'final / continue / shoe form',
  lay: 'put down / reclined / song',
  lean: 'slant / thin / depend on',
  leaves: 'foliage / departs / pages',
  lie: 'recline / untruth',
  like: 'similar / enjoy',
  line: 'mark / cord / row / written words',
  live: 'reside / alive / occurring now',
  long: 'lengthy / yearn',
  lot: 'many / fate / parcel of land',
  match: 'equal or pair / contest / fire stick',
  might: 'power / possibility',
  miss: 'fail to hit / feel an absence / title',
  nail: 'finger covering / fastener',
  odd: 'strange / unpaired / not divisible by two',
  order: 'command / arrangement / request goods',
  pale: 'light-coloured / fence or boundary',
  palm: 'hand part / tree',
  part: 'piece / separate / role',
  patient: 'able to wait / person receiving care',
  pen: 'writing tool / animal enclosure',
  plain: 'simple / obvious / flat land',
  plant: 'living organism / factory / put in place',
  plot: 'small piece of land / scheme / story events',
  point: 'tip / indicate / purpose / score',
  pool: 'water / shared supply',
  poor: 'without money / unfortunate / low quality',
  pipe: 'tube / smoking tool / musical instrument',
  post: 'upright support / mail / assigned place',
  pound: 'weight / money / strike / enclosure',
  present: 'gift / here now / show',
  press: 'push / printing / crowd',
  pretty: 'attractive / fairly',
  pride: 'self-regard / group of lions',
  quick: 'fast / living or sensitive flesh',
  race: 'contest / rush / ancestry',
  raised: 'lifted / brought up / increased',
  rank: 'position / row / strong-smelling',
  rare: 'uncommon / lightly cooked',
  rear: 'back / raise / rise on hind legs',
  rest: 'relax / remainder / support',
  right: 'correct / direction / entitlement',
  ring: 'jewellery / circular group / bell sound',
  rock: 'stone / sway',
  rose: 'flower / got up',
  round: 'circular / around / turn in an activity',
  ruler: 'leader / measuring tool',
  scale: 'fish covering / weighing tool / climb / size',
  school: 'place of learning / group of fish',
  seal: 'animal / close / official mark',
  second: 'time unit / next after first / support',
  sense: 'meaning / perception / good judgement',
  set: 'put / group / become firm / go below the horizon',
  sharp: 'pointed / clever / sudden or severe',
  shed: 'small building / cast off',
  short: 'not long / lacking / abrupt',
  sink: 'go down / basin',
  smart: 'clever / neat / sting',
  sole: 'only / bottom of foot / fish',
  spare: 'extra / refrain from harming / thin',
  spell: 'letters / magic / period of time',
  spot: 'place / mark / notice',
  stand: 'be upright / endure / stall or support',
  state: 'condition / territory / say',
  stick: 'piece of wood / adhere / poke',
  stock: 'supply / stem / livestock / shares',
  stoop: 'bend / doorstep / swoop',
  stout: 'sturdy or brave / fat',
  strike: 'hit / stop work / discover / occur to',
  sweet: 'sugary / fragrant / pleasant or kind',
  table: 'furniture / chart / postpone',
  tender: 'gentle / sore / offer',
  till: 'until / cultivate / cash drawer',
  tip: 'end / tilt / advice / extra payment',
  top: 'highest part / spinning toy',
  trade: 'exchange / occupation',
  trunk: 'tree stem / storage chest / elephant nose',
  turn: 'rotate / change / chance to act',
  wake: 'stop sleeping / trail behind a boat',
  watch: 'look at / timepiece / guard',
  will: 'future / wish or determination / legal document',
  yard: 'outdoor space / measure / ship spar',
  yield: 'produce / give way',
};

// Explicit forms avoid crude stemming (e.g. "drawing" -> "draw", not "darling"
// -> "dar"). Preserve homographs such as saw, left and rose as candidates too.
const SENSE_FORMS = {
  draw: 'draws drawing drew drawn', bear: 'bears bearing bore born borne',
  run: 'runs running ran', spring: 'springs springing sprang sprung',
  lead: 'leads leading led', wind: 'winds winding wound', tear: 'tears tearing tore torn',
  fly: 'flies flying flew flown', fall: 'falls falling fallen',
  lie: 'lies lying lay lain', ring: 'rings ringing rang rung',
  stick: 'sticks sticking stuck', stand: 'stands standing stood',
  strike: 'strikes striking struck', wake: 'wakes waking woke woken',
  want: 'wants wanted wanting', close: 'closes closed closing',
  gay: 'gayer gayest gaily gayly', mean: 'means meant meaning',
  fair: 'fairer fairest fairly', fast: 'faster fastest fastened fasten fastens fastening',
  light: 'lights lighted lit lighting lighter lightest lightly',
  still: 'stiller stillest', fine: 'finer finest finely',
  hard: 'harder hardest hardly', kind: 'kinder kindest kindly',
  bright: 'brighter brightest brightly', short: 'shorter shortest shortly',
  long: 'longer longest longed longing', dear: 'dearer dearest dearly',
  bound: 'bounds bounded bounding', bolt: 'bolts bolted bolting',
  charge: 'charges charged charging', check: 'checks checked checking',
  fancy: 'fancies fancied fancying', dress: 'dresses dressed dressing',
  back: 'backs backed backing', hold: 'holds held holding',
  rest: 'rests rested resting', watch: 'watches watched watching',
  cross: 'crosses crossed crossing crossly', sound: 'sounds sounded sounding soundly',
  plain: 'plainer plainest plainly', pine: 'pines pined pining',
  train: 'trains trained training', play: 'plays played playing',
  mind: 'minds minded minding',
  bow: 'bows bowed bowing', row: 'rows rowed rowing',
  story: 'stories storey storeys',
};
const senseForms = new Map();
for (const word of Object.keys(WORD_SENSES)) {
  for (const form of [word, `${word}s`, ...(SENSE_FORMS[word] ?? '').split(' ').filter(Boolean)]) {
    const entries = senseForms.get(form) ?? new Set();
    entries.add(word);
    senseForms.set(form, entries);
  }
}
const sensesIn = (text) => new Set(wordsOf(String(text ?? '').toLowerCase()).flatMap((word) => word.split('-'))
  .flatMap((word) => [...(senseForms.get(word.replace(/^['’]+|['’]+$/g, '').replace(/['’]s$/, '')) ?? [])]));

/**
 * Words needing a model judgement, with sense hints. Prioritise words in the
 * key, lures, prompt or explicit vocabulary target that also occur in the text.
 * Also flag passage-only candidates: an implicit question ("What will he do?")
 * can paraphrase "draw" as "make a picture" without repeating the word at all.
 * A flag alone never means the item is wrong.
 */
export function wordSenseProblems(passageText, q) {
  const mentioned = sensesIn([q.prompt, q.word, ...choicesOf(q)].join(' '));
  return [...sensesIn(passageText)]
    .sort((a, b) => Number(mentioned.has(b)) - Number(mentioned.has(a)) || a.localeCompare(b))
    .map((word) => `${word}: ${WORD_SENSES[word]}`);
}

/** The blind reviewer must judge every choice, so the key is never exposed to it. */
export function wordSenseReviewProblems(q, review) {
  const judgements = review?.wordSense;
  if (!Array.isArray(judgements)) return ['word sense: missing contextual judgement'];
  const answers = new Set(answersOf(q).map(same));
  const out = [];
  for (const choice of choicesOf(q)) {
    const matches = judgements.filter((j) => same(j?.choice) === same(choice));
    const expected = answers.has(same(choice));
    if (matches.length !== 1 || matches[0].supported !== expected) {
      out.push(`word sense: ${expected ? 'key not confirmed in context' : 'lure not ruled out in context'}: "${choice}"`);
    }
  }
  return out;
}

/** Four choices: one answer, or explicitly choose-two with two answers and two lures. */
export function choiceProblems(q) {
  if (q.format === 'choose-two') {
    if (q.answer !== undefined || !Array.isArray(q.answers) || q.answers.length !== 2
      || !q.answers.every((a) => typeof a === 'string' && a.trim())
      || !Array.isArray(q.lures) || q.lures.length !== 2
      || !q.lures.every((l) => Array.isArray(l) && l.length === 2 && typeof l[0] === 'string' && l[0].trim() && typeof l[1] === 'string' && l[1])) {
      return ['choose-two needs exactly 2 answers and 2 lures, with no single answer'];
    }
    if (new Set(choicesOf(q).map(same)).size !== 4) return ['choose-two needs 4 distinct choices'];
    const band = (q.skill ?? q.target ?? '').split('@')[1];
    if (band === 'T0' || band === 'T1') return ['choose-two starts at T2'];
    return [];
  }
  if (q.format !== undefined && q.format !== 'single' || q.answers !== undefined || typeof q.answer !== 'string') return ['expected a single answer or the choose-two shape'];
  const choices = choicesOf(q);
  if (choices.length !== 4) return [`${choices.length} choices instead of 4: redo, don't repair`];
  return [];
}

const STOP = new Set('about above after again against along also among another around because been before being below between both came come could does down during each even every from have having here into just like made make many more most much must never only other over said same shall should since some such than that their them then there these they this those through under until upon very want were what when where which while who whom will with would your'.split(' '));
const distinctive = (t) => new Set(wordsOf(t.toLowerCase()).filter((w) => w.length >= 4 && !STOP.has(w)));

/** Giveaways a reader could spot without the text: a uniquely long answer, or the only choice using the passage's words. */
export function giveawayProblems(passageText, q) {
  const out = [];
  const n = (t) => wordsOf(t).length;
  const lures = (q.lures ?? []).map((l) => l[0]);
  const longestLure = Math.max(0, ...lures.map(n));
  for (const answer of answersOf(q)) {
    if (n(answer) > longestLure * 1.25 && n(answer) - longestLure >= 2) out.push(`length giveaway: answer ${n(answer)} words, longest wrong choice ${longestLure}`);
  }
  const passage = distinctive(passageText);
  const promptWords = distinctive(q.prompt);
  const fromPassage = (t) => [...distinctive(t)].filter((w) => passage.has(w) && !promptWords.has(w));
  const intentional = (q.lures ?? []).some((l) => l[1] === 'word-match');
  if (!intentional && answersOf(q).some((a) => fromPassage(a).length > 0) && lures.every((l) => fromPassage(l).length === 0)) out.push('word giveaway: only the answer reuses the passage\'s words');
  return out;
}

/**
 * Trim a passage to whole sentences, at most `cap` words, from its start (or from
 * sentence `from`, 0-based). Never paraphrases: the kept sentences are unchanged.
 */
export function trimTo(p, cap, from = 0) {
  if (!cap) return p;
  const flat = p.paragraphs.flatMap((para, pi) => para.map((text) => ({ pi, text })));
  const kept = [];
  let n = 0;
  for (const s of flat.slice(from)) {
    const w = wordsOf(s.text).length;
    if (kept.length && n + w > cap) break;
    kept.push(s);
    n += w;
  }
  const paragraphs = [];
  for (const s of kept) {
    if (!paragraphs.length || paragraphs[paragraphs.length - 1].pi !== s.pi) paragraphs.push({ pi: s.pi, sentences: [] });
    paragraphs[paragraphs.length - 1].sentences.push(s.text);
  }
  return { ...p, paragraphs: paragraphs.map((x) => x.sentences), words: n, trimmed: kept.length < flat.length };
}


/** Most words a question plus all its choices may have, by band; choices at T0 are 1 to 4 words. None above T3. */
export const LENGTH_CAP = { T0: 20, T1: 30, T2: 45, T3: 60 };

/** A beginning reader shouldn't read more in the question than in the passage. */
export function lengthProblems(band, q) {
  const cap = LENGTH_CAP[band];
  if (!cap) return [];
  const choices = choicesOf(q);
  const n = wordsOf(q.prompt).length + choices.reduce((a, c) => a + wordsOf(c).length, 0);
  const out = [];
  if (n > cap) out.push(`question and choices are ${n} words; at most ${cap} at ${band}`);
  if (band === 'T0' && choices.some((c) => wordsOf(c).length > 4)) out.push('a choice longer than 4 words at T0');
  return out;
}

// ---------- vocabulary: passage-dependence instead of the no-passage gate ----------

/**
 * Skills whose questions ask what a word or phrase means. The no-passage check can't
 * judge them (a model knows common words and these old texts), so at T0-T4 they pass
 * on passage dependence instead (see README.md, "Vocabulary gate").
 */
export const VOCAB_STEPS = ['words.same-meaning', 'words.context-clues', 'words.non-literal', 'words.multiple-meaning', 'words.word-choice'];
export const VOCAB_BANDS = ['T0', 'T1', 'T2', 'T3', 'T4'];
export const vocabPolicy = (skill) => {
  const [step, band] = String(skill ?? '').split('@');
  return VOCAB_STEPS.includes(step) && VOCAB_BANDS.includes(band);
};

/** Dolch sight words (pre-primer, primer, first grade) and nouns: a kindergarten-to-grade-1 reader already has these. */
export const SIGHT_WORDS = new Set(
  `a and away big blue can come down find for funny go help here i in is it jump little look make me my not one play red run said see the three to two up we where yellow you
all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes
after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when
apple baby back ball bear bed bell bird birthday boat box boy bread brother cake car cat chair chicken children christmas coat corn cow day dog doll door duck egg eye farm farmer father feet fire fish floor flower game garden girl goodbye grass ground hand head hill home horse house kitty leg letter man men milk money morning mother name nest night paper party picture pig rabbit rain ring robin santa school seed sheep shoe sister snow song squirrel stick street sun table thing time top toy tree watch water way wind window wood`.split(/\s+/),
);

/** Whether a word or phrase goes beyond sight vocabulary (any content word outside the list, 4+ letters). */
export function beyondSightWords(word) {
  const ws = wordsOf(String(word ?? '').toLowerCase()).map((w) => w.replace(/(ing|ed|es|s|ly)$/, ''));
  return ws.some((w) => w.length >= 4 && !SIGHT_WORDS.has(w) && !SIGHT_WORDS.has(w + 'e'));
}

/**
 * The vocabulary gate, from the with-passage reviewer's verdict on one question. Passes
 * when the passage decides the meaning (and a wrong choice is the common or literal
 * meaning it rules out), or at T0/T1 when the sentence confirms a plain meaning of a
 * word beyond sight vocabulary. Anything but a literal true fails.
 */
export function vocabProblems(band, q, r) {
  if (r?.contextDecides === true && r?.commonLurePlausible === true) return [];
  if ((band === 'T0' || band === 'T1') && r?.definitionConfirmed === true && beyondSightWords(q.word)) return [];
  const why = [];
  if (r?.contextDecides !== true) why.push('the passage does not decide the meaning (the key is the word\'s usual meaning)');
  else if (r?.commonLurePlausible !== true) why.push('no wrong choice is the common or literal meaning');
  if (band === 'T0' || band === 'T1') why.push(q.word ? (beyondSightWords(q.word) ? 'sentence does not confirm the meaning' : `"${q.word}" is a sight word`) : 'no word named');
  return [`vocabulary gate: ${why.join('; ')}`];
}
