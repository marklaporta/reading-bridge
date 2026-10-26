// Longer reading for stamina: passages of 2, then 3, then 4 to 5 paragraphs, up to
// about the length of a grade 3 passage. Each step has a story and a fact passage.
// The new demand is length and joining ideas across paragraphs, so the questions
// are the kinds she already knows, plus two that need paragraphs: "what is
// paragraph 2 mostly about?" and questions whose answer is in two paragraphs.
//
// Stories are retold from James Baldwin, Fifty Famous Stories Retold (1896, public
// domain, Project Gutenberg #18442). Bird facts follow Thornton W. Burgess, The
// Burgess Bird Book for Children (1919, public domain, Project Gutenberg #3074).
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
}

const BALDWIN = 'Retold from James Baldwin, Fifty Famous Stories Retold (1896), public domain';
const BIRDS = 'Facts from The Burgess Bird Book for Children (1919), public domain';
const BALDWIN_URL = 'https://www.gutenberg.org/ebooks/18442';
const BIRDS_URL = 'https://www.gutenberg.org/ebooks/3074';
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
];

/** Word count of a passage, for the lesson table. */
export function wordCount(t: LongText) {
  return t.paragraphs.flat().join(' ').replace(/\*\*/g, '').split(/\s+/).length;
}
