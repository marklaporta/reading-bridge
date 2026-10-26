// Levels 6 to 8: short fables. Each is a five-sentence retelling of an Aesop fable
// as it appears in The Aesop for Children (1919, illustrated by Milo Winter), which
// is in the public domain. Plots, characters and morals follow the original; the
// wording is simplified to the grade 2 to 3 band.
//
// Every question is tagged with the lesson step it belongs to, the sentences that
// hold its answer (0-based), and whether the answer is stated or has to be inferred.
// scripts/make-variants.mjs makes new versions of these with Claude, so retries
// get fresh stories that test the same skills.
import type { AnswerKind, LureType } from './types';

export type PassageStep =
  | '6a' | '6b' | '6c' | '7a' | '7b' | '7c' | '8a' | '8b'
  // story parts, character, predict (fables); Na to Nf: nonfiction (nonfiction.ts);
  | 'Sp' | 'Ch' | 'Pr'
  | 'Na' | 'Nb' | 'Nc' | 'Nd' | 'Ne' | 'Nf'
  // longer reading, by length (longtexts.ts)
  | 'La' | 'Lb' | 'Lc';

export interface PassageQuestion {
  step: PassageStep;
  prompt: string;
  answer: string;
  lures: [string, LureType][];
  /** Sentence indexes (0-based) that hold the answer, or a passage's heading or caption. */
  evidence: (number | 'heading' | 'caption')[];
  kind: AnswerKind;
  explain: string;
  /** Prediction questions show only the first `upTo` sentences. */
  upTo?: number;
}

export interface Fable {
  id: string;
  title: string;
  source: string;
  /** The public-domain edition the retelling follows (listed in SOURCES.md). */
  sourceUrl: string;
  sentences: string[];
  questions: PassageQuestion[];
  /**
   * Set on fables in the 1919 book's own words: every change made to that wording.
   * Absent on retellings, which are new wording by Claude.
   */
  edits?: string[];
}

const SOURCE = 'Retold from The Aesop for Children (1919), public domain';
const ORIGINAL = 'The Aesop for Children (1919), in its own words with light edits, public domain';
const NO_MORAL = 'The moral line is not shown, since it answers the lesson question.';
const SOURCE_URL = 'https://www.gutenberg.org/ebooks/19994';

export const SAID = 'The story said it';
export const FIGURED = 'We figured it out';

/** A "did the story say this?" question. */
function si(step: '7a' | '7b', statement: string, said: boolean, evidence: number[], explain: string): PassageQuestion {
  return {
    step,
    prompt: `"${statement}" Did the story say this, or did we figure it out?`,
    answer: said ? SAID : FIGURED,
    lures: [[said ? FIGURED : SAID, said ? 'thinks-inferred' : 'thinks-stated']],
    evidence,
    kind: said ? 'stated' : 'inferred',
    explain,
  };
}

