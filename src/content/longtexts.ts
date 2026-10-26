// Longer reading for stamina: passages of 2, then 3, then 4 to 5 paragraphs, up to
// about the length of a grade 3 passage. Each step has a story and a fact passage.
// The new demand is length and joining ideas across paragraphs, so the questions
// are the kinds she already knows, plus two that need paragraphs: "what is
// paragraph 2 mostly about?" and questions whose answer is in two paragraphs.
//
// Retellings: stories from James Baldwin, Fifty Famous Stories Retold (1896, Project
// Gutenberg #18442) and bird facts from Thornton W. Burgess, The Burgess Bird Book for
// Children (1919, #3074). Texts in the author's own words, with light edits listed in
// `edits`: lessons from McGuffey's Second and Third Eclectic Readers (1879, #14668 and
// #14766). All public domain.
//
// Evidence is 'p2.3': paragraph 2, sentence 3 (both counted from 1).
import type { AnswerKind, LureType } from './types';

export type LongStep = 'La' | 'Lb' | 'Lc';

export interface LongQuestion {
  step: LongStep;
  prompt: string;
  answer: string;
  lures: [string, LureType][];
  evidence: string[];
  kind: AnswerKind;
  explain: string;
}

export interface LongText {
  id: string;
  kind: 'story' | 'fact';
  title: string;
  source: string;
  /** The public-domain book it comes from (listed in SOURCES.md). */
  sourceUrl: string;
  /** Fact passages only. */
  picture?: string;
  caption?: string;
  /** Each paragraph is a list of sentences. Bold words are marked **like this**. */
  paragraphs: string[][];
  questions: LongQuestion[];
  /**
   * Set on texts in the author's own words: every change made to that wording.
   * Absent on retellings, which are new wording by Claude.
   */
  edits?: string[];
}

const BALDWIN = 'Retold from James Baldwin, Fifty Famous Stories Retold (1896), public domain';
const BIRDS = 'Facts from The Burgess Bird Book for Children (1919), public domain';
const BALDWIN_URL = 'https://www.gutenberg.org/ebooks/18442';
const BIRDS_URL = 'https://www.gutenberg.org/ebooks/3074';
const MCGUFFEY2 = "McGuffey's Second Eclectic Reader (1879), in its own words with light edits, public domain";
const MCGUFFEY2_URL = 'https://www.gutenberg.org/ebooks/14668';
const MCGUFFEY3 = "McGuffey's Third Eclectic Reader (1879), in its own words with light edits, public domain";
const MCGUFFEY3_URL = 'https://www.gutenberg.org/ebooks/14766';
const GROUPED = "McGuffey numbers every line; the lines are grouped into paragraphs here.";
const P = 'plausible' as const;
const O = 'opposite' as const;
const W = 'word-match' as const;
const C = 'other-character' as const;
const N = 'too-narrow' as const;
const R = 'reported' as const;
const L = 'literal' as const;