export const FABLES: Fable[] = [
  {
    id: 'lion-mouse',
    title: 'The Lion and the Mouse',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A lion was sleeping under a tree.',
      'A little mouse ran across his nose and woke him up.',
      'The lion was about to eat the mouse.',
      'But the mouse begged, "Let me go, and one day I will help you."',
      'The lion laughed and let the mouse go.',
      'Later, hunters caught the lion in a net.',
      'The mouse chewed the ropes until the lion was free.',
    ],
    questions: [
      { step: '6a', prompt: 'Who woke up the lion?', answer: 'A little mouse', lures: [['A hunter', 'other-character'], ['A bird', 'plausible'], ['A tree', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says a little mouse ran across his nose and woke him up.' },
      { step: '6a', prompt: 'Who chewed the ropes?', answer: 'The mouse', lures: [['The lion', 'other-character'], ['The hunters', 'other-character'], ['A dog', 'plausible']], evidence: [6], kind: 'stated', explain: 'The story says the mouse chewed the ropes until the lion was free.' },
      { step: '6b', prompt: 'Where was the lion sleeping?', answer: 'Under a tree', lures: [['In a cave', 'plausible'], ['In a net', 'word-match'], ['By a river', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the lion was sleeping under a tree.' },
      { step: '6c', prompt: 'Why did the lion wake up?', answer: 'A mouse ran across his nose.', lures: [['Hunters made a loud noise.', 'plausible'], ['He was hungry.', 'plausible'], ['The tree fell down.', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says the mouse ran across his nose and woke him up.' },
      { step: '6c', prompt: 'How did the lion get out of the net?', answer: 'The mouse chewed the ropes.', lures: [['The hunters let him go.', 'other-character'], ['He tore the net himself.', 'plausible'], ['A bird pecked the net open.', 'plausible']], evidence: [6], kind: 'stated', explain: 'The last sentence says the mouse chewed the ropes until the lion was free.' },
      si('7a', 'A lion was sleeping under a tree.', true, [0], 'These are the exact words of the first sentence.'),
      si('7a', 'The mouse was scared of the lion.', false, [2, 3], 'The story never says "scared." We figured it out because the mouse begged the lion to let it go.'),
      si('7b', 'Hunters caught the lion.', true, [5], 'The story says hunters caught the lion in a net. Those words are in the story.'),
      si('7b', 'The mouse kept its promise.', false, [3, 6], 'The story never uses the word "promise." We figured it out: the mouse said it would help one day, and later it did.'),
      { step: '7c', prompt: 'Why did the lion laugh?', answer: 'He did not think a tiny mouse could ever help him.', lures: [['He thought the mouse looked funny.', 'plausible'], ['He was happy to wake up.', 'plausible'], ['The hunters told a joke.', 'other-character']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The story does not say why. We can figure it out: a big lion laughed when a tiny mouse said it would help him.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'A Small Friend Helps a Big Lion', lures: [['A Lion Takes a Nap', 'too-narrow'], ['The Hunters’ Net', 'too-narrow'], ['The Mouse Who Loved Cheese', 'plausible']], evidence: [0, 1, 2, 3, 4, 5, 6], kind: 'inferred', explain: 'The nap and the net are parts of the story. The whole story is about a little mouse helping a big lion.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Even a small friend can be a big help.', lures: [['Lions are the strongest animals.', 'word-match'], ['Never sleep under a tree.', 'too-narrow'], ['Hunters are always kind.', 'plausible']], evidence: [4, 5, 6], kind: 'inferred', explain: 'The lion laughed at the little mouse, but the mouse saved him. Being kind to someone small paid off.' },
      { step: 'Sp', prompt: 'What problem does the lion have later in the story?', answer: 'Hunters catch him in a net.', lures: [['He cannot find food.', 'plausible'], ['He gets lost in the woods.', 'plausible'], ['He hurts his paw.', 'plausible']], evidence: [5], kind: 'stated', explain: 'Later, hunters caught the lion in a net.' },
      { step: 'Sp', prompt: 'How is the lion’s problem solved?', answer: 'The mouse chews the ropes.', lures: [['The hunters let him go.', 'other-character'], ['He roars for help.', 'plausible'], ['Rain breaks the net.', 'plausible']], evidence: [6], kind: 'stated', explain: 'The mouse chewed the ropes until the lion was free.' },
      { step: 'Ch', prompt: 'Which word best describes the mouse?', answer: 'Helpful', lures: [['Lazy', 'plausible'], ['Mean', 'opposite'], ['Sleepy', 'other-character']], evidence: [6], kind: 'inferred', explain: 'The mouse chewed the ropes to free the lion. That is helpful.' },
      { step: 'Ch', prompt: 'Why did the mouse beg the lion to let it go?', answer: 'It did not want to be eaten.', lures: [['It wanted to play.', 'plausible'], ['It was looking for food.', 'plausible'], ['It wanted to sleep.', 'plausible']], evidence: [2, 3], kind: 'inferred', explain: 'The lion was about to eat the mouse, so the mouse begged to be let go.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'The mouse will help the lion get free.', lures: [['The lion will eat the mouse.', 'opposite'], ['The hunters will let the lion go.', 'plausible'], ['The lion will go back to sleep.', 'plausible']], evidence: [3, 5], kind: 'inferred', explain: 'The mouse said it would help the lion one day. Now the lion needs help.', upTo: 6 },
    ],
  },
  {
    id: 'crow-pitcher',
    title: 'The Crow and the Pitcher',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'It was a hot day, and a crow was very thirsty.',
      'The crow found a pitcher with a little water at the bottom.',
      'Its beak could not reach the water.',
      'So the crow dropped pebbles into the pitcher, one at a time.',
      'The water rose higher and higher, and at last the crow could drink.',
    ],
    questions: [
      { step: '6a', prompt: 'Who was thirsty?', answer: 'A crow', lures: [['A fox', 'plausible'], ['A pitcher', 'word-match'], ['A dog', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a crow was very thirsty.' },
      { step: '6a', prompt: 'What did the crow drop into the pitcher?', answer: 'Pebbles', lures: [['Leaves', 'plausible'], ['Water', 'word-match'], ['Sticks', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the crow dropped pebbles into the pitcher.' },
      { step: '6b', prompt: 'What was the weather like?', answer: 'Hot', lures: [['Rainy', 'opposite'], ['Snowy', 'opposite'], ['Windy', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says it was a hot day.' },
      { step: '6c', prompt: 'Why couldn’t the crow drink at first?', answer: 'Its beak could not reach the water.', lures: [['The pitcher was empty.', 'opposite'], ['The water was too hot.', 'word-match'], ['A fox was in the way.', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says its beak could not reach the water.' },
      { step: '6c', prompt: 'Why did the water rise?', answer: 'The crow dropped pebbles in.', lures: [['It started to rain.', 'plausible'], ['Someone poured more water.', 'plausible'], ['The crow shook the pitcher.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The crow dropped pebbles in, one at a time, and the water rose higher and higher.' },
      si('7a', 'Its beak could not reach the water.', true, [2], 'These are the exact words in the story.'),
      si('7a', 'The crow was clever.', false, [3, 4], 'The story never says "clever." We figured it out because the crow thought of a smart way to get the water.'),
      si('7b', 'The water was at the bottom of the pitcher.', true, [1], 'The story says the pitcher had a little water at the bottom. Same meaning, so the story said it.'),
      si('7b', 'The crow did not give up.', false, [3, 4], 'The story never says this. We figured it out because the crow kept dropping pebbles until it could drink.'),
      { step: '7c', prompt: 'How did the crow most likely feel at the end?', answer: 'Happy', lures: [['Angry', 'opposite'], ['Scared', 'opposite'], ['Sleepy', 'plausible']], evidence: [4], kind: 'inferred', explain: 'The story does not name a feeling. A thirsty crow that finally gets to drink would feel happy.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'A Smart Way to Get a Drink', lures: [['A Hot Day', 'too-narrow'], ['Pebbles in the Road', 'word-match'], ['The Crow Who Could Sing', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The whole story is about how the crow got a drink by thinking.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'When something is hard, think of a clever way to do it.', lures: [['Always carry water.', 'plausible'], ['Crows love pebbles.', 'word-match'], ['Hot days are bad.', 'too-narrow']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The crow could not reach the water, so it thought of a clever plan instead of giving up.' },
      { step: 'Sp', prompt: 'What is the crow’s problem?', answer: 'It cannot reach the water.', lures: [['It cannot find a pitcher.', 'opposite'], ['It is too cold.', 'opposite'], ['It has no pebbles.', 'word-match']], evidence: [2], kind: 'stated', explain: 'Its beak could not reach the water.' },
      { step: 'Sp', prompt: 'How does the crow solve its problem?', answer: 'It drops in pebbles so the water rises.', lures: [['It tips the pitcher over.', 'plausible'], ['It finds a river.', 'plausible'], ['It asks a friend for help.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The crow dropped pebbles in, and the water rose until it could drink.' },
      { step: 'Ch', prompt: 'Which word best describes the crow?', answer: 'Clever', lures: [['Lazy', 'opposite'], ['Silly', 'plausible'], ['Mean', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The crow thought of a smart way to get the water. That is clever.' },
      { step: 'Ch', prompt: 'What did the crow want?', answer: 'A drink of water', lures: [['Some pebbles', 'word-match'], ['A new home', 'plausible'], ['Something to eat', 'plausible']], evidence: [0], kind: 'stated', explain: 'The crow was very thirsty, so it wanted a drink.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'The water will rise, and the crow will drink.', lures: [['The crow will give up.', 'opposite'], ['The water will dry up.', 'plausible'], ['The crow will fly home thirsty.', 'opposite']], evidence: [2, 3], kind: 'inferred', explain: 'Pebbles take up room in the pitcher, so the water will rise up to the crow’s beak.', upTo: 4 },
    ],
  },
  {
    id: 'dog-bone',
    title: 'The Dog and His Reflection',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A dog had a big, juicy bone in his mouth.',
      'He was walking home across a bridge over a stream.',
      'He looked down and saw another dog in the water with a bone.',
      'The greedy dog barked to grab that bone too.',
      'His own bone fell into the stream.',
      'The other dog was only his reflection, so now he had no bone at all.',
    ],
    questions: [
      { step: '6a', prompt: 'What did the dog have in his mouth?', answer: 'A bone', lures: [['A stick', 'plausible'], ['A ball', 'plausible'], ['A fish', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says the dog had a big, juicy bone in his mouth.' },
      { step: '6a', prompt: 'What did the dog see in the water?', answer: 'Another dog with a bone', lures: [['A fish', 'plausible'], ['A bridge', 'word-match'], ['A cat', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says he saw another dog in the water with a bone.' },
      { step: '6b', prompt: 'Where was the dog walking?', answer: 'Across a bridge', lures: [['Through a forest', 'plausible'], ['Down a road', 'plausible'], ['Into a house', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he was walking across a bridge over a stream.' },
      { step: '6c', prompt: 'Why did the dog lose his bone?', answer: 'He opened his mouth to bark, and it fell.', lures: [['Another dog took it.', 'reported'], ['He ate it.', 'plausible'], ['He gave it away.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The story says he barked to grab the other bone, and his own bone fell into the stream.' },
      { step: '6c', prompt: 'Why did the dog bark?', answer: 'He wanted the other bone too.', lures: [['He was scared of the water.', 'plausible'], ['He saw a cat.', 'plausible'], ['He was saying hello.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the greedy dog barked to grab that bone too.' },
      si('7a', 'A dog had a big, juicy bone in his mouth.', true, [0], 'These are the exact words of the first sentence.'),
      si('7a', 'The dog was sad at the end.', false, [5], 'The story never says "sad." We figured it out because he lost his bone and had nothing.'),
      si('7b', 'The dog was greedy.', true, [3], 'The story calls him "the greedy dog." Those words are in the story.'),
      si('7b', 'The dog did not know it was his reflection.', false, [2, 5], 'The story never says this. We figured it out because he thought it was another dog.'),
      { step: '7c', prompt: 'What does "reflection" mean in this story?', answer: 'The picture of himself in the water', lures: [['A second dog', 'reported'], ['A bone', 'word-match'], ['A loud bark', 'plausible']], evidence: [2, 5], kind: 'inferred', explain: 'The "other dog" was really himself, seen in the water. That picture is his reflection.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Greedy Dog Loses Everything', lures: [['Walking Home', 'too-narrow'], ['The Bridge Over the Stream', 'too-narrow'], ['A Dog Finds a New Friend', 'plausible']], evidence: [0, 1, 2, 3, 4, 5], kind: 'inferred', explain: 'The walk and the bridge are details. The big idea is that being greedy made him lose his bone.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'If you want too much, you can lose what you have.', lures: [['Never walk on bridges.', 'too-narrow'], ['Dogs love bones.', 'word-match'], ['Always share with friends.', 'plausible']], evidence: [3, 4, 5], kind: 'inferred', explain: 'The dog wanted two bones and ended up with none.' },
      { step: 'Sp', prompt: 'What problem does the dog make for himself?', answer: 'He drops his own bone.', lures: [['Another dog takes his bone.', 'reported'], ['He gets lost.', 'plausible'], ['The bridge breaks.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The greedy dog barked, and his own bone fell into the stream.' },
      { step: 'Sp', prompt: 'Where does the story happen?', answer: 'On a bridge over a stream', lures: [['In a house', 'plausible'], ['In a park', 'plausible'], ['At the beach', 'plausible']], evidence: [1], kind: 'stated', explain: 'He was walking home across a bridge over a stream.' },
      { step: 'Ch', prompt: 'Which word best describes the dog?', answer: 'Greedy', lures: [['Kind', 'opposite'], ['Brave', 'plausible'], ['Sleepy', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story calls him the greedy dog. He wanted a second bone.' },
      { step: 'Ch', prompt: 'What did the dog want when he looked in the water?', answer: 'Both bones', lures: [['A friend to play with', 'plausible'], ['A swim', 'plausible'], ['To get home fast', 'word-match']], evidence: [2, 3], kind: 'inferred', explain: 'He saw another bone and barked to grab that bone too.' },
      { step: 'Pr', prompt: 'What will the dog most likely do next?', answer: 'Try to get the other bone', lures: [['Share his bone', 'opposite'], ['Go to sleep', 'plausible'], ['Run away scared', 'plausible']], evidence: [0, 2], kind: 'inferred', explain: 'He already has a bone, but he sees another one. A dog who wants more will try to get it.', upTo: 3 },
    ],
  },
  {
    id: 'fox-grapes',
    title: 'The Fox and the Grapes',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A hungry fox saw some ripe grapes hanging from a vine.',
      'The grapes were high above his head.',
      'He jumped and jumped, but he could not reach them.',
      'At last he gave up and walked away.',
      '"Those grapes are sour anyway," he said, "and I did not want them."',
    ],
    questions: [
      { step: '6a', prompt: 'What did the fox want?', answer: 'Grapes', lures: [['Apples', 'plausible'], ['A vine', 'word-match'], ['Water', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says the fox saw some ripe grapes.' },
      { step: '6a', prompt: 'What did the fox do to try to get the grapes?', answer: 'He jumped and jumped.', lures: [['He climbed a ladder.', 'plausible'], ['He asked a bird.', 'plausible'], ['He shook the vine.', 'word-match']], evidence: [2], kind: 'stated', explain: 'The story says he jumped and jumped.' },
      { step: '6b', prompt: 'Where were the grapes?', answer: 'High above his head', lures: [['On the ground', 'opposite'], ['In a basket', 'plausible'], ['In the fox’s den', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the grapes were high above his head.' },
      { step: '6c', prompt: 'Why couldn’t the fox get the grapes?', answer: 'They were too high.', lures: [['They were sour.', 'reported'], ['A farmer stopped him.', 'plausible'], ['He was not hungry.', 'opposite']], evidence: [1, 2], kind: 'stated', explain: 'The grapes were high above his head, and he could not reach them.' },
      { step: '6c', prompt: 'Why did the fox walk away?', answer: 'He could not reach the grapes, so he gave up.', lures: [['He found better food.', 'plausible'], ['He heard a dog.', 'plausible'], ['He was full.', 'opposite']], evidence: [2, 3], kind: 'stated', explain: 'He could not reach them, and at last he gave up and walked away.' },
      si('7a', 'The grapes were high above his head.', true, [1], 'These are the exact words in the story.'),
      si('7a', 'The fox really did want the grapes.', false, [0, 2, 4], 'The fox says he did not want them, but we figured out he did: he was hungry and jumped and jumped.'),
      si('7b', 'The fox could not get to the grapes.', true, [2], 'The story says he could not reach them. Different words, same meaning.'),
      si('7b', 'The fox never tasted the grapes.', false, [2, 3], 'The story never says this. We figured it out: he could not reach the grapes, so he could not taste them.'),
      { step: '7c', prompt: 'Why did the fox say the grapes were sour?', answer: 'To feel better about not getting them', lures: [['He tasted them.', 'reported'], ['A bird told him.', 'plausible'], ['He does not like grapes.', 'reported']], evidence: [2, 3, 4], kind: 'inferred', explain: 'He never tasted them. He said they were sour so he would not feel bad about failing.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'The Fox Pretends He Didn’t Care', lures: [['Grapes on a Vine', 'too-narrow'], ['A Fox Who Jumps', 'too-narrow'], ['The Fox Finds Dinner', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'Jumping is part of the story. The big idea is the fox pretending he did not care.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Some people say they don’t want what they can’t have.', lures: [['Grapes are always sour.', 'reported'], ['Foxes are good jumpers.', 'too-narrow'], ['Always eat fruit.', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The fox could not get the grapes, so he said he did not want them.' },
      { step: 'Sp', prompt: 'What is the fox’s problem?', answer: 'He cannot reach the grapes.', lures: [['The grapes are sour.', 'reported'], ['He is not hungry.', 'opposite'], ['A bird eats the grapes.', 'plausible']], evidence: [1, 2], kind: 'stated', explain: 'The grapes were high above his head, and he could not reach them.' },
      { step: 'Sp', prompt: 'How does the story end?', answer: 'The fox walks away and says he did not want them.', lures: [['The fox gets the grapes.', 'opposite'], ['A friend helps the fox.', 'plausible'], ['The vine falls down.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'At last he gave up, walked away and said he did not want them.' },
      { step: 'Ch', prompt: 'Why did the fox jump and jump?', answer: 'He wanted to eat the grapes.', lures: [['He was playing a game.', 'plausible'], ['He saw a bird.', 'plausible'], ['He wanted to get warm.', 'plausible']], evidence: [0, 2], kind: 'inferred', explain: 'He was hungry and saw ripe grapes, so he jumped to get them.' },
      { step: 'Ch', prompt: 'Which word best describes the fox at the end?', answer: 'Grumpy', lures: [['Thankful', 'opposite'], ['Excited', 'opposite'], ['Sleepy', 'plausible']], evidence: [4], kind: 'inferred', explain: 'He failed, so he said the grapes were sour. He sounds grumpy.' },
      { step: 'Pr', prompt: 'What will the fox most likely do next?', answer: 'Give up and walk away', lures: [['Fly up to the grapes', 'plausible'], ['Grow taller', 'plausible'], ['Eat the grapes', 'opposite']], evidence: [2], kind: 'inferred', explain: 'He jumped and jumped and still could not reach them, so he will most likely give up.', upTo: 3 },
    ],
  },
  {
    id: 'ants-grasshopper',
    title: 'The Ants and the Grasshopper',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'All summer, the ants worked hard to store food for the winter.',
      'The grasshopper did not work; he sang and played in the sun.',
      'Then winter came, and snow covered the ground.',
      'The hungry grasshopper asked the ants for some food.',
      '"You sang all summer," said the ants, "so now you can dance all winter."',
    ],
    questions: [
      { step: '6a', prompt: 'Who worked hard all summer?', answer: 'The ants', lures: [['The grasshopper', 'other-character'], ['The birds', 'plausible'], ['The farmer', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the ants worked hard.' },
      { step: '6a', prompt: 'What did the grasshopper do all summer?', answer: 'He sang and played.', lures: [['He stored food.', 'other-character'], ['He slept.', 'plausible'], ['He built a house.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he sang and played in the sun.' },
      { step: '6b', prompt: 'What covered the ground in winter?', answer: 'Snow', lures: [['Leaves', 'plausible'], ['Food', 'word-match'], ['Grass', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says snow covered the ground.' },
      { step: '6c', prompt: 'Why did the ants work all summer?', answer: 'To store food for the winter', lures: [['To build a nest', 'plausible'], ['To help the grasshopper', 'opposite'], ['Because it was fun', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says they worked hard to store food for the winter.' },
      { step: '6c', prompt: 'Why was the grasshopper hungry in winter?', answer: 'He did not store any food.', lures: [['The ants ate his food.', 'plausible'], ['He was sick.', 'plausible'], ['He lost his food.', 'plausible']], evidence: [1, 3], kind: 'stated', explain: 'The grasshopper did not work in summer, so he had no food when winter came.' },
      si('7a', 'Snow covered the ground.', true, [2], 'These are words from the story.'),
      si('7a', 'The grasshopper was cold.', false, [2], 'The story never says "cold." We figured it out because snow covered the ground.'),
      si('7b', 'The grasshopper asked the ants to share their food.', true, [3], 'The story says he asked the ants for some food.'),
      si('7b', 'The ants did not give the grasshopper any food.', false, [4], 'The story never says this straight out. We figured it out from what the ants said to him.'),
      { step: '7c', prompt: 'What did the ants mean by "now you can dance all winter"?', answer: 'You played instead of working, so you get no food.', lures: [['Let’s have a party.', 'word-match'], ['Dancing will keep you warm.', 'plausible'], ['We will teach you to dance.', 'plausible']], evidence: [4], kind: 'inferred', explain: 'The ants were not really asking him to dance. They meant he chose to play, so now he has nothing.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Work Now, Eat Later', lures: [['Snow on the Ground', 'too-narrow'], ['A Grasshopper’s Song', 'too-narrow'], ['The Ants Go on Vacation', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The song and the snow are parts. The whole story is about working ahead.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Get ready for later, not just for today.', lures: [['Singing is bad.', 'too-narrow'], ['Ants are small.', 'plausible'], ['Winter is fun.', 'opposite']], evidence: [0, 4], kind: 'inferred', explain: 'The ants planned ahead for winter. The grasshopper only thought about today.' },
      { step: 'Sp', prompt: 'What problem does the grasshopper have in winter?', answer: 'He has no food.', lures: [['He has no friends.', 'plausible'], ['He cannot sing.', 'plausible'], ['He is too hot.', 'opposite']], evidence: [2, 3], kind: 'stated', explain: 'In winter the grasshopper was hungry and asked the ants for food.' },
      { step: 'Sp', prompt: 'What time of year is it at the start of the story?', answer: 'Summer', lures: [['Winter', 'word-match'], ['Spring', 'plausible'], ['Fall', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story starts with "All summer."' },
      { step: 'Ch', prompt: 'Which word best describes the ants?', answer: 'Hard-working', lures: [['Lazy', 'other-character'], ['Silly', 'plausible'], ['Sleepy', 'plausible']], evidence: [0], kind: 'inferred', explain: 'The ants worked hard all summer.' },
      { step: 'Ch', prompt: 'Which word best describes the grasshopper in summer?', answer: 'Playful', lures: [['Hard-working', 'other-character'], ['Grumpy', 'plausible'], ['Scared', 'plausible']], evidence: [1], kind: 'inferred', explain: 'He sang and played in the sun.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'The grasshopper will be hungry.', lures: [['The grasshopper will have lots of food.', 'opposite'], ['The ants will be hungry.', 'other-character'], ['The grasshopper will sing in the snow.', 'plausible']], evidence: [0, 1, 2], kind: 'inferred', explain: 'The ants stored food, but the grasshopper did not. Now it is winter.', upTo: 3 },
    ],
  },
  {
    id: 'wind-sun',
    title: 'The North Wind and the Sun',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'The Wind and the Sun argued about who was stronger.',
      'They saw a man walking in a coat.',
      'They agreed that the one who made him take off his coat would win.',
      'The Wind blew hard, but the man only held his coat tighter.',
      'Then the Sun shone softly and warmly on the man.',
      'Soon the man grew hot, and he took off his coat.',
    ],
    questions: [
      { step: '6a', prompt: 'Who argued about being stronger?', answer: 'The Wind and the Sun', lures: [['The man and the Wind', 'other-character'], ['The Sun and the Moon', 'plausible'], ['Two men', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the Wind and the Sun argued.' },
      { step: '6a', prompt: 'What was the man wearing?', answer: 'A coat', lures: [['A hat', 'plausible'], ['A scarf', 'plausible'], ['Boots', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the man was walking in a coat.' },
      { step: '6b', prompt: 'What did the Wind do first?', answer: 'It blew hard.', lures: [['It shone warmly.', 'other-character'], ['It rained.', 'plausible'], ['It went to sleep.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the Wind blew hard.' },
      { step: '6c', prompt: 'Why did the man take off his coat?', answer: 'The Sun made him hot.', lures: [['The Wind blew it off.', 'other-character'], ['It was wet.', 'plausible'], ['He got home.', 'plausible']], evidence: [4, 5], kind: 'stated', explain: 'The Sun shone warmly, the man grew hot, and he took off his coat.' },
      { step: '6c', prompt: 'What happened when the Wind blew?', answer: 'The man held his coat tighter.', lures: [['The coat flew away.', 'opposite'], ['The man fell down.', 'plausible'], ['The man took off his coat.', 'other-character']], evidence: [3], kind: 'stated', explain: 'The story says the man only held his coat tighter.' },
      si('7a', 'The Wind and the Sun argued about who was stronger.', true, [0], 'These are the exact words of the first sentence.'),
      si('7a', 'The Sun won.', false, [2, 5], 'The story never says "the Sun won." We figured it out: the one who got the coat off would win, and the Sun did.'),
      si('7b', 'The man got hot and took off his coat.', true, [5], 'The story says he grew hot and took off his coat. "Got hot" and "grew hot" mean the same.'),
      si('7b', 'The Wind made the man cold.', false, [3], 'The story never says this. We figured it out because he held his coat tighter.'),
      { step: '7c', prompt: 'Why did the man hold his coat tighter?', answer: 'The wind made him cold.', lures: [['He was hot.', 'opposite'], ['He wanted to win.', 'other-character'], ['It was too big.', 'plausible']], evidence: [3], kind: 'inferred', explain: 'The story does not say why. People hold their coats tight when the wind makes them cold.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Gentle Beats Rough', lures: [['A Man in a Coat', 'too-narrow'], ['A Windy Day', 'too-narrow'], ['The Wind Wins', 'opposite']], evidence: [0, 1, 2, 3, 4, 5], kind: 'inferred', explain: 'The Wind did not win. The gentle Sun did.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Being gentle can work better than being rough.', lures: [['Always wear a coat.', 'too-narrow'], ['The wind is strong.', 'word-match'], ['Never argue.', 'plausible']], evidence: [3, 4, 5], kind: 'inferred', explain: 'Blowing hard did not work. Gentle warmth did.' },
      { step: 'Sp', prompt: 'What contest do the Wind and the Sun have?', answer: 'Who can make the man take off his coat', lures: [['Who can blow the hardest', 'too-narrow'], ['Who can shine the brightest', 'plausible'], ['Who can run the fastest', 'plausible']], evidence: [2], kind: 'stated', explain: 'They agreed that the one who made the man take off his coat would win.' },
      { step: 'Sp', prompt: 'How does the contest end?', answer: 'The Sun makes the man take off his coat.', lures: [['The Wind blows the coat away.', 'opposite'], ['The man runs home.', 'plausible'], ['Nobody wins.', 'plausible']], evidence: [4, 5], kind: 'stated', explain: 'The Sun shone warmly, and the man took off his coat.' },
      { step: 'Ch', prompt: 'Which word best describes the Sun?', answer: 'Gentle', lures: [['Rough', 'other-character'], ['Lazy', 'plausible'], ['Angry', 'plausible']], evidence: [4], kind: 'inferred', explain: 'The Sun shone softly and warmly. That is gentle.' },
      { step: 'Ch', prompt: 'What did the Wind and the Sun each want?', answer: 'To show that they were stronger', lures: [['To help the man', 'plausible'], ['To make it rain', 'plausible'], ['To get a new coat', 'word-match']], evidence: [0], kind: 'stated', explain: 'They argued about who was stronger.' },
      { step: 'Pr', prompt: 'If the Wind blows even harder, what will the man most likely do?', answer: 'Hold his coat even tighter', lures: [['Take off his coat', 'opposite'], ['Give his coat to the Wind', 'plausible'], ['Fall asleep', 'plausible']], evidence: [3], kind: 'inferred', explain: 'When the Wind blew hard, the man held his coat tighter. Harder wind will make him hold it tighter still.', upTo: 4 },
    ],
  },
  {
    id: 'tortoise-hare',
    title: 'The Tortoise and the Hare',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A hare laughed at a tortoise for being so slow.',
      'So the tortoise asked him to race.',
      'The hare ran far ahead very quickly.',
      'He was so sure he would win that he lay down for a nap.',
      'The tortoise kept walking, slow and steady, and never stopped.',
      'When the hare woke up, the tortoise was already crossing the finish line.',
    ],
    questions: [
      { step: '6a', prompt: 'Who took a nap during the race?', answer: 'The hare', lures: [['The tortoise', 'other-character'], ['A fox', 'plausible'], ['Nobody', 'opposite']], evidence: [3], kind: 'stated', explain: 'The story says the hare lay down for a nap.' },
      { step: '6a', prompt: 'Who won the race?', answer: 'The tortoise', lures: [['The hare', 'other-character'], ['They tied.', 'plausible'], ['A bird', 'plausible']], evidence: [5], kind: 'stated', explain: 'The tortoise was crossing the finish line when the hare woke up.' },
      { step: '6b', prompt: 'How did the tortoise walk?', answer: 'Slow and steady', lures: [['Fast and wild', 'opposite'], ['In a zigzag', 'plausible'], ['Backward', 'plausible']], evidence: [4], kind: 'stated', explain: 'The story says the tortoise kept walking, slow and steady.' },
      { step: '6c', prompt: 'Why did the hare take a nap?', answer: 'He was sure he would win.', lures: [['He was sick.', 'plausible'], ['It was night.', 'plausible'], ['The tortoise told him to.', 'other-character']], evidence: [3], kind: 'stated', explain: 'The story says he was so sure he would win that he lay down for a nap.' },
      { step: '6c', prompt: 'Why did the tortoise ask the hare to race?', answer: 'The hare laughed at him for being slow.', lures: [['The tortoise was fast.', 'opposite'], ['They were best friends.', 'plausible'], ['There was a prize.', 'plausible']], evidence: [0, 1], kind: 'stated', explain: 'The story says the hare laughed at the tortoise for being slow. So the tortoise asked him to race.' },
      si('7a', 'The hare ran far ahead very quickly.', true, [2], 'These are the exact words in the story.'),
      si('7a', 'The hare felt silly at the end.', false, [5], 'The story never says how the hare felt. We figured it out because he lost after laughing at the tortoise.'),
      si('7b', 'The tortoise did not stop.', true, [4], 'The story says the tortoise never stopped.'),
      si('7b', 'The hare is faster than the tortoise.', false, [0, 2], 'The story never says those words. We figured it out because the hare ran far ahead quickly and called the tortoise slow.'),
      { step: '7c', prompt: 'How did the hare probably feel when he woke up?', answer: 'Surprised', lures: [['Proud', 'opposite'], ['Calm', 'opposite'], ['Sleepy', 'word-match']], evidence: [5], kind: 'inferred', explain: 'The story does not say. He was sure he would win, then saw the tortoise finishing first, so he must have been surprised.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Slow and Steady Wins', lures: [['The Hare’s Nap', 'too-narrow'], ['The Finish Line', 'too-narrow'], ['The Fastest Hare', 'opposite']], evidence: [0, 1, 2, 3, 4, 5], kind: 'inferred', explain: 'The hare was fast but did not win. The story is about steady work winning.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Keep going, and don’t show off.', lures: [['Hares are fast.', 'word-match'], ['Naps are bad.', 'too-narrow'], ['Never race a friend.', 'plausible']], evidence: [3, 4, 5], kind: 'inferred', explain: 'The tortoise kept going. The hare showed off and stopped, and he lost.' },
      { step: 'Sp', prompt: 'What is the problem at the start of the story?', answer: 'The hare laughs at the tortoise for being slow.', lures: [['The tortoise gets lost.', 'plausible'], ['The hare falls asleep.', 'word-match'], ['It starts to rain.', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the hare laughed at the tortoise for being slow.' },
      { step: 'Sp', prompt: 'What does the tortoise do while the hare sleeps?', answer: 'He keeps walking.', lures: [['He takes a nap too.', 'opposite'], ['He goes home.', 'plausible'], ['He wakes the hare.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The tortoise kept walking, slow and steady, and never stopped.' },
      { step: 'Ch', prompt: 'Which words best describe the hare?', answer: 'Too sure of himself', lures: [['Shy and quiet', 'opposite'], ['Kind to friends', 'plausible'], ['Very hungry', 'plausible']], evidence: [0, 3], kind: 'inferred', explain: 'The hare laughed at the tortoise and was so sure he would win that he took a nap.' },
      { step: 'Ch', prompt: 'Which word best describes the tortoise?', answer: 'Steady', lures: [['Lazy', 'opposite'], ['Fast', 'other-character'], ['Mean', 'plausible']], evidence: [4], kind: 'stated', explain: 'The tortoise kept walking, slow and steady.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'The tortoise will walk past the sleeping hare.', lures: [['The hare will win easily.', 'opposite'], ['The tortoise will take a nap too.', 'plausible'], ['The race will stop.', 'plausible']], evidence: [3], kind: 'inferred', explain: 'The hare is asleep, and the tortoise is still walking. The tortoise will catch up.', upTo: 4 },
    ],
  },
  {
    id: 'boy-wolf',
    title: 'The Shepherd Boy and the Wolf',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A shepherd boy watched the sheep near a village.',
      'For fun, he shouted, "Wolf! Wolf!" and the people came running, but there was no wolf.',
      'He played the same trick again, and again the people came for nothing.',
      'Then one evening a real wolf came, and the boy shouted, "Wolf! Wolf!"',
      'This time nobody came, because nobody believed him.',
    ],
    questions: [
      { step: '6a', prompt: 'What did the boy watch?', answer: 'The sheep', lures: [['The cows', 'plausible'], ['The wolf', 'word-match'], ['The village', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says he watched the sheep.' },
      { step: '6a', prompt: 'What did the boy shout?', answer: '"Wolf! Wolf!"', lures: [['"Help! Fire!"', 'plausible'], ['"Come and play!"', 'plausible'], ['"Sheep! Sheep!"', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says he shouted, "Wolf! Wolf!"' },
      { step: '6b', prompt: 'When did the real wolf come?', answer: 'One evening', lures: [['In the morning', 'plausible'], ['The first time he shouted', 'opposite'], ['At lunch', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says one evening a real wolf came.' },
      { step: '6c', prompt: 'Why did the boy shout "Wolf!" the first time?', answer: 'For fun', lures: [['He saw a wolf.', 'reported'], ['He was lost.', 'plausible'], ['He was hungry.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he did it for fun, and there was no wolf.' },
      { step: '6c', prompt: 'Why did nobody come the last time?', answer: 'Nobody believed him.', lures: [['They were asleep.', 'plausible'], ['They did not hear him.', 'plausible'], ['They were scared of wolves.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The last sentence says nobody came because nobody believed him.' },
      si('7a', 'This time nobody came.', true, [4], 'These are words from the last sentence.'),
      si('7a', 'The people wanted to help the boy.', false, [1], 'The story never says "help." We figured it out because they came running when he shouted.'),
      si('7b', 'There was no wolf the first time.', true, [1], 'The story says there was no wolf.'),
      si('7b', 'The boy was telling a lie at first.', false, [1], 'The story never uses the word "lie." We figured it out because he shouted "Wolf!" when there was no wolf.'),
      { step: '7c', prompt: 'How did the boy most likely feel when nobody came?', answer: 'Scared', lures: [['Happy', 'opposite'], ['Proud', 'opposite'], ['Bored', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'A real wolf came and no one helped, so he would feel scared.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Nobody Believes a Liar', lures: [['Sheep Near a Village', 'too-narrow'], ['One Evening', 'too-narrow'], ['The Boy Who Caught a Wolf', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The whole story is about why nobody believed him at the end.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'If you tell lies, people won’t believe you when you tell the truth.', lures: [['Wolves eat sheep.', 'word-match'], ['Always shout for help.', 'plausible'], ['Villages are safe.', 'opposite']], evidence: [2, 3, 4], kind: 'inferred', explain: 'He lied twice, so when he told the truth, nobody believed him.' },
      { step: 'Sp', prompt: 'What is the boy’s problem at the end?', answer: 'A real wolf comes, and nobody helps.', lures: [['The sheep run away.', 'plausible'], ['He loses his way home.', 'plausible'], ['The people come too fast.', 'opposite']], evidence: [3, 4], kind: 'stated', explain: 'A real wolf came, and this time nobody came.' },
      { step: 'Sp', prompt: 'Where does the story happen?', answer: 'Near a village', lures: [['In a big city', 'plausible'], ['On a boat', 'plausible'], ['At a school', 'plausible']], evidence: [0], kind: 'stated', explain: 'The boy watched the sheep near a village.' },
      { step: 'Ch', prompt: 'Which word best describes the boy?', answer: 'Tricky', lures: [['Honest', 'opposite'], ['Shy', 'plausible'], ['Sleepy', 'plausible']], evidence: [1, 2], kind: 'inferred', explain: 'He played the same trick on the people twice.' },
      { step: 'Ch', prompt: 'Why did the boy shout "Wolf!" the last time?', answer: 'He really needed help.', lures: [['He wanted to play a trick.', 'reported'], ['He was bored.', 'plausible'], ['He wanted to sing.', 'plausible']], evidence: [3], kind: 'inferred', explain: 'This time a real wolf came, so he really needed help.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'Nobody will come to help.', lures: [['Everyone will come running.', 'opposite'], ['The wolf will run away.', 'plausible'], ['The people will laugh and clap.', 'plausible']], evidence: [1, 2], kind: 'inferred', explain: 'The boy tricked the people twice, so they will not believe him now.', upTo: 4 },
    ],
  },
  {
    id: 'fox-stork',
    title: 'The Fox and the Stork',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A fox asked a stork to come to dinner.',
      'For a joke, the fox served soup in a flat dish.',
      'The fox lapped it up easily.',
      'But the stork could only wet the tip of her long beak.',
      'The next day, the stork asked the fox to dinner.',
      'She served the food in a tall jar with a narrow neck.',
      'The stork ate easily with her long beak.',
      'But the fox could only lick the outside of the jar.',
    ],
    questions: [
      { step: '6a', prompt: 'Who asked the stork to dinner?', answer: 'The fox', lures: [['A crow', 'plausible'], ['The stork’s mother', 'plausible'], ['A wolf', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a fox asked a stork to come to dinner.' },
      { step: '6a', prompt: 'What did the fox serve the soup in?', answer: 'A flat dish', lures: [['A tall jar', 'other-character'], ['A cup', 'plausible'], ['A bowl', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the fox served soup in a flat dish.' },
      { step: '6b', prompt: 'What happened the next day?', answer: 'The stork asked the fox to dinner.', lures: [['The fox asked the stork again.', 'other-character'], ['They went for a walk.', 'plausible'], ['The stork flew away.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The story says the next day, the stork asked the fox to dinner.' },
      { step: '6c', prompt: 'Why couldn’t the stork eat the soup?', answer: 'The dish was too flat for her long beak.', lures: [['She did not like soup.', 'plausible'], ['The soup was hot.', 'plausible'], ['The fox took it away.', 'plausible']], evidence: [1, 3], kind: 'stated', explain: 'The soup was in a flat dish, and she could only wet the tip of her long beak.' },
      { step: '6c', prompt: 'Why couldn’t the fox eat at the stork’s dinner?', answer: 'The jar had a narrow neck.', lures: [['He was not hungry.', 'opposite'], ['The food was cold.', 'plausible'], ['The stork ate it all first.', 'plausible']], evidence: [5, 7], kind: 'stated', explain: 'The food was in a tall jar with a narrow neck, so he could only lick the outside.' },
      si('7a', 'The fox served soup in a flat dish.', true, [1], 'The story says this.'),
      si('7a', 'The stork paid the fox back for his trick.', false, [4, 5, 6, 7], 'The story never says "paid back." We figured it out because she did the same kind of trick to him.'),
      si('7b', 'The stork has a long beak.', true, [3], 'The story talks about the tip of her long beak.'),
      si('7b', 'The fox was hungry when he went home.', false, [7], 'The story never says this. We figured it out because he could only lick the outside of the jar.'),
      { step: '7c', prompt: 'Why did the stork use a tall jar?', answer: 'To give the fox a taste of his own trick', lures: [['Jars keep food warm.', 'plausible'], ['She had no dishes.', 'plausible'], ['The fox asked for a jar.', 'plausible']], evidence: [1, 4, 5, 6, 7], kind: 'inferred', explain: 'The story does not say why, but the fox had tricked her with a flat dish, so she tricked him back.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'A Trick Comes Back', lures: [['Soup for Dinner', 'too-narrow'], ['The Tall Jar', 'too-narrow'], ['Best Friends Share Dinner', 'opposite']], evidence: [0, 1, 2, 3, 4, 5, 6, 7], kind: 'inferred', explain: 'The soup and the jar are parts. The big idea is the trick coming back to the fox.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Treat others the way you want to be treated.', lures: [['Storks like jars.', 'word-match'], ['Never eat soup.', 'too-narrow'], ['Foxes are always hungry.', 'plausible']], evidence: [1, 4, 5, 6, 7], kind: 'inferred', explain: 'The fox played a mean trick and got the same trick back.' },
      { step: 'Sp', prompt: 'How many dinners are in the story?', answer: 'Two', lures: [['One', 'plausible'], ['Three', 'plausible'], ['Four', 'plausible']], evidence: [0, 4], kind: 'stated', explain: 'The fox has the stork to dinner, and the next day the stork has the fox.' },
      { step: 'Sp', prompt: 'What happens at the end of the story?', answer: 'The fox cannot get the stork’s food.', lures: [['The fox and the stork share soup.', 'plausible'], ['The stork cannot eat the soup.', 'word-match'], ['The fox gives the stork a jar.', 'plausible']], evidence: [7], kind: 'stated', explain: 'At the end, the fox could only lick the outside of the jar.' },
      { step: 'Ch', prompt: 'Which word best describes the fox in this story?', answer: 'Tricky', lures: [['Kind', 'opposite'], ['Shy', 'plausible'], ['Sleepy', 'plausible']], evidence: [1], kind: 'inferred', explain: 'The fox served soup in a flat dish for a joke, knowing the stork could not eat it.' },
      { step: 'Ch', prompt: 'What did the stork want the fox to learn?', answer: 'How it feels to be tricked', lures: [['How to cook soup', 'plausible'], ['How to fly', 'plausible'], ['How to use a jar', 'word-match']], evidence: [5, 6, 7], kind: 'inferred', explain: 'The stork tricked the fox the same way he tricked her.' },
      { step: 'Pr', prompt: 'What will the stork most likely do next?', answer: 'Play a trick back on the fox', lures: [['Give the fox a present', 'opposite'], ['Never eat again', 'plausible'], ['Ask the fox for more soup', 'plausible']], evidence: [1, 3], kind: 'inferred', explain: 'The fox played a trick on the stork, so she may play one back.', upTo: 4 },
    ],
  },
  {
    id: 'golden-goose',
    title: 'The Goose and the Golden Egg',
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A farmer had a goose that laid one golden egg every day.',
      'The farmer sold the eggs and became rich.',
      'But he wanted to get rich even faster.',
      'He thought she was full of gold, so he got rid of her to get it.',
      'But there was no gold, and now there would be no more golden eggs.',
    ],
    questions: [
      { step: '6a', prompt: 'What did the goose lay?', answer: 'A golden egg', lures: [['A white egg', 'plausible'], ['A gold coin', 'word-match'], ['Two eggs', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says the goose laid one golden egg every day.' },
      { step: '6a', prompt: 'Who owned the goose?', answer: 'A farmer', lures: [['A king', 'plausible'], ['A baker', 'plausible'], ['A fox', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a farmer had a goose.' },
      { step: '6b', prompt: 'How often did the goose lay a golden egg?', answer: 'Every day', lures: [['Once a year', 'plausible'], ['Every week', 'plausible'], ['Only once', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says she laid one golden egg every day.' },
      { step: '6c', prompt: 'Why did the farmer get rid of the goose?', answer: 'He thought she was full of gold.', lures: [['She was sick.', 'plausible'], ['He was hungry.', 'plausible'], ['She stopped laying eggs.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says he thought the goose must be full of gold.' },
      { step: '6c', prompt: 'How did the farmer become rich?', answer: 'He sold the golden eggs.', lures: [['He found gold in the goose.', 'reported'], ['He sold the goose.', 'plausible'], ['He grew a big farm.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the farmer sold the eggs and became rich.' },
      si('7a', 'The farmer sold the eggs and became rich.', true, [1], 'These are the exact words in the story.'),
      si('7a', 'The farmer’s plan did not work.', false, [3, 4], 'The story never says this. We figured it out: he wanted gold, but there was none, and now there are no more eggs.'),
      si('7b', 'The farmer wanted to be rich even faster.', true, [2], 'The story says he wanted to get rich even faster. Only one word is different.'),
      si('7b', 'The farmer was greedy.', false, [2, 3], 'The story never uses the word "greedy." We figured it out because he was already rich and still wanted more, faster.'),
      { step: '7c', prompt: 'Why will there be no more golden eggs?', answer: 'The farmer got rid of the goose that laid them.', lures: [['The goose ran away.', 'plausible'], ['The goose got sick.', 'plausible'], ['All the gold was used up.', 'word-match']], evidence: [3, 4], kind: 'inferred', explain: 'The story does not spell it out, but once he got rid of the goose, there was no one left to lay golden eggs.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Wanting Too Much, Too Fast', lures: [['A Farmer Sells Eggs', 'too-narrow'], ['One Egg a Day', 'too-narrow'], ['The Farmer Finds Gold', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'He never found gold inside. The story is about how wanting more, faster, cost him everything.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Be happy with what you have, or you may lose it all.', lures: [['Geese are made of gold.', 'reported'], ['Farmers are rich.', 'word-match'], ['Eat an egg every day.', 'plausible']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The farmer already had a golden egg every day, but he wanted more and lost everything.' },
      { step: 'Sp', prompt: 'What is the farmer’s problem at the end?', answer: 'There are no more golden eggs.', lures: [['The eggs are too heavy.', 'plausible'], ['He has too much gold.', 'opposite'], ['The goose runs away.', 'plausible']], evidence: [4], kind: 'stated', explain: 'Now there would be no more golden eggs.' },
      { step: 'Sp', prompt: 'What happens at the beginning of the story?', answer: 'The goose lays a golden egg every day.', lures: [['The farmer gets rid of the goose.', 'word-match'], ['The farmer buys a goose.', 'plausible'], ['The goose flies away.', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story begins with a goose that laid one golden egg every day.' },
      { step: 'Ch', prompt: 'Which word best describes the farmer?', answer: 'Greedy', lures: [['Patient', 'opposite'], ['Kind', 'plausible'], ['Lazy', 'plausible']], evidence: [2, 3], kind: 'inferred', explain: 'He was already rich but still wanted more, faster.' },
      { step: 'Ch', prompt: 'What did the farmer want?', answer: 'To get rich faster', lures: [['To have a pet', 'plausible'], ['To plant a garden', 'plausible'], ['To eat the eggs', 'plausible']], evidence: [2], kind: 'stated', explain: 'He wanted to get rich even faster.' },
      { step: 'Pr', prompt: 'What will the farmer most likely do next?', answer: 'Try to get all the gold at once', lures: [['Give the goose away for free', 'plausible'], ['Stop wanting money', 'opposite'], ['Plant a garden', 'plausible']], evidence: [2], kind: 'inferred', explain: 'He wants to get rich faster, so he will try to get all the gold at once.', upTo: 3 },
    ],
  },

  // ---------- In the 1919 book's own words ----------
  // These passed the grade gate on their original wording (Flesch-Kincaid 4.5 or under,
  // no sentence over 18 words after a light edit, no archaic words) and are shown as
  // written, apart from the edits listed. They carry fewer question kinds than the
  // retellings: details, why, title, lesson, story parts, character and prediction.
  {
    id: 'ant-dove',
    title: 'The Ant and the Dove',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A Dove saw an Ant fall into a brook.',
      'The Ant struggled in vain to reach the bank.',
      'In pity, the Dove dropped a blade of straw close beside it.',
      'Clinging to the straw, the Ant floated safely to shore.',
      'Soon after, the Ant saw a man getting ready to kill the Dove with a stone.',
      'But just as he cast the stone, the Ant stung him in the heel.',
      'The pain made him miss his aim, and the startled Dove flew to safety in a distant wood.',
    ],
    edits: [
      'Split "The Ant struggled in vain to reach the bank, and in pity, the Dove dropped..." into two sentences.',
      'Cut the aside "like a shipwrecked sailor to a broken spar."',
      'Split the last sentence at "so that the pain made him miss his aim" ("so that" dropped).',
      NO_MORAL,
    ],
    questions: [
      { step: '6a', prompt: 'What did the Dove drop for the Ant?', answer: 'A blade of straw', lures: [['A leaf', 'plausible'], ['A stone', 'word-match'], ['A stick', 'plausible']], evidence: [2], kind: 'stated', explain: 'The Dove dropped a blade of straw close beside the Ant.' },
      { step: '6a', prompt: 'Where did the Ant fall?', answer: 'Into a brook', lures: [['Into a hole', 'plausible'], ['Into a nest', 'plausible'], ['Into the woods', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says the Ant fell into a brook.' },
      { step: '6c', prompt: 'Why did the man miss the Dove?', answer: 'The Ant stung his heel.', lures: [['The Dove flew too fast.', 'plausible'], ['The stone was too heavy.', 'plausible'], ['The Ant shouted at him.', 'plausible']], evidence: [5, 6], kind: 'stated', explain: 'The Ant stung him in the heel, and the pain made him miss.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'A Kindness Paid Back', lures: [['An Ant Falls in a Brook', 'too-narrow'], ['A Man Throws a Stone', 'too-narrow'], ['The Lion and the Mouse', 'plausible']], evidence: [0, 1, 2, 3, 4, 5, 6], kind: 'inferred', explain: 'The Dove helped the Ant, and then the Ant helped the Dove. The brook and the stone are only parts.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'A kindness is never wasted.', lures: [['Ants are better than doves.', 'plausible'], ['Never go near a brook.', 'too-narrow'], ['Stones are dangerous.', 'word-match']], evidence: [2, 5], kind: 'inferred', explain: 'The Dove was kind to the Ant, and later that kindness saved the Dove.' },
      { step: 'Sp', prompt: 'What is the Ant’s problem at the start?', answer: 'It cannot get out of the brook.', lures: [['It cannot find food.', 'plausible'], ['A man wants to hurt it.', 'other-character'], ['It is lost in the woods.', 'plausible']], evidence: [0, 1], kind: 'stated', explain: 'The Ant fell into a brook and could not reach the bank.' },
      { step: 'Ch', prompt: 'Which word best describes the Dove?', answer: 'Kind', lures: [['Mean', 'opposite'], ['Lazy', 'plausible'], ['Silly', 'plausible']], evidence: [2], kind: 'inferred', explain: 'The Dove felt pity and dropped the straw to help the Ant.' },
      { step: 'Pr', prompt: 'What will the Ant most likely do?', answer: 'Help the Dove get away', lures: [['Run away and hide', 'plausible'], ['Help the man', 'opposite'], ['Go to sleep', 'plausible']], evidence: [2, 4], kind: 'inferred', explain: 'The Dove saved the Ant. Now the Dove is in danger, so the Ant will try to help.', upTo: 5 },
    ],
  },
  {
    id: 'young-crab',
    title: 'The Young Crab and His Mother',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      '"Why in the world do you walk sideways like that?" said a Mother Crab to her son.',
      '"You should always walk straight forward with your toes turned out."',
      '"Show me how to walk, mother dear," answered the little Crab obediently, "I want to learn."',
      'So the old Crab tried and tried to walk straight forward.',
      'But she could walk sideways only, like her son.',
      'And when she wanted to turn her toes out she tripped and fell on her nose.',
    ],
    edits: ['Italics on the second "tried" not shown.', NO_MORAL],
    questions: [
      { step: '6a', prompt: 'How did the young Crab walk?', answer: 'Sideways', lures: [['Straight forward', 'opposite'], ['Backward', 'plausible'], ['On his toes', 'word-match']], evidence: [0], kind: 'stated', explain: 'His mother asked why he walked sideways.' },
      { step: '6a', prompt: 'What did the young Crab ask his mother to do?', answer: 'Show him how to walk', lures: [['Turn her toes out', 'word-match'], ['Find him some food', 'plausible'], ['Leave him alone', 'opposite']], evidence: [2], kind: 'stated', explain: 'He said, "Show me how to walk, mother dear."' },
      { step: '6c', prompt: 'Why did the mother fall on her nose?', answer: 'She tried to turn her toes out.', lures: [['Her son pushed her.', 'plausible'], ['She was very sleepy.', 'plausible'], ['The sand was wet.', 'plausible']], evidence: [5], kind: 'stated', explain: 'When she wanted to turn her toes out, she tripped and fell on her nose.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Show, Don’t Just Tell', lures: [['A Crab Falls Down', 'too-narrow'], ['Toes Turned Out', 'too-narrow'], ['The Tortoise and the Hare', 'plausible']], evidence: [0, 1, 2, 3, 4, 5], kind: 'inferred', explain: 'The mother told her son how to walk but could not do it herself. Falling down is only one part.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Don’t tell others what to do if you can’t do it yourself.', lures: [['Crabs walk the best.', 'plausible'], ['Always walk straight forward.', 'reported'], ['Never try new things.', 'plausible']], evidence: [1, 4], kind: 'inferred', explain: 'The mother told her son to walk straight, but she could only walk sideways too.' },
      { step: 'Sp', prompt: 'What is the problem in this story?', answer: 'The mother can’t walk the way she tells her son to.', lures: [['The son is lost.', 'plausible'], ['The crabs have no food.', 'plausible'], ['The son won’t listen.', 'opposite']], evidence: [1, 4], kind: 'inferred', explain: 'She said to walk straight forward, but she could walk sideways only.' },
      { step: 'Ch', prompt: 'Which words best describe the young Crab?', answer: 'Willing to learn', lures: [['Rude to his mother', 'opposite'], ['Lazy', 'plausible'], ['Sleepy', 'plausible']], evidence: [2], kind: 'inferred', explain: 'He answered obediently and said, "I want to learn."' },
      { step: 'Pr', prompt: 'What will most likely happen when the mother tries to show him?', answer: 'She will find she can’t walk straight either.', lures: [['She will walk straight with no trouble.', 'opposite'], ['Her son will run away.', 'plausible'], ['She will swim off.', 'plausible']], evidence: [0, 1], kind: 'inferred', explain: 'She is a crab too, and crabs walk sideways, like her son.', upTo: 3 },
    ],
  },
  {
    id: 'goatherd-goat',
    title: 'The Goatherd and the Goat',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A Goat strayed away from the flock, tempted by a patch of clover.',
      'The Goatherd tried to call it back, but in vain.',
      'It would not obey him.',
      'Then he picked up a stone and threw it, breaking the Goat’s horn.',
      'The Goatherd was frightened.',
      '"Do not tell the master," he begged the Goat.',
      '"No," said the Goat, "that broken horn can speak for itself!"',
    ],
    edits: [NO_MORAL],
    questions: [
      { step: '6a', prompt: 'What made the Goat wander away?', answer: 'A patch of clover', lures: [['A loud noise', 'plausible'], ['A stone', 'word-match'], ['Another goat', 'plausible']], evidence: [0], kind: 'stated', explain: 'The Goat was tempted by a patch of clover.' },
      { step: '6a', prompt: 'What did the Goatherd throw?', answer: 'A stone', lures: [['A stick', 'plausible'], ['A ball', 'plausible'], ['Some clover', 'word-match']], evidence: [3], kind: 'stated', explain: 'He picked up a stone and threw it.' },
      { step: '6c', prompt: 'Why was the Goatherd frightened?', answer: 'He had broken the Goat’s horn.', lures: [['The Goat ran away for good.', 'plausible'], ['A wolf came.', 'plausible'], ['He lost the flock.', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The stone broke the Goat’s horn, and then the Goatherd was frightened.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'You Can’t Hide What You Did', lures: [['A Patch of Clover', 'too-narrow'], ['The Goat Who Ran Away', 'too-narrow'], ['The Fox and the Stork', 'plausible']], evidence: [0, 1, 2, 3, 4, 5, 6], kind: 'inferred', explain: 'The Goatherd wanted to hide what he did, but the broken horn showed it.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'You can’t hide a bad thing you did.', lures: [['Goats love clover.', 'word-match'], ['Never throw stones at a tree.', 'plausible'], ['Always run away from the flock.', 'plausible']], evidence: [6], kind: 'inferred', explain: 'The Goat says the broken horn can speak for itself. Everyone will see it.' },
      { step: 'Sp', prompt: 'What problem does the Goatherd have after he throws the stone?', answer: 'The Goat’s horn is broken, and the master will see it.', lures: [['The Goat eats all the clover.', 'plausible'], ['The stone is lost.', 'plausible'], ['The master gives him a prize.', 'opposite']], evidence: [3, 6], kind: 'inferred', explain: 'The horn is broken, and as the Goat says, it can speak for itself.' },
      { step: 'Ch', prompt: 'Why did the Goatherd beg the Goat not to tell?', answer: 'He did not want to get in trouble.', lures: [['He wanted the Goat to sing.', 'plausible'], ['He was looking for clover.', 'word-match'], ['He wanted a new horn.', 'plausible']], evidence: [4, 5], kind: 'inferred', explain: 'He was frightened of what the master would do.' },
      { step: 'Pr', prompt: 'What will the Goatherd most likely do next?', answer: 'Try to hide what he did', lures: [['Tell the master right away', 'opposite'], ['Throw another stone', 'plausible'], ['Go to sleep', 'plausible']], evidence: [4], kind: 'inferred', explain: 'He is frightened, so he will most likely try to keep it secret.', upTo: 5 },
    ],
  },
  {
    id: 'dog-oyster',
    title: 'The Dog and the Oyster',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'There was once a Dog who was very fond of eggs.',
      'He visited the hen house very often.',
      'At last he got so greedy that he would swallow the eggs whole.',
      'One day the Dog wandered down to the seashore.',
      'There he spied an Oyster.',
      'In a twinkling the Oyster was resting in the Dog’s stomach, shell and all.',
      'It pained the Dog a good deal, as you can guess.',
      '"I’ve learned that all round things are not eggs," he said groaning.',
    ],
    edits: ['Split "He visited the hen house very often and at last got so greedy..." into two sentences ("he" added).', NO_MORAL],
    questions: [
      { step: '6a', prompt: 'What food did the Dog love?', answer: 'Eggs', lures: [['Oysters', 'word-match'], ['Bones', 'plausible'], ['Fish', 'plausible']], evidence: [0], kind: 'stated', explain: 'The Dog was very fond of eggs.' },
      { step: '6a', prompt: 'Where did the Dog find the Oyster?', answer: 'At the seashore', lures: [['In the hen house', 'word-match'], ['In a tree', 'plausible'], ['In his bowl', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'He wandered down to the seashore, and there he spied an Oyster.' },
      { step: '6c', prompt: 'Why did the Dog’s stomach hurt?', answer: 'He swallowed an oyster, shell and all.', lures: [['He ate too many eggs.', 'word-match'], ['He ran too fast.', 'plausible'], ['He drank sea water.', 'plausible']], evidence: [5, 6], kind: 'stated', explain: 'The Oyster went into his stomach, shell and all, and it pained him.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Look Before You Gulp', lures: [['A Trip to the Seashore', 'too-narrow'], ['The Hen House', 'too-narrow'], ['The Crow and the Pitcher', 'plausible']], evidence: [0, 1, 2, 3, 4, 5, 6, 7], kind: 'inferred', explain: 'The Dog gulped without looking and got hurt. The seashore and hen house are only parts.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'If you rush, you can make a painful mistake.', lures: [['Oysters taste like eggs.', 'plausible'], ['Dogs should eat eggs.', 'word-match'], ['Never go to the seashore.', 'too-narrow']], evidence: [2, 5, 6], kind: 'inferred', explain: 'He swallowed without looking, and it hurt him.' },
      { step: 'Sp', prompt: 'What happens at the end of the story?', answer: 'The Dog learns that not all round things are eggs.', lures: [['The Dog finds more eggs.', 'plausible'], ['The Dog eats a fish.', 'plausible'], ['The Oyster swims away.', 'plausible']], evidence: [7], kind: 'stated', explain: 'At the end, he says he has learned that all round things are not eggs.' },
      { step: 'Ch', prompt: 'Which word best describes the Dog?', answer: 'Greedy', lures: [['Careful', 'opposite'], ['Shy', 'plausible'], ['Kind', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says he got so greedy that he swallowed eggs whole.' },
      { step: 'Pr', prompt: 'What will the Dog most likely do?', answer: 'Swallow the oyster whole', lures: [['Leave it alone', 'opposite'], ['Give it to a hen', 'plausible'], ['Bury it in the sand', 'plausible']], evidence: [2, 4], kind: 'inferred', explain: 'He swallows round things whole, so he will most likely swallow the oyster too.', upTo: 5 },
    ],
  },
  {
    id: 'gnat-bull',
    title: 'The Gnat and the Bull',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A Gnat flew over the meadow with much buzzing for so small a creature.',
      'He settled on the tip of one of the horns of a Bull.',
      'After he had rested a short time, he made ready to fly away.',
      'But before he left he begged the Bull’s pardon for having used his horn for a resting place.',
      '"You must be very glad to have me go now," he said.',
      '"It’s all the same to me," replied the Bull.',
      '"I did not even know you were there."',
    ],
    edits: ['Split the first sentence at "and settled on the tip" ("He" added).', NO_MORAL],
    questions: [
      { step: '6a', prompt: 'Where did the Gnat rest?', answer: 'On the Bull’s horn', lures: [['On a flower', 'plausible'], ['On the Bull’s back', 'plausible'], ['In the meadow grass', 'word-match']], evidence: [1], kind: 'stated', explain: 'He settled on the tip of one of the Bull’s horns.' },
      { step: '6a', prompt: 'What did the Gnat do before he left?', answer: 'He said sorry for using the horn.', lures: [['He bit the Bull.', 'plausible'], ['He sang a song.', 'plausible'], ['He ate some grass.', 'plausible']], evidence: [3], kind: 'stated', explain: 'He begged the Bull’s pardon, which means he said sorry.' },
      { step: '6c', prompt: 'Why didn’t the Bull care when the Gnat left?', answer: 'He did not even know the Gnat was there.', lures: [['He was glad the Gnat left.', 'reported'], ['He was asleep.', 'plausible'], ['He liked the buzzing.', 'plausible']], evidence: [6], kind: 'stated', explain: 'The Bull said, "I did not even know you were there."' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Not as Big as He Thought', lures: [['A Bull in a Meadow', 'too-narrow'], ['A Gnat Takes a Rest', 'too-narrow'], ['The Lion and the Mouse', 'plausible']], evidence: [0, 1, 2, 3, 4, 5, 6], kind: 'inferred', explain: 'The Gnat thought he mattered a lot, but the Bull never noticed him.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'We may matter less to others than we think.', lures: [['Bulls are very kind.', 'plausible'], ['Never rest on a horn.', 'too-narrow'], ['Gnats are loud.', 'word-match']], evidence: [4, 6], kind: 'inferred', explain: 'The Gnat thought the Bull would be glad he left, but the Bull had not even noticed him.' },
      { step: 'Sp', prompt: 'Where does the story happen?', answer: 'In a meadow', lures: [['In a barn', 'plausible'], ['By the sea', 'plausible'], ['In a forest', 'plausible']], evidence: [0], kind: 'stated', explain: 'The Gnat flew over the meadow.' },
      { step: 'Ch', prompt: 'Which words best describe the Gnat?', answer: 'Thinks he is very important', lures: [['Shy and quiet', 'opposite'], ['Very hungry', 'plausible'], ['Mean to the Bull', 'plausible']], evidence: [0, 4], kind: 'inferred', explain: 'He made a lot of buzzing and thought the Bull would be glad to see him go.' },
      { step: 'Pr', prompt: 'How will the Bull most likely answer?', answer: 'He will say he did not notice the Gnat.', lures: [['He will thank the Gnat for leaving.', 'reported'], ['He will ask the Gnat to stay forever.', 'plausible'], ['He will chase the Gnat away.', 'plausible']], evidence: [0, 1], kind: 'inferred', explain: 'A tiny gnat on the tip of a big bull’s horn is easy not to notice.', upTo: 5 },
    ],
  },
  {
    id: 'travelers-sea',
    title: 'The Travelers and the Sea',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'Two Travelers were walking along the seashore.',
      'Far out they saw something riding on the waves.',
      '"Look," said one, "a great ship rides in from distant lands, bearing rich treasures!"',
      'The object they saw came ever nearer the shore.',
      '"No," said the other, "that is not a treasure ship.',
      'That is some fisherman’s boat, with the day’s catch of tasty fish."',
      'Still nearer came the object.',
      'The waves washed it up on shore.',
      '"It is a chest of gold lost from some wreck," they cried.',
      'Both Travelers rushed to the beach, but there they found nothing but a water-soaked log.',
    ],
    edits: ['"skiff" changed to "boat".', '"savoury" changed to "tasty".', NO_MORAL],
    questions: [
      { step: '6a', prompt: 'Where were the Travelers walking?', answer: 'Along the seashore', lures: [['Through a forest', 'plausible'], ['On a ship', 'word-match'], ['In a town', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says they were walking along the seashore.' },
      { step: '6a', prompt: 'What did they find in the end?', answer: 'A water-soaked log', lures: [['A chest of gold', 'reported'], ['A fishing boat', 'reported'], ['A great ship', 'reported']], evidence: [9], kind: 'stated', explain: 'They found nothing but a water-soaked log. The other things were only guesses.' },
      { step: '6c', prompt: 'Why did the Travelers rush to the beach?', answer: 'They thought it was a chest of gold.', lures: [['They wanted to swim.', 'plausible'], ['A fisherman called them.', 'plausible'], ['It started to rain.', 'plausible']], evidence: [8, 9], kind: 'stated', explain: 'They cried that it was a chest of gold, and both rushed to the beach.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Hoping Too Much', lures: [['A Walk by the Sea', 'too-narrow'], ['A Fisherman’s Boat', 'word-match'], ['The Ants and the Grasshopper', 'plausible']], evidence: [2, 5, 8, 9], kind: 'inferred', explain: 'Each time, they hoped it was something great, and it was only a log.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Don’t let what you hope for fool you.', lures: [['Logs float in the sea.', 'too-narrow'], ['Always look for gold.', 'plausible'], ['Never walk by the sea.', 'plausible']], evidence: [2, 8, 9], kind: 'inferred', explain: 'They hoped for treasure, but it was only a log.' },
      { step: 'Sp', prompt: 'How does the story end?', answer: 'The Travelers find only a log.', lures: [['They find a treasure ship.', 'opposite'], ['They catch some fish.', 'plausible'], ['They go home rich.', 'opposite']], evidence: [9], kind: 'stated', explain: 'In the end, they found nothing but a water-soaked log.' },
      { step: 'Ch', prompt: 'What did the Travelers hope to find?', answer: 'Treasure', lures: [['A friend', 'plausible'], ['Seashells', 'plausible'], ['A log', 'word-match']], evidence: [2, 8], kind: 'inferred', explain: 'They hoped it was a ship with treasure, and then a chest of gold.' },
    ],
  },
  {
    id: 'peacock-crane',
    title: 'The Peacock and the Crane',
    source: ORIGINAL,
    sourceUrl: SOURCE_URL,
    sentences: [
      'A Peacock, puffed up with pride, met a Crane one day.',
      'To impress him, he spread his beautiful tail in the Sun.',
      '"Look," he said.',
      '"What do you have to compare with this?',
      'I am dressed in all the colors of the rainbow, while your feathers are gray as dust!"',
      'The Crane spread his broad wings and flew up toward the sun.',
      '"Follow me if you can," he said.',
      'But the Peacock stood where he was among the birds of the barnyard.',
      'The Crane soared far up into the blue sky.',
    ],
    edits: [
      'Split the first sentence at "and to impress him spread his gorgeous tail".',
      '"vanity" changed to "pride"; "gorgeous" to "beautiful"; "glory" to "colors".',
      '"What have you to compare with this?" changed to "What do you have to compare with this?"',
      'Split the last sentence at "while the Crane soared"; "in freedom" cut.',
      NO_MORAL,
    ],
    questions: [
      { step: '6a', prompt: 'What did the Peacock show the Crane?', answer: 'His beautiful tail', lures: [['His broad wings', 'other-character'], ['His nest', 'plausible'], ['A rainbow', 'word-match']], evidence: [1], kind: 'stated', explain: 'He spread his beautiful tail in the Sun.' },
      { step: '6a', prompt: 'Where did the Crane fly?', answer: 'Up into the blue sky', lures: [['Into the barnyard', 'word-match'], ['Into a tree', 'plausible'], ['Down to a pond', 'plausible']], evidence: [5, 8], kind: 'stated', explain: 'The Crane soared far up into the blue sky.' },
      { step: '6c', prompt: 'Why did the Peacock spread his tail?', answer: 'He wanted to impress the Crane.', lures: [['He was cold.', 'plausible'], ['He wanted to fly.', 'plausible'], ['The Crane asked to see it.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he did it to impress the Crane.' },
      { step: '8a', prompt: 'Which is the best title for this story?', answer: 'Pretty Is Not Everything', lures: [['Gray as Dust', 'too-narrow'], ['A Day in the Barnyard', 'too-narrow'], ['The Dog and His Reflection', 'plausible']], evidence: [4, 7, 8], kind: 'inferred', explain: 'The Peacock had the prettier tail, but the Crane could fly high.' },
      { step: '8b', prompt: 'What lesson does this story teach?', answer: 'Being able to do something matters more than looking nice.', lures: [['Peacocks are the best birds.', 'reported'], ['Never fly near the sun.', 'plausible'], ['Gray feathers are ugly.', 'reported']], evidence: [4, 7, 8], kind: 'inferred', explain: 'The Peacock showed off his looks, but the plain Crane could fly up into the sky.' },
      { step: 'Sp', prompt: 'What happens at the end?', answer: 'The Crane flies high while the Peacock stays on the ground.', lures: [['The Peacock flies higher.', 'opposite'], ['The birds become friends.', 'plausible'], ['The Crane hides in the barnyard.', 'other-character']], evidence: [7, 8], kind: 'stated', explain: 'The Peacock stood among the barnyard birds, and the Crane soared into the sky.' },
      { step: 'Ch', prompt: 'Which word best describes the Peacock?', answer: 'Proud', lures: [['Shy', 'opposite'], ['Kind', 'plausible'], ['Sleepy', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says he was puffed up with pride.' },
      { step: 'Pr', prompt: 'What will most likely happen next?', answer: 'The Peacock won’t be able to follow.', lures: [['The Peacock will fly higher.', 'opposite'], ['The Crane will fall down.', 'plausible'], ['They will both sit down.', 'plausible']], evidence: [5, 6], kind: 'inferred', explain: 'The Crane flew up with broad wings. A peacock in the barnyard can’t fly that high.', upTo: 7 },
    ],
  },
];