export const LONG_TEXTS: LongText[] = [
  // ---------- 2 paragraphs ----------
  {
    id: 'alfred-cakes',
    kind: 'story',
    title: 'King Alfred and the Cakes',
    source: BALDWIN,
    sourceUrl: BALDWIN_URL,
    paragraphs: [
      [
        'Long ago, Alfred was the king of England.',
        'One day he had to hide from an army that wanted to take his land.',
        'He walked through the woods until he came to a small hut.',
        'A woman lived there, and she did not know he was the king.',
        '"You may stay for supper," she said, "if you watch my cakes while I milk the cow."',
        'Alfred was tired and hungry, so he said yes.',
      ],
      [
        'Alfred sat by the fire, but his mind was busy.',
        'How could he get his army back together?',
        'He forgot all about the cakes.',
        'When the woman came back, the cakes were burned black.',
        '"You lazy man!" she cried.',
        'Alfred did not get angry.',
        'He said he was sorry, because she was right.',
        'Then he helped her make new cakes.',
      ],
    ],
    questions: [
      { step: 'La', prompt: 'What did the woman ask Alfred to do?', answer: 'Watch her cakes', lures: [['Milk the cow', C], ['Chop some wood', P], ['Lead his army', P]], evidence: ['p1.5'], kind: 'stated', explain: 'She said he could stay for supper if he watched her cakes.' },
      { step: 'La', prompt: 'What happened while Alfred was thinking?', answer: 'The cakes burned.', lures: [['The woman baked more cakes.', P], ['The army found him.', P], ['He ate all the cakes.', P]], evidence: ['p2.3', 'p2.4'], kind: 'stated', explain: 'He forgot the cakes, and when the woman came back they were burned black.' },
      { step: 'La', prompt: 'Why did Alfred forget the cakes?', answer: 'He was thinking about how to get his army back.', lures: [['He fell asleep.', P], ['He did not like cakes.', P], ['The woman told him to go outside.', P]], evidence: ['p2.1', 'p2.2'], kind: 'inferred', explain: 'His mind was busy with how to get his army back together.' },
      { step: 'La', prompt: 'Which word best describes Alfred at the end?', answer: 'Honest', lures: [['Angry', O], ['Lazy', R], ['Proud', P]], evidence: ['p2.6', 'p2.7'], kind: 'inferred', explain: 'Alfred said sorry because the woman was right. He did not pretend.' },
      { step: 'La', prompt: 'What lesson does this story teach?', answer: 'Even a king should do the job he said he would do.', lures: [['Kings never make mistakes.', O], ['Cakes are hard to bake.', N], ['Always hide in the woods.', P]], evidence: ['p2.7'], kind: 'inferred', explain: 'Alfred said he would watch the cakes and didn’t, so he said sorry.' },
    ],
  },
  {
    id: 'woodpeckers',
    kind: 'fact',
    title: 'Woodpeckers at Work',
    source: BIRDS,
    sourceUrl: BIRDS_URL,
    picture: '🌳',
    caption: 'A woodpecker holds on to the side of a tree.',
    paragraphs: [
      [
        'A woodpecker is a bird that spends most of its time on tree trunks.',
        'It holds on with its sharp claws.',
        'Its stiff tail feathers press on the bark and help it stay up.',
        'In the spring, a woodpecker taps very fast on a hollow branch.',
        'This loud **drumming** tells other woodpeckers, "This is my place."',
        'Each kind of woodpecker has its own drumming beat.',
      ],
      [
        'A woodpecker also uses its strong bill to dig holes in trees.',
        'Under the bark, it finds bugs and grubs to eat.',
        'Its long tongue reaches deep inside to pull them out.',
        'In a dead tree, it digs a bigger hole for its nest.',
        'Later, other birds may move into its old nest hole.',
        'I think woodpeckers are the most interesting birds in the woods.',
      ],
    ],
    questions: [
      { step: 'La', prompt: 'What helps a woodpecker stay up on a tree trunk?', answer: 'Its stiff tail feathers', lures: [['Its long tongue', W], ['Its wings', P], ['Its nest', P]], evidence: ['p1.3'], kind: 'stated', explain: 'Its stiff tail feathers press on the bark and help it stay up.' },
      { step: 'La', prompt: 'Why does a woodpecker dig holes in trees?', answer: 'To find bugs to eat and to make a nest', lures: [['To drink water', P], ['To make music', W], ['To keep warm', P]], evidence: ['p2.2', 'p2.4'], kind: 'stated', explain: 'It finds bugs under the bark, and it digs a bigger hole for its nest.' },
      { step: 'La', prompt: 'What does the bold word "drumming" mean here?', answer: 'Tapping fast on a branch', lures: [['Playing a real drum', L], ['Singing a song', P], ['Digging a nest', P]], evidence: ['p1.4', 'p1.5'], kind: 'inferred', explain: 'The sentence before says the woodpecker taps very fast on a hollow branch.' },
      { step: 'La', prompt: 'What does a woodpecker do after it finds bugs under the bark?', answer: 'It pulls them out with its long tongue.', lures: [['It drums on a branch.', P], ['It builds a nest of grass.', P], ['It flies away to sing.', P]], evidence: ['p2.2', 'p2.3'], kind: 'stated', explain: 'Its long tongue reaches deep inside to pull them out.' },
      { step: 'La', prompt: 'What is this passage mostly about?', answer: 'How woodpeckers use trees', lures: [['How birds sing songs', P], ['Why trees die', W], ['What grubs eat', W]], evidence: ['p1.1', 'p2.1'], kind: 'inferred', explain: 'Both paragraphs tell how a woodpecker uses trees: to hold on, to drum, to eat and to nest.' },
    ],
  },

  // ---------- 3 paragraphs ----------
  {
    id: 'bell-atri',
    kind: 'story',
    title: 'The Bell of Atri',
    source: BALDWIN,
    sourceUrl: BALDWIN_URL,
    paragraphs: [
      [
        'Long ago, the king of a town called Atri hung a big bell in the town square.',
        'Then he made a rule.',
        '"If anyone is treated unfairly, ring this bell," he said.',
        '"The judges will come and make it right."',
        'For many years, people rang the bell, and the judges helped them.',
        'In time the rope wore out, so a man tied a long grapevine to the bell.',
      ],
      [
        'Near the town lived a rich man who had an old horse.',
        'The horse had carried him for many years.',
        'Now it was too old to work, so the man sent it away.',
        'The poor horse wandered the streets with nothing to eat.',
        'It grew thin and tired, and nobody gave it a home.',
      ],
      [
        'One hot day, the hungry horse found the grapevine and began to chew it.',
        'Ding, dong! The bell rang loudly.',
        'The judges hurried to the square and saw the thin old horse.',
        '"This horse has been treated unfairly," they said.',
        'They told the rich man to give the horse a warm barn.',
        'He must also give it good food for the rest of its life.',
        'The rich man was ashamed, and he did as he was told.',
      ],
    ],
    questions: [
      { step: 'Lb', prompt: 'What is paragraph 2 mostly about?', answer: 'A rich man sends his old horse away.', lures: [['The king hangs a bell.', W], ['The judges help the horse.', W], ['The horse wins a race.', P]], evidence: ['p2.1', 'p2.2', 'p2.3', 'p2.4'], kind: 'inferred', explain: 'Paragraph 2 tells about the old horse and how the rich man sent it away.' },
      { step: 'Lb', prompt: 'Why was the horse able to ring the bell?', answer: 'The rope was now a grapevine, and the horse chewed it.', lures: [['The horse kicked the bell.', P], ['The rich man rang it for the horse.', P], ['The king told the horse to ring it.', P]], evidence: ['p1.6', 'p3.1'], kind: 'inferred', explain: 'Paragraph 1 says the rope was changed to a grapevine. Paragraph 3 says the hungry horse chewed it.' },
      { step: 'Lb', prompt: 'What was the king’s rule?', answer: 'Anyone treated unfairly could ring the bell.', lures: [['Nobody could touch the bell.', O], ['Only the king could ring the bell.', P], ['The bell rang every hour.', P]], evidence: ['p1.3', 'p1.4'], kind: 'stated', explain: 'The king said, "If anyone is treated unfairly, ring this bell."' },
      { step: 'Lb', prompt: 'Why did the rich man send the horse away?', answer: 'It was too old to work.', lures: [['It was too hungry.', P], ['It rang the bell.', W], ['The judges told him to.', C]], evidence: ['p2.3'], kind: 'stated', explain: 'Now it was too old to work, so the man sent it away.' },
      { step: 'Lb', prompt: 'What lesson does this story teach?', answer: 'Take care of those who helped you, even when they are old.', lures: [['Bells are very loud.', W], ['Horses like grapes.', N], ['Never make rules.', P]], evidence: ['p2.2', 'p3.5'], kind: 'inferred', explain: 'The horse had carried the man for years, so the judges made him take care of it.' },
    ],
  },
  {
    id: 'hummingbirds',
    kind: 'fact',
    title: 'The Tiny Hummingbird',
    source: BIRDS,
    sourceUrl: BIRDS_URL,
    picture: '🌺',
    caption: 'A hummingbird drinks from a red flower.',
    paragraphs: [
      [
        'The ruby-throated hummingbird is one of the smallest birds in North America.',
        'It is about as long as your finger.',
        'It weighs about as much as a penny.',
        'It is so small that people sometimes think it is a big bee.',
        'The males have a shiny red throat that sparkles in the sun.',
      ],
      [
        'A hummingbird’s wings beat so fast that you can hardly see them.',
        'They make a humming sound, and that is how the bird got its name.',
        'A hummingbird can stay still in the air, like a tiny helicopter.',
        'It can even fly backward!',
        'It uses its long, thin bill to sip sweet **nectar** from deep inside flowers.',
        'It eats tiny bugs, too.',
      ],
      [
        'The mother hummingbird builds a nest about the size of a walnut shell.',
        'She uses soft bits of plants and sticky spider silk to hold it together.',
        'She lays two eggs as small as jelly beans.',
        'In the fall, when the flowers die, hummingbirds fly far south to warm places.',
        'Some fly across the whole Gulf of Mexico without stopping.',
        'In the spring, they come back.',
        'Hummingbirds are the most amazing birds in the garden.',
      ],
    ],
    questions: [
      { step: 'Lb', prompt: 'What is paragraph 2 mostly about?', answer: 'How a hummingbird flies and eats', lures: [['How big a hummingbird is', W], ['How a hummingbird builds a nest', W], ['Why flowers are red', P]], evidence: ['p2.1', 'p2.3', 'p2.5'], kind: 'inferred', explain: 'Paragraph 2 tells about the hummingbird’s fast wings, how it flies and what it eats.' },
      { step: 'Lb', prompt: 'Why do hummingbirds fly south in the fall?', answer: 'The flowers they drink from die.', lures: [['Their nests fall apart.', P], ['Their wings get tired.', P], ['They want to see the ocean.', P]], evidence: ['p2.5', 'p3.4'], kind: 'inferred', explain: 'Paragraph 2 says they drink nectar from flowers. Paragraph 3 says they fly south when the flowers die.' },
      { step: 'Lb', prompt: 'What does the bold word "nectar" mean?', answer: 'A sweet drink inside flowers', lures: [['A kind of bug', P], ['A tiny nest', P], ['A red feather', P]], evidence: ['p2.5'], kind: 'inferred', explain: 'The sentence says the bird sips sweet nectar from deep inside flowers.' },
      { step: 'Lb', prompt: 'What does the mother use to hold her nest together?', answer: 'Sticky spider silk', lures: [['Mud', P], ['String', P], ['Nectar', W]], evidence: ['p3.2'], kind: 'stated', explain: 'She uses soft bits of plants and sticky spider silk to hold it together.' },
      { step: 'Lb', prompt: 'How did the hummingbird get its name?', answer: 'Its wings make a humming sound.', lures: [['It sings a humming song.', P], ['Its mother hums to it.', P], ['It lives in a hum tree.', P]], evidence: ['p2.2'], kind: 'stated', explain: 'Its fast wings make a humming sound, and that is how it got its name.' },
    ],
  },

  // ---------- 4 to 5 paragraphs ----------
  {
    id: 'whittington',
    kind: 'story',
    title: 'Whittington and His Cat',
    source: BALDWIN,
    sourceUrl: BALDWIN_URL,
    paragraphs: [
      [
        'Long ago, a poor boy named Dick Whittington lived in the country.',
        'He had no family, and he was often hungry.',
        'He heard that the streets of London were covered with gold.',
        'So he walked all the way to the big city to find his fortune.',
        'He had nothing but the clothes he wore.',
      ],
      [
        'London had no golden streets.',
        'Cold and tired, Dick fell asleep on the step of a rich man named Mr. Fitzwarren.',
        'Mr. Fitzwarren was kind, and he gave Dick a job in his kitchen.',
        'Dick slept in a little room at the top of the house.',
        'But the room was full of mice that kept him awake.',
        'With his only penny, Dick bought a cat, and soon the mice were gone.',
      ],
      [
        'One day Mr. Fitzwarren sent a ship to sell things in faraway lands.',
        'He asked everyone in his house to send something to sell.',
        'Dick had nothing but his cat, so sadly he sent her on the ship.',
        'He hoped she would be safe.',
      ],
      [
        'Without his cat, Dick felt lonely, and the cook was mean to him.',
        'One morning he decided to run away.',
        'As he walked out of town, the church bells began to ring.',
        'They seemed to say, "Turn again, Whittington, Lord Mayor of London."',
        'Dick turned around and went back.',
      ],
      [
        'Far away, the ship stopped in a land where the king’s palace was full of rats.',
        'Dick’s cat chased them all away.',
        'The king was so happy that he paid a big pile of gold for her.',
        'When the ship came home, the gold was given to Dick.',
        'He grew up to be a good and kind man.',
        'One day, he really did become Lord Mayor of London.',
      ],
    ],
    questions: [
      { step: 'Lc', prompt: 'What happened after Dick sent his cat on the ship?', answer: 'He felt lonely and decided to run away.', lures: [['He found golden streets.', P], ['He bought another cat.', P], ['He became Lord Mayor right away.', O]], evidence: ['p3.3', 'p4.1', 'p4.2'], kind: 'stated', explain: 'Paragraph 3 ends with the cat going on the ship. Paragraph 4 says he felt lonely and decided to run away.' },
      { step: 'Lc', prompt: 'Why did Dick change his mind about running away?', answer: 'The bells seemed to tell him to go back.', lures: [['The cook asked him to stay.', C], ['He found his cat.', P], ['It started to rain.', P]], evidence: ['p4.3', 'p4.4', 'p4.5'], kind: 'inferred', explain: 'The bells seemed to say, "Turn again, Whittington," so he turned around.' },
      { step: 'Lc', prompt: 'What is paragraph 2 mostly about?', answer: 'Dick finds a job and gets a cat.', lures: [['Dick walks to London.', W], ['The ship sails away.', W], ['The king pays gold.', W]], evidence: ['p2.3', 'p2.6'], kind: 'inferred', explain: 'Paragraph 2 tells how Dick got a job with Mr. Fitzwarren and bought a cat.' },
      { step: 'Lc', prompt: 'How did Dick’s cat make him rich?', answer: 'She chased away a king’s rats, and the king paid gold for her.', lures: [['She found gold in the house.', P], ['She won a race.', P], ['Mr. Fitzwarren bought her.', C]], evidence: ['p5.1', 'p5.2', 'p5.3', 'p5.4'], kind: 'stated', explain: 'The cat chased the rats out of the palace, the king paid gold for her, and the gold went to Dick.' },
      { step: 'Lc', prompt: 'Which word best describes Mr. Fitzwarren?', answer: 'Kind', lures: [['Mean', C], ['Lazy', P], ['Scared', P]], evidence: ['p2.3'], kind: 'stated', explain: 'The story says Mr. Fitzwarren was kind and gave Dick a job. It was the cook who was mean.' },
    ],
  },
  {
    id: 'canada-geese',
    kind: 'fact',
    title: 'The Long Trip of the Canada Goose',
    source: BIRDS,
    sourceUrl: BIRDS_URL,
    picture: '🪿',
    caption: 'Canada geese fly across the sky in a V.',
    paragraphs: [
      [
        'Canada geese are big birds with long black necks and white cheeks.',
        'They live near ponds, lakes and rivers.',
        'They eat grass, seeds and water plants.',
        'A wild goose can live for more than twenty years.',
      ],
      [
        'In the fall, the days get shorter and colder.',
        'Soon ice will cover the ponds, and snow will hide the grass.',
        'So the geese fly far south, where there is open water and food to eat.',
        'This long trip is called **migration**.',
        'Some geese fly more than a thousand miles.',
      ],
      [
        'Geese fly in the shape of a big V.',
        'One goose flies at the front, and the others fly behind it.',
        'Flying this way helps each goose save energy on the long trip.',
        'When the front goose gets tired, another goose takes its place.',
        'As they fly, the geese honk loudly to each other.',
        'Scientists think the honking helps them stay together.',
      ],
      [
        'In the spring, the geese fly back north.',
        'Many come back to the same pond every year.',
        'They build a nest on the ground near the water.',
        'The mother lays about five eggs and sits on them to keep them warm.',
        'The father stands guard nearby.',
        'If anyone comes too close, he hisses and flaps his big wings.',
      ],
      [
        'About a month later, the fluffy babies, called goslings, hatch.',
        'In a day or two, they can walk and swim!',
        'They follow their parents everywhere.',
        'By fall, the goslings are big enough to make the long trip south with their family.',
        'On the way, the parents show them where to stop and rest.',
        'Watching geese fly by in the fall is one of the best sights of the year.',
      ],
    ],
    questions: [
      { step: 'Lc', prompt: 'Why do Canada geese fly south in the fall?', answer: 'Ice and snow will cover their water and food.', lures: [['They want to fly in a V.', W], ['The goslings are too small.', O], ['They like to honk.', P]], evidence: ['p2.2', 'p2.3'], kind: 'stated', explain: 'Ice will cover the ponds and snow will hide the grass, so they fly south to find food.' },
      { step: 'Lc', prompt: 'What is paragraph 3 mostly about?', answer: 'How geese fly together in a V', lures: [['What geese eat', W], ['Where geese build nests', W], ['How goslings learn to swim', W]], evidence: ['p3.1', 'p3.2', 'p3.3'], kind: 'inferred', explain: 'Paragraph 3 tells how geese fly in a V and take turns at the front.' },
      { step: 'Lc', prompt: 'What does the bold word "migration" mean?', answer: 'A long trip to another place', lures: [['A kind of nest', P], ['Flying in a V', W], ['Eating grass', P]], evidence: ['p2.3', 'p2.4'], kind: 'inferred', explain: 'The sentence before tells about the geese flying far south. That long trip is migration.' },
      { step: 'Lc', prompt: 'What happens after the goslings hatch?', answer: 'They walk, swim and follow their parents.', lures: [['They fly south right away.', O], ['The mother lays more eggs.', P], ['They build a nest.', P]], evidence: ['p5.2', 'p5.3'], kind: 'stated', explain: 'In a day or two they can walk and swim, and they follow their parents everywhere.' },
      { step: 'Lc', prompt: 'When do goslings make their first trip south?', answer: 'In the fall after they hatch', lures: [['Right after they hatch', O], ['In the middle of winter', P], ['When they are twenty years old', W]], evidence: ['p4.1', 'p5.4'], kind: 'inferred', explain: 'Paragraph 4 says the geese nest in the spring. Paragraph 5 says by fall the goslings fly south with their family.' },
    ],
  },

  // ---------- In the author's own words (McGuffey) ----------
  {
    id: 'the-quarrel',
    kind: 'story',
    title: 'The Quarrel',
    source: MCGUFFEY2,
    sourceUrl: MCGUFFEY2_URL,
    paragraphs: [
      [
        'Under a great tree in the woods, two boys saw a fine, large nut.',
        'Both ran to get it.',
        'James got to it first, and picked it up.',
        '"It is mine," said John, "for I was the first to see it."',
        '"No, it is mine," said James, "for I was the first to pick it up."',
        'Thus, they at once began to quarrel about the nut.',
        'As they could not agree whose it should be, they called an older boy, and asked him.',
      ],
      [
        'The older boy said, "I will settle this quarrel."',
        'He took the nut, and broke the shell.',
        'He then took out the kernel.',
        'He divided the shell into two parts, as nearly equal as he could.',
        '"This half of the shell," said he, "belongs to the boy who first saw the nut.',
        'And this half belongs to the boy who picked it up.',
        'The kernel of the nut, I shall keep as my pay for settling the quarrel."',
        '"This is the way," said he, laughing, "in which quarrels are very apt to end."',
      ],
    ],
    edits: [
      'Lesson XX of the Second Reader. ' + GROUPED,
      'Split the first sentence at ", and both ran to get it." and "He then took out the kernel, and divided the shell" ("He" added).',
      'Joined the older boy\'s speech, which McGuffey splits over three numbered lines, into one quotation.',
    ],
    questions: [
      { step: 'La', prompt: 'What did the two boys find?', answer: 'A large nut', lures: [['A bird’s nest', P], ['A big tree', W], ['Some money', P]], evidence: ['p1.1'], kind: 'stated', explain: 'Under a great tree, the boys saw a fine, large nut.' },
      { step: 'La', prompt: 'Why did John say the nut was his?', answer: 'He saw it first.', lures: [['He picked it up first.', C], ['He was older.', P], ['He found the tree.', P]], evidence: ['p1.4'], kind: 'stated', explain: 'John said, "I was the first to see it." James was the one who picked it up.' },
      { step: 'La', prompt: 'What did the older boy keep for himself?', answer: 'The kernel, the part of the nut you eat', lures: [['Half of the shell', W], ['The whole shell', P], ['Nothing at all', O]], evidence: ['p2.3', 'p2.7'], kind: 'inferred', explain: 'He gave each boy half of the shell and kept the kernel, the inside of the nut.' },
      { step: 'La', prompt: 'What happened after the boys asked the older boy for help?', answer: 'He broke the nut and kept the inside for himself.', lures: [['He gave the whole nut to John.', P], ['He threw the nut away.', P], ['He found them another nut.', P]], evidence: ['p2.2', 'p2.3', 'p2.7'], kind: 'stated', explain: 'He broke the shell, gave them the halves of the shell, and kept the kernel.' },
      { step: 'La', prompt: 'What lesson does this story teach?', answer: 'When people quarrel, they can both lose.', lures: [['Older boys are always fair.', O], ['Nuts are good to eat.', N], ['Always pick things up first.', P]], evidence: ['p2.7', 'p2.8'], kind: 'inferred', explain: 'The boys quarreled, and both got only an empty shell.' },
    ],
  },
  {
    id: 'sheep-shearing',
    kind: 'fact',
    title: 'Sheep-Shearing',
    source: MCGUFFEY2,
    sourceUrl: MCGUFFEY2_URL,
    picture: '🐑',
    caption: 'Two men cut the wool off a sheep.',
    paragraphs: [
      [
        'Sheep are washed and sheared some time in the month of June.',
        'This should be done quite early in the month, before the hot days begin.',
        'It is fine sport for those who look on, but not much fun for the sheep.',
        'It is best for the sheep to have the wool taken off.',
        'Otherwise they would suffer in the summer time.',
      ],
      [
        'When the time comes for washing the sheep, they are driven to a pond or a little river.',
        'Then they are thrown into the water, one at a time.',
        'The men who are in the water catch them.',
        'They squeeze the wet wool with their hands to get the dirt all out of it.',
        'Then the wool is thoroughly dried, and the sheep are taken to the shearer.',
        'He cuts off the wool with a large pair of **shears**.',
        'It is then dyed, spun, and woven into cloth.',
        'In a short time, before the cold winter comes, new wool grows out on the sheep.',
        'By the coming of spring there is so much, that it must be cut off again.',
      ],
    ],
    edits: [
      'Lesson XXIV of the Second Reader. ' + GROUPED,
      'Split three long sentences: at "; otherwise", at ", and squeeze the wet wool" ("They" added), and at "; and he cuts off the wool" ("and" moved).',
      'Fixed the scan typo "corning" to "coming".',
      'The picture caption and the bold word are added for this app; the illustration in the book shows two men shearing sheep.',
    ],
    questions: [
      { step: 'La', prompt: 'In what month are sheep sheared?', answer: 'June', lures: [['January', P], ['October', P], ['March', P]], evidence: ['p1.1'], kind: 'stated', explain: 'The first sentence says sheep are sheared in the month of June.' },
      { step: 'La', prompt: 'Why is it best to take the wool off?', answer: 'So the sheep don’t suffer in the hot summer', lures: [['So the sheep can swim', W], ['So the sheep look nice', P], ['So the sheep can sleep', P]], evidence: ['p1.4', 'p1.5'], kind: 'stated', explain: 'Otherwise they would suffer in the summer time.' },
      { step: 'La', prompt: 'What happens right after the sheep are thrown into the water?', answer: 'Men squeeze the dirt out of the wool.', lures: [['The wool is cut off.', W], ['The wool is woven into cloth.', W], ['The sheep eat grass.', P]], evidence: ['p2.2', 'p2.3', 'p2.4'], kind: 'stated', explain: 'The men in the water catch the sheep and squeeze the dirt out of the wet wool.' },
      { step: 'La', prompt: 'What does the bold word "shears" mean?', answer: 'Big scissors for cutting wool', lures: [['Sheep that live on a farm', P], ['A kind of cloth', P], ['Water in a pond', P]], evidence: ['p2.6'], kind: 'inferred', explain: 'The shearer cuts off the wool with a large pair of shears, so shears are a cutting tool.' },
      { step: 'La', prompt: 'What is this passage mostly about?', answer: 'How sheep are washed and their wool is cut', lures: [['How to weave cloth', N], ['What sheep eat', P], ['Why June is hot', W]], evidence: ['p1.1', 'p2.1'], kind: 'inferred', explain: 'Most of it tells how sheep are washed and sheared.' },
    ],
  },
  {
    id: 'grandfathers-story',
    kind: 'story',
    title: 'Grandfather’s Story',
    source: MCGUFFEY2,
    sourceUrl: MCGUFFEY2_URL,
    paragraphs: [
      [
        '"Come and sit by my knee, Jane, and grandfather will tell you a strange story.',
        'One bright summer day, I was in a garden in a city, with a friend.',
        'We rested underneath a fig tree.',
        'The broad leaves were green and fresh.',
        'We looked up at the ripe, purple figs.',
        'And what do you think came down through the branches of the fig tree over our heads?"',
      ],
      [
        '"Oh, a bird, grandfather, a bird!" said little Jane, clapping her hands.',
        '"No, not a bird.',
        'It was a fish; a trout, my little girl."',
        '"Not a fish, grandfather!',
        'A trout come through the branches of a tree in the city!',
        'I am sure you must be in fun."',
        '"No, Jane, I tell you the truth.',
        'My friend and I were very much surprised to see a fish falling from a fig tree."',
      ],
      [
        '"But we ran from under the tree, and saw a fishhawk flying, and an eagle after him.',
        'The hawk had caught the fish, and was carrying it home to his nest.',
        'Then the eagle saw it and wanted it.',
        'They fought for it.',
        'The fish was dropped, and they both lost it.',
        'So much for fighting!"',
      ],
    ],
    edits: [
      'Lesson LIV of the Second Reader. ' + GROUPED + ' Quotation marks that McGuffey repeats at the start of each line of a speech are joined into one quotation per paragraph.',
      'Split "...carrying it home to his nest, when the eagle saw it and wanted it" at ", when" ("Then" added).',
      '"Summer" lowercased.',
    ],
    questions: [
      { step: 'Lb', prompt: 'What is paragraph 1 mostly about?', answer: 'Grandfather starts a strange story about a fig tree.', lures: [['Jane guesses it was a bird.', W], ['A hawk and an eagle fight.', W], ['Jane climbs a tree.', P]], evidence: ['p1.1', 'p1.3', 'p1.6'], kind: 'inferred', explain: 'Paragraph 1 is grandfather starting his story about resting under a fig tree.' },
      { step: 'Lb', prompt: 'Why did a fish fall from the fig tree?', answer: 'A hawk and an eagle fought over it, and it was dropped.', lures: [['Jane threw it.', P], ['It grew on the tree.', P], ['It jumped out of a pond.', P]], evidence: ['p2.8', 'p3.4', 'p3.5'], kind: 'inferred', explain: 'Paragraph 2 says a fish fell from the tree. Paragraph 3 says the hawk and the eagle fought, and the fish was dropped.' },
      { step: 'Lb', prompt: 'What did Jane guess came down from the tree?', answer: 'A bird', lures: [['A fish', C], ['A fig', W], ['A leaf', P]], evidence: ['p2.1'], kind: 'stated', explain: 'Jane said, "Oh, a bird, grandfather, a bird!"' },
      { step: 'Lb', prompt: 'Why did Jane think grandfather was in fun?', answer: 'She didn’t believe a fish could fall from a tree.', lures: [['He was laughing.', P], ['He told her a joke first.', P], ['She saw the fish herself.', P]], evidence: ['p2.4', 'p2.5', 'p2.6'], kind: 'inferred', explain: 'She said, "A trout come through the branches of a tree in the city!" She could not believe it.' },
      { step: 'Lb', prompt: 'What does grandfather’s story teach at the end?', answer: 'When you fight over something, you can both lose it.', lures: [['Eagles are better than hawks.', P], ['Fig trees grow fish.', P], ['Never sit under a tree.', N]], evidence: ['p3.5', 'p3.6'], kind: 'inferred', explain: 'The hawk and the eagle fought, and they both lost the fish. "So much for fighting!"' },
    ],
  },
  {
    id: 'the-kingbird',
    kind: 'fact',
    title: 'The Kingbird',
    source: MCGUFFEY2,
    sourceUrl: MCGUFFEY2_URL,
    picture: '🐦',
    caption: 'A kingbird sits on a branch.',
    paragraphs: [
      [
        'The kingbird is not bigger than a robin.',
        'He eats flies, and worms, and bugs, and berries.',
        'He builds his nest in a tree, near some house.',
      ],
      [
        'When there are young ones in the nest, he sits on the top of a tree near them.',
        'He watches to see that no bird comes to hurt them or their mother.',
        'If a hawk, a crow, or even an eagle comes near, he makes a dash at it.',
        'Though he is so small, he is brave, and he is also very active.',
        'He never fails to drive off other birds from his nest.',
      ],
      [
        'He flies around and around the eagle, and suddenly strikes him with his sharp bill.',
        'He strikes at his eye, and then darts away before the eagle can catch him.',
        'Or he strikes from behind, and is off again before the eagle can turn round.',
        'In a short time, the great eagle is tired of such hard blows, and flies away.',
        'He is very glad to get rid of his foe.',
        'Isn’t the little fellow a brave bird?',
        'Because he can drive off all other birds, he is called the kingbird.',
      ],
    ],
    edits: [
      'Lesson XVIII of the Second Reader. ' + GROUPED,
      '"Is not the little fellow a brave bird?" changed to "Isn\'t".',
      '"KINGBIRD" in capitals changed to "kingbird".',
      'The picture caption is added for this app; the illustration in the book shows a bird on a branch.',
    ],
    questions: [
      { step: 'Lb', prompt: 'What is paragraph 3 mostly about?', answer: 'How the kingbird drives off an eagle', lures: [['What the kingbird eats', W], ['Where the kingbird builds its nest', W], ['How big an eagle is', P]], evidence: ['p3.1', 'p3.4'], kind: 'inferred', explain: 'Paragraph 3 tells how the kingbird strikes the eagle until it flies away.' },
      { step: 'Lb', prompt: 'How did the kingbird get its name?', answer: 'It can drive off all other birds, even an eagle.', lures: [['It is bigger than a robin.', O], ['It builds its nest near a king’s house.', P], ['It sings like a king.', P]], evidence: ['p2.5', 'p3.7'], kind: 'inferred', explain: 'Paragraph 2 says it never fails to drive off other birds. The last sentence says that is why it is called the kingbird.' },
      { step: 'Lb', prompt: 'Where does the kingbird build its nest?', answer: 'In a tree near a house', lures: [['On the ground', P], ['In a barn', P], ['On a rock', P]], evidence: ['p1.3'], kind: 'stated', explain: 'He builds his nest in a tree, near some house.' },
      { step: 'Lb', prompt: 'Why does the kingbird sit on top of a tree near its nest?', answer: 'To watch for birds that might hurt its young', lures: [['To find berries', W], ['To sleep', P], ['To sing to its mate', P]], evidence: ['p2.1', 'p2.2'], kind: 'stated', explain: 'He watches to see that no bird comes to hurt the young ones or their mother.' },
      { step: 'Lb', prompt: 'Which word best describes the kingbird?', answer: 'Brave', lures: [['Lazy', P], ['Scared', O], ['Slow', O]], evidence: ['p2.4'], kind: 'stated', explain: 'Though he is so small, he is brave.' },
    ],
  },
  {
    id: 'johnnys-snowstorm',
    kind: 'story',
    title: 'Johnny’s First Snowstorm',
    source: MCGUFFEY3,
    sourceUrl: MCGUFFEY3_URL,
    paragraphs: [
      [
        'Johnny Reed was a little boy who never had seen a snowstorm till he was six years old.',
        'Before this, he had lived in a warm country.',
        'There the sun shines down on beautiful orange groves, and fields always sweet with flowers.',
        'But now he had come to visit his grandmother, who lived where the snow falls in winter.',
        'Johnny was standing at the window when the snow came down.',
      ],
      [
        '"O mamma!" he cried, joyfully, "do come quick, and see these little white birds flying down from heaven."',
        '"They are not birds, Johnny," said mamma, smiling.',
        '"Then maybe the little angels are losing their feathers!',
        'Oh! do tell me what it is; is it sugar?',
        'Let me taste it," said Johnny.',
        'But when he tasted it, he gave a little jump--it was so cold.',
      ],
      [
        '"That is only snow, Johnny," said his mother.',
        '"What is snow, mother?"',
        '"The snowflakes, Johnny, fall from the clouds."',
      ],
      [
        'As she said this, she brought out an old black hat from the closet.',
        '"See, Johnny! I have caught a snowflake on this hat.',
        'Look quick through this glass, and you will see how beautiful it is."',
        'Johnny looked through the glass.',
        'There lay the pure, feathery snowflake like a lovely little star.',
        '"Twinkle, twinkle, little star!" he cried in delight.',
        '"Oh! please show me more snowflakes, mother."',
        'So his mother caught several more, and they were all beautiful.',
      ],
      [
        'The next day Johnny had a fine play in the snow.',
        'When he came in, he said, "I love snow!',
        'I think snowballs are a great deal prettier than oranges."',
      ],
    ],
    edits: [
      'Lesson II of the Third Reader. ' + GROUPED + ' Page headers from the scan ("Eclectic Series", "Third Reader") removed.',
      'Split "...in a warm country, where the sun shines down..." at ", where" ("There" added).',
      'Cut "are little drops of water that" and the next sentence ("the air ... freezes them") from the mother\'s answer: that 1879 explanation describes sleet, not how snow forms.',
      'Split the last sentence at "; and I think" and fixed the scan typo "carne" to "came".',
    ],
    questions: [
      { step: 'Lc', prompt: 'What happened after Johnny’s mother told him what snow is?', answer: 'She caught a snowflake on a hat so he could look at it.', lures: [['He ran outside to play.', W], ['He tasted the snow.', W], ['He went to sleep.', P]], evidence: ['p3.1', 'p4.1', 'p4.2'], kind: 'stated', explain: 'Paragraph 3 is mother telling him what snow is. Paragraph 4 starts with her catching a snowflake on a hat.' },
      { step: 'Lc', prompt: 'What is paragraph 2 mostly about?', answer: 'Johnny guesses what the snow is.', lures: [['Johnny plays in the snow.', W], ['Mother explains what snow is.', W], ['Johnny lives in a warm country.', W]], evidence: ['p2.1', 'p2.3', 'p2.4'], kind: 'inferred', explain: 'In paragraph 2, Johnny guesses birds, angel feathers and sugar.' },
      { step: 'Lc', prompt: 'Why had Johnny never seen snow before he was six?', answer: 'He had lived in a warm country.', lures: [['He was too little to go outside.', P], ['His grandmother kept him inside.', P], ['It never snows at his grandmother’s house.', O]], evidence: ['p1.1', 'p1.2'], kind: 'inferred', explain: 'Before this, he had lived in a warm country, where it does not snow.' },
      { step: 'Lc', prompt: 'What did a snowflake look like through the glass?', answer: 'A lovely little star', lures: [['A little white bird', W], ['A lump of sugar', P], ['An orange', P]], evidence: ['p4.5'], kind: 'stated', explain: 'There lay the snowflake like a lovely little star.' },
      { step: 'Lc', prompt: 'How did Johnny feel about snow by the end of the story?', answer: 'He loved it.', lures: [['He was scared of it.', O], ['He liked oranges better.', O], ['He thought it tasted like sugar.', P]], evidence: ['p5.2', 'p5.3'], kind: 'stated', explain: 'He said, "I love snow!" and that snowballs are prettier than oranges.' },
    ],
  },
];

/** Word count of a passage, for the lesson table. */
export function wordCount(t: LongText) {
  return t.paragraphs.flat().join(' ').replace(/\*\*/g, '').split(/\s+/).length;
}
