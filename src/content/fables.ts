// Levels 7 to 9: short fables. Each is a five-sentence retelling of an Aesop fable
// as it appears in The Aesop for Children (1919, illustrated by Milo Winter), which
// is in the public domain. Plots, characters and morals follow the original; the
// wording is simplified to the grade 2 to 3 band.
//
// Every question is tagged with the lesson step it belongs to, the sentences that
// hold its answer (0-based), and whether the answer is stated or has to be inferred.
// scripts/make-variants.mjs makes new versions of these with Claude, so retries
// get fresh stories that test the same skills.
import type { AnswerKind, LureType } from './types';

export type PassageStep = '7a' | '7b' | '7c' | '8a' | '8b' | '8c' | '9a' | '9b' | '9c';

export interface PassageQuestion {
  step: PassageStep;
  prompt: string;
  answer: string;
  lures: [string, LureType][];
  evidence: number[];
  kind: AnswerKind;
  explain: string;
}

export interface Fable {
  id: string;
  title: string;
  source: string;
  sentences: string[];
  questions: PassageQuestion[];
}

const SOURCE = 'Retold from The Aesop for Children (1919), public domain';

export const SAID = 'The story said it';
export const FIGURED = 'We figured it out';

/** A "did the story say this?" question. */
function si(step: '8a' | '8b', statement: string, said: boolean, evidence: number[], explain: string): PassageQuestion {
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
    sentences: [
      'A lion was sleeping under a tree.',
      'A little mouse ran across his nose and woke him up.',
      'The lion was about to eat the mouse, but the mouse begged, "Let me go, and one day I will help you."',
      'The lion laughed and let the mouse go.',
      'Later, hunters caught the lion in a net, and the mouse chewed the ropes until the lion was free.',
    ],
    questions: [
      { step: '7a', prompt: 'Who woke up the lion?', answer: 'A little mouse', lures: [['A hunter', 'other-character'], ['A bird', 'plausible'], ['A tree', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says a little mouse ran across his nose and woke him up.' },
      { step: '7a', prompt: 'Who chewed the ropes?', answer: 'The mouse', lures: [['The lion', 'other-character'], ['The hunters', 'other-character'], ['A dog', 'plausible']], evidence: [4], kind: 'stated', explain: 'The story says the mouse chewed the ropes until the lion was free.' },
      { step: '7b', prompt: 'Where was the lion sleeping?', answer: 'Under a tree', lures: [['In a cave', 'plausible'], ['In a net', 'word-match'], ['By a river', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the lion was sleeping under a tree.' },
      { step: '7c', prompt: 'Why did the lion wake up?', answer: 'A mouse ran across his nose.', lures: [['Hunters made a loud noise.', 'plausible'], ['He was hungry.', 'plausible'], ['The tree fell down.', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says the mouse ran across his nose and woke him up.' },
      { step: '7c', prompt: 'How did the lion get out of the net?', answer: 'The mouse chewed the ropes.', lures: [['The hunters let him go.', 'other-character'], ['He tore the net himself.', 'plausible'], ['A bird pecked the net open.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The last sentence says the mouse chewed the ropes until the lion was free.' },
      si('8a', 'A lion was sleeping under a tree.', true, [0], 'These are the exact words of the first sentence.'),
      si('8a', 'The mouse was scared of the lion.', false, [2], 'The story never says "scared." We figured it out because the mouse begged the lion to let it go.'),
      si('8b', 'Hunters caught the lion.', true, [4], 'The story says hunters caught the lion in a net. Those words are in the story.'),
      si('8b', 'The mouse kept its promise.', false, [2, 4], 'The story never uses the word "promise." We figured it out: the mouse said it would help one day, and later it did.'),
      { step: '8c', prompt: 'Why did the lion laugh?', answer: 'He did not think a tiny mouse could ever help him.', lures: [['He thought the mouse looked funny.', 'plausible'], ['He was happy to wake up.', 'plausible'], ['The hunters told a joke.', 'other-character']], evidence: [2, 3], kind: 'inferred', explain: 'The story does not say why. We can figure it out: a big lion laughed when a tiny mouse said it would help him.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'A Small Friend Helps a Big Lion', lures: [['A Lion Takes a Nap', 'too-narrow'], ['The Fox and the Grapes', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The whole story is about a little mouse helping a lion. The nap is only how it starts.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'A Small Friend Helps a Big Lion', lures: [['A Lion Takes a Nap', 'too-narrow'], ['The Hunters’ Net', 'too-narrow'], ['The Mouse Who Loved Cheese', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The nap and the net are parts of the story. The whole story is about a little mouse helping a big lion.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Even a small friend can be a big help.', lures: [['Lions are the strongest animals.', 'word-match'], ['Never sleep under a tree.', 'too-narrow'], ['Hunters are always kind.', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The lion laughed at the little mouse, but the mouse saved him. Being kind to someone small paid off.' },
    ],
  },
  {
    id: 'crow-pitcher',
    title: 'The Crow and the Pitcher',
    source: SOURCE,
    sentences: [
      'It was a hot day, and a crow was very thirsty.',
      'The crow found a pitcher with a little water at the bottom.',
      'Its beak could not reach the water.',
      'So the crow dropped pebbles into the pitcher, one at a time.',
      'The water rose higher and higher, and at last the crow could drink.',
    ],
    questions: [
      { step: '7a', prompt: 'Who was thirsty?', answer: 'A crow', lures: [['A fox', 'plausible'], ['A pitcher', 'word-match'], ['A dog', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a crow was very thirsty.' },
      { step: '7a', prompt: 'What did the crow drop into the pitcher?', answer: 'Pebbles', lures: [['Leaves', 'plausible'], ['Water', 'word-match'], ['Sticks', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the crow dropped pebbles into the pitcher.' },
      { step: '7b', prompt: 'What was the weather like?', answer: 'Hot', lures: [['Rainy', 'opposite'], ['Snowy', 'opposite'], ['Windy', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says it was a hot day.' },
      { step: '7c', prompt: 'Why couldn’t the crow drink at first?', answer: 'Its beak could not reach the water.', lures: [['The pitcher was empty.', 'opposite'], ['The water was too hot.', 'word-match'], ['A fox was in the way.', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says its beak could not reach the water.' },
      { step: '7c', prompt: 'Why did the water rise?', answer: 'The crow dropped pebbles in.', lures: [['It started to rain.', 'plausible'], ['Someone poured more water.', 'plausible'], ['The crow shook the pitcher.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The crow dropped pebbles in, one at a time, and the water rose higher and higher.' },
      si('8a', 'Its beak could not reach the water.', true, [2], 'These are the exact words in the story.'),
      si('8a', 'The crow was clever.', false, [3, 4], 'The story never says "clever." We figured it out because the crow thought of a smart way to get the water.'),
      si('8b', 'The water was at the bottom of the pitcher.', true, [1], 'The story says the pitcher had a little water at the bottom. Same meaning, so the story said it.'),
      si('8b', 'The crow did not give up.', false, [3, 4], 'The story never says this. We figured it out because the crow kept dropping pebbles until it could drink.'),
      { step: '8c', prompt: 'How did the crow most likely feel at the end?', answer: 'Happy', lures: [['Angry', 'opposite'], ['Scared', 'opposite'], ['Sleepy', 'plausible']], evidence: [4], kind: 'inferred', explain: 'The story does not name a feeling. A thirsty crow that finally gets to drink would feel happy.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'A Smart Way to Get a Drink', lures: [['A Hot Day', 'too-narrow'], ['The Tortoise and the Hare', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The hot day is only the start. The story is about how the crow got a drink.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'A Smart Way to Get a Drink', lures: [['A Hot Day', 'too-narrow'], ['Pebbles in the Road', 'word-match'], ['The Crow Who Could Sing', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The whole story is about how the crow got a drink by thinking.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'When something is hard, think of a clever way to do it.', lures: [['Always carry water.', 'plausible'], ['Crows love pebbles.', 'word-match'], ['Hot days are bad.', 'too-narrow']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The crow could not reach the water, so it thought of a clever plan instead of giving up.' },
    ],
  },
  {
    id: 'dog-bone',
    title: 'The Dog and His Reflection',
    source: SOURCE,
    sentences: [
      'A dog had a big, juicy bone in his mouth.',
      'He was walking home across a bridge over a stream.',
      'He looked down and saw another dog in the water with a bone.',
      'The greedy dog barked to grab that bone too, and his own bone fell into the stream.',
      'The other dog was only his reflection, so now he had no bone at all.',
    ],
    questions: [
      { step: '7a', prompt: 'What did the dog have in his mouth?', answer: 'A bone', lures: [['A stick', 'plausible'], ['A ball', 'plausible'], ['A fish', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says the dog had a big, juicy bone in his mouth.' },
      { step: '7a', prompt: 'What did the dog see in the water?', answer: 'Another dog with a bone', lures: [['A fish', 'plausible'], ['A bridge', 'word-match'], ['A cat', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says he saw another dog in the water with a bone.' },
      { step: '7b', prompt: 'Where was the dog walking?', answer: 'Across a bridge', lures: [['Through a forest', 'plausible'], ['Down a road', 'plausible'], ['Into a house', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he was walking across a bridge over a stream.' },
      { step: '7c', prompt: 'Why did the dog lose his bone?', answer: 'He opened his mouth to bark, and it fell.', lures: [['Another dog took it.', 'reported'], ['He ate it.', 'plausible'], ['He gave it away.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says he barked to grab the other bone, and his own bone fell into the stream.' },
      { step: '7c', prompt: 'Why did the dog bark?', answer: 'He wanted the other bone too.', lures: [['He was scared of the water.', 'plausible'], ['He saw a cat.', 'plausible'], ['He was saying hello.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the greedy dog barked to grab that bone too.' },
      si('8a', 'A dog had a big, juicy bone in his mouth.', true, [0], 'These are the exact words of the first sentence.'),
      si('8a', 'The dog was sad at the end.', false, [4], 'The story never says "sad." We figured it out because he lost his bone and had nothing.'),
      si('8b', 'The dog wanted more than he had.', true, [3], 'The story calls him greedy and says he wanted that bone too. That is what greedy means.'),
      si('8b', 'The dog did not know it was his reflection.', false, [2, 4], 'The story never says this. We figured it out because he thought it was another dog.'),
      { step: '8c', prompt: 'What does "reflection" mean in this story?', answer: 'The picture of himself in the water', lures: [['A second dog', 'reported'], ['A bone', 'word-match'], ['A loud bark', 'plausible']], evidence: [2, 4], kind: 'inferred', explain: 'The "other dog" was really himself, seen in the water. That picture is his reflection.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Greedy Dog Loses Everything', lures: [['Walking Home', 'too-narrow'], ['The Lion and the Mouse', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'Walking home is only part of it. The story is about a greedy dog who ended up with nothing.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Greedy Dog Loses Everything', lures: [['Walking Home', 'too-narrow'], ['The Bridge Over the Stream', 'too-narrow'], ['A Dog Finds a New Friend', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The walk and the bridge are details. The big idea is that being greedy made him lose his bone.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'If you want too much, you can lose what you have.', lures: [['Never walk on bridges.', 'too-narrow'], ['Dogs love bones.', 'word-match'], ['Always share with friends.', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The dog wanted two bones and ended up with none.' },
    ],
  },
  {
    id: 'fox-grapes',
    title: 'The Fox and the Grapes',
    source: SOURCE,
    sentences: [
      'A hungry fox saw some ripe grapes hanging from a vine.',
      'The grapes were high above his head.',
      'He jumped and jumped, but he could not reach them.',
      'At last he gave up and walked away.',
      '"Those grapes are sour anyway," he said, "and I did not want them."',
    ],
    questions: [
      { step: '7a', prompt: 'What did the fox want?', answer: 'Grapes', lures: [['Apples', 'plausible'], ['A vine', 'word-match'], ['Water', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says the fox saw some ripe grapes.' },
      { step: '7a', prompt: 'What did the fox do to try to get the grapes?', answer: 'He jumped and jumped.', lures: [['He climbed a ladder.', 'plausible'], ['He asked a bird.', 'plausible'], ['He shook the vine.', 'word-match']], evidence: [2], kind: 'stated', explain: 'The story says he jumped and jumped.' },
      { step: '7b', prompt: 'Where were the grapes?', answer: 'High above his head', lures: [['On the ground', 'opposite'], ['In a basket', 'plausible'], ['In the fox’s den', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the grapes were high above his head.' },
      { step: '7c', prompt: 'Why couldn’t the fox get the grapes?', answer: 'They were too high.', lures: [['They were sour.', 'reported'], ['A farmer stopped him.', 'plausible'], ['He was not hungry.', 'opposite']], evidence: [1, 2], kind: 'stated', explain: 'The grapes were high above his head, and he could not reach them.' },
      { step: '7c', prompt: 'Why did the fox walk away?', answer: 'He could not reach the grapes, so he gave up.', lures: [['He found better food.', 'plausible'], ['He heard a dog.', 'plausible'], ['He was full.', 'opposite']], evidence: [2, 3], kind: 'stated', explain: 'He could not reach them, and at last he gave up and walked away.' },
      si('8a', 'The grapes were high above his head.', true, [1], 'These are the exact words in the story.'),
      si('8a', 'The fox really did want the grapes.', false, [0, 2, 4], 'The fox says he did not want them, but we figured out he did: he was hungry and jumped and jumped.'),
      si('8b', 'The fox could not get to the grapes.', true, [2], 'The story says he could not reach them. Different words, same meaning.'),
      si('8b', 'The grapes were sour.', false, [4], 'Only the fox says that, and only after he failed. The story never tells us the grapes were really sour.'),
      { step: '8c', prompt: 'Why did the fox say the grapes were sour?', answer: 'To feel better about not getting them', lures: [['He tasted them.', 'reported'], ['A bird told him.', 'plausible'], ['He does not like grapes.', 'reported']], evidence: [2, 3, 4], kind: 'inferred', explain: 'He never tasted them. He said they were sour so he would not feel bad about failing.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'The Fox Pretends He Didn’t Care', lures: [['Grapes on a Vine', 'too-narrow'], ['The Crow and the Pitcher', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The grapes are a detail. The big idea is that the fox pretended he did not want what he could not get.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'The Fox Pretends He Didn’t Care', lures: [['Grapes on a Vine', 'too-narrow'], ['A Fox Who Jumps', 'too-narrow'], ['The Fox Finds Dinner', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'Jumping is part of the story. The big idea is the fox pretending he did not care.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Some people say they don’t want what they can’t have.', lures: [['Grapes are always sour.', 'reported'], ['Foxes are good jumpers.', 'too-narrow'], ['Always eat fruit.', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'The fox could not get the grapes, so he said he did not want them.' },
    ],
  },
  {
    id: 'ants-grasshopper',
    title: 'The Ants and the Grasshopper',
    source: SOURCE,
    sentences: [
      'All summer, the ants worked hard to store food for the winter.',
      'The grasshopper did not work; he sang and played in the sun.',
      'Then winter came, and snow covered the ground.',
      'The hungry grasshopper asked the ants for some food.',
      '"You sang all summer," said the ants, "so now you can dance all winter."',
    ],
    questions: [
      { step: '7a', prompt: 'Who worked hard all summer?', answer: 'The ants', lures: [['The grasshopper', 'other-character'], ['The birds', 'plausible'], ['The farmer', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the ants worked hard.' },
      { step: '7a', prompt: 'What did the grasshopper do all summer?', answer: 'He sang and played.', lures: [['He stored food.', 'other-character'], ['He slept.', 'plausible'], ['He built a house.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he sang and played in the sun.' },
      { step: '7b', prompt: 'What covered the ground in winter?', answer: 'Snow', lures: [['Leaves', 'plausible'], ['Food', 'word-match'], ['Grass', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says snow covered the ground.' },
      { step: '7c', prompt: 'Why did the ants work all summer?', answer: 'To store food for the winter', lures: [['To build a nest', 'plausible'], ['To help the grasshopper', 'opposite'], ['Because it was fun', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says they worked hard to store food for the winter.' },
      { step: '7c', prompt: 'Why was the grasshopper hungry in winter?', answer: 'He did not store any food.', lures: [['The ants ate his food.', 'plausible'], ['He was sick.', 'plausible'], ['He lost his food.', 'plausible']], evidence: [1, 3], kind: 'stated', explain: 'The grasshopper did not work in summer, so he had no food when winter came.' },
      si('8a', 'Snow covered the ground.', true, [2], 'These are words from the story.'),
      si('8a', 'The grasshopper was cold and hungry.', false, [2, 3], 'The story says he was hungry, but never says cold. We figured that part out from the snow.'),
      si('8b', 'The grasshopper asked the ants to share their food.', true, [3], 'The story says he asked the ants for some food.'),
      si('8b', 'The ants did not give the grasshopper any food.', false, [4], 'The story never says this straight out. We figured it out from what the ants said to him.'),
      { step: '8c', prompt: 'What did the ants mean by "now you can dance all winter"?', answer: 'You played instead of working, so you get no food.', lures: [['Let’s have a party.', 'word-match'], ['Dancing will keep you warm.', 'plausible'], ['We will teach you to dance.', 'plausible']], evidence: [4], kind: 'inferred', explain: 'The ants were not really asking him to dance. They meant he chose to play, so now he has nothing.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Work Now, Eat Later', lures: [['Snow on the Ground', 'too-narrow'], ['The Fox and the Stork', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The snow is a detail. The big idea is that the ants worked ahead and had food.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Work Now, Eat Later', lures: [['Snow on the Ground', 'too-narrow'], ['A Grasshopper’s Song', 'too-narrow'], ['The Ants Go on Vacation', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The song and the snow are parts. The whole story is about working ahead.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Get ready for later, not just for today.', lures: [['Singing is bad.', 'too-narrow'], ['Ants are small.', 'plausible'], ['Winter is fun.', 'opposite']], evidence: [0, 4], kind: 'inferred', explain: 'The ants planned ahead for winter. The grasshopper only thought about today.' },
    ],
  },
  {
    id: 'wind-sun',
    title: 'The North Wind and the Sun',
    source: SOURCE,
    sentences: [
      'The Wind and the Sun argued about who was stronger.',
      'They saw a man walking in a coat, and they agreed that whoever made him take it off would win.',
      'The Wind blew hard, but the man only held his coat tighter.',
      'Then the Sun shone softly and warmly on the man.',
      'Soon the man grew hot, and he took off his coat.',
    ],
    questions: [
      { step: '7a', prompt: 'Who argued about being stronger?', answer: 'The Wind and the Sun', lures: [['The man and the Wind', 'other-character'], ['The Sun and the Moon', 'plausible'], ['Two men', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the Wind and the Sun argued.' },
      { step: '7a', prompt: 'What was the man wearing?', answer: 'A coat', lures: [['A hat', 'plausible'], ['A scarf', 'plausible'], ['Boots', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the man was walking in a coat.' },
      { step: '7b', prompt: 'What did the Wind do first?', answer: 'It blew hard.', lures: [['It shone warmly.', 'other-character'], ['It rained.', 'plausible'], ['It went to sleep.', 'plausible']], evidence: [2], kind: 'stated', explain: 'The story says the Wind blew hard.' },
      { step: '7c', prompt: 'Why did the man take off his coat?', answer: 'The Sun made him hot.', lures: [['The Wind blew it off.', 'other-character'], ['It was wet.', 'plausible'], ['He got home.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The Sun shone warmly, the man grew hot, and he took off his coat.' },
      { step: '7c', prompt: 'What happened when the Wind blew?', answer: 'The man held his coat tighter.', lures: [['The coat flew away.', 'opposite'], ['The man fell down.', 'plausible'], ['The man took off his coat.', 'other-character']], evidence: [2], kind: 'stated', explain: 'The story says the man only held his coat tighter.' },
      si('8a', 'The Wind and the Sun argued about who was stronger.', true, [0], 'These are the exact words of the first sentence.'),
      si('8a', 'The Sun won.', false, [1, 4], 'The story never says "the Sun won." We figured it out: whoever got the coat off would win, and the Sun did.'),
      si('8b', 'The man got warm and removed his coat.', true, [4], 'The story says he grew hot and took off his coat.'),
      si('8b', 'The Wind made the man cold.', false, [2], 'The story never says this. We figured it out because he held his coat tighter.'),
      { step: '8c', prompt: 'Why did the man hold his coat tighter?', answer: 'The wind made him cold.', lures: [['He was hot.', 'opposite'], ['He wanted to win.', 'other-character'], ['It was too big.', 'plausible']], evidence: [2], kind: 'inferred', explain: 'The story does not say why. People hold their coats tight when the wind makes them cold.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Gentle Beats Rough', lures: [['A Man in a Coat', 'too-narrow'], ['The Ants and the Grasshopper', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The man is part of the story. The big idea is the warm, gentle Sun winning over the rough Wind.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Gentle Beats Rough', lures: [['A Man in a Coat', 'too-narrow'], ['A Windy Day', 'too-narrow'], ['The Wind Wins', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The Wind did not win. The gentle Sun did.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Being gentle can work better than being rough.', lures: [['Always wear a coat.', 'too-narrow'], ['The wind is strong.', 'word-match'], ['Never argue.', 'plausible']], evidence: [2, 3, 4], kind: 'inferred', explain: 'Blowing hard did not work. Gentle warmth did.' },
    ],
  },
  {
    id: 'tortoise-hare',
    title: 'The Tortoise and the Hare',
    source: SOURCE,
    sentences: [
      'A hare laughed at a tortoise for being so slow, so the tortoise asked him to race.',
      'The hare ran far ahead very quickly.',
      'He was so sure he would win that he lay down for a nap.',
      'The tortoise kept walking, slow and steady, and never stopped.',
      'When the hare woke up, the tortoise was already crossing the finish line.',
    ],
    questions: [
      { step: '7a', prompt: 'Who took a nap during the race?', answer: 'The hare', lures: [['The tortoise', 'other-character'], ['A fox', 'plausible'], ['Nobody', 'opposite']], evidence: [2], kind: 'stated', explain: 'The story says the hare lay down for a nap.' },
      { step: '7a', prompt: 'Who won the race?', answer: 'The tortoise', lures: [['The hare', 'other-character'], ['They tied.', 'plausible'], ['A bird', 'plausible']], evidence: [4], kind: 'stated', explain: 'The tortoise was crossing the finish line when the hare woke up.' },
      { step: '7b', prompt: 'How did the tortoise walk?', answer: 'Slow and steady', lures: [['Fast and wild', 'opposite'], ['In a zigzag', 'plausible'], ['Backward', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the tortoise kept walking, slow and steady.' },
      { step: '7c', prompt: 'Why did the hare take a nap?', answer: 'He was sure he would win.', lures: [['He was sick.', 'plausible'], ['It was night.', 'plausible'], ['The tortoise told him to.', 'other-character']], evidence: [2], kind: 'stated', explain: 'The story says he was so sure he would win that he lay down for a nap.' },
      { step: '7c', prompt: 'Why did the tortoise ask the hare to race?', answer: 'The hare laughed at him for being slow.', lures: [['The tortoise was fast.', 'opposite'], ['They were best friends.', 'plausible'], ['There was a prize.', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says the hare laughed at the tortoise, so the tortoise asked him to race.' },
      si('8a', 'The hare ran far ahead very quickly.', true, [1], 'These are the exact words in the story.'),
      si('8a', 'The hare felt silly at the end.', false, [4], 'The story never says how the hare felt. We figured it out because he lost after laughing at the tortoise.'),
      si('8b', 'The tortoise did not stop.', true, [3], 'The story says the tortoise never stopped.'),
      si('8b', 'The hare is faster than the tortoise.', false, [0, 1], 'The story never says those words. We figured it out because the hare ran far ahead quickly and called the tortoise slow.'),
      { step: '8c', prompt: 'How did the hare probably feel when he woke up?', answer: 'Surprised', lures: [['Proud', 'opposite'], ['Calm', 'opposite'], ['Sleepy', 'word-match']], evidence: [4], kind: 'inferred', explain: 'The story does not say. He was sure he would win, then saw the tortoise finishing first, so he must have been surprised.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Slow and Steady Wins', lures: [['The Hare’s Nap', 'too-narrow'], ['The Dog and His Reflection', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The nap is one part. The whole story shows slow and steady winning.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Slow and Steady Wins', lures: [['The Hare’s Nap', 'too-narrow'], ['The Finish Line', 'too-narrow'], ['The Fastest Hare', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The hare was fast but did not win. The story is about steady work winning.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Keep going, and don’t show off.', lures: [['Hares are fast.', 'word-match'], ['Naps are bad.', 'too-narrow'], ['Never race a friend.', 'plausible']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The tortoise kept going. The hare showed off and stopped, and he lost.' },
    ],
  },
  {
    id: 'boy-wolf',
    title: 'The Shepherd Boy and the Wolf',
    source: SOURCE,
    sentences: [
      'A shepherd boy watched the sheep near a village.',
      'For fun, he shouted, "Wolf! Wolf!" and the people came running, but there was no wolf.',
      'He played the same trick again, and again the people came for nothing.',
      'Then one evening a real wolf came, and the boy shouted, "Wolf! Wolf!"',
      'This time nobody came, because nobody believed him.',
    ],
    questions: [
      { step: '7a', prompt: 'What did the boy watch?', answer: 'The sheep', lures: [['The cows', 'plausible'], ['The wolf', 'word-match'], ['The village', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says he watched the sheep.' },
      { step: '7a', prompt: 'What did the boy shout?', answer: '"Wolf! Wolf!"', lures: [['"Help! Fire!"', 'plausible'], ['"Come and play!"', 'plausible'], ['"Sheep! Sheep!"', 'word-match']], evidence: [1], kind: 'stated', explain: 'The story says he shouted, "Wolf! Wolf!"' },
      { step: '7b', prompt: 'When did the real wolf come?', answer: 'One evening', lures: [['In the morning', 'plausible'], ['The first time he shouted', 'opposite'], ['At lunch', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says one evening a real wolf came.' },
      { step: '7c', prompt: 'Why did the boy shout "Wolf!" the first time?', answer: 'For fun', lures: [['He saw a wolf.', 'reported'], ['He was lost.', 'plausible'], ['He was hungry.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says he did it for fun, and there was no wolf.' },
      { step: '7c', prompt: 'Why did nobody come the last time?', answer: 'Nobody believed him.', lures: [['They were asleep.', 'plausible'], ['They did not hear him.', 'plausible'], ['They were scared of wolves.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The last sentence says nobody came because nobody believed him.' },
      si('8a', 'This time nobody came.', true, [4], 'These are words from the last sentence.'),
      si('8a', 'The people were angry about the trick.', false, [1, 2], 'The story never says "angry." We figured it out because they came running for nothing, twice.'),
      si('8b', 'There was no wolf the first time.', true, [1], 'The story says there was no wolf.'),
      si('8b', 'The boy was telling a lie at first.', false, [1], 'The story never uses the word "lie." We figured it out because he shouted "Wolf!" when there was no wolf.'),
      { step: '8c', prompt: 'How did the boy most likely feel when nobody came?', answer: 'Scared', lures: [['Happy', 'opposite'], ['Proud', 'opposite'], ['Bored', 'plausible']], evidence: [3, 4], kind: 'inferred', explain: 'A real wolf came and no one helped, so he would feel scared.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Nobody Believes a Liar', lures: [['Sheep Near a Village', 'too-narrow'], ['The Lion and the Mouse', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The sheep are a detail. The big idea is that after his tricks, nobody believed the boy.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Nobody Believes a Liar', lures: [['Sheep Near a Village', 'too-narrow'], ['One Evening', 'too-narrow'], ['The Boy Who Caught a Wolf', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The whole story is about why nobody believed him at the end.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'If you tell lies, people won’t believe you when you tell the truth.', lures: [['Wolves eat sheep.', 'word-match'], ['Always shout for help.', 'plausible'], ['Villages are safe.', 'opposite']], evidence: [2, 3, 4], kind: 'inferred', explain: 'He lied twice, so when he told the truth, nobody believed him.' },
    ],
  },
  {
    id: 'fox-stork',
    title: 'The Fox and the Stork',
    source: SOURCE,
    sentences: [
      'A fox asked a stork to come to dinner.',
      'For a joke, the fox served soup in a flat dish.',
      'The fox lapped it up easily, but the stork could only wet the tip of her long beak.',
      'The next day, the stork asked the fox to dinner and served food in a tall jar with a narrow neck.',
      'The stork ate easily with her long beak, but the fox could only lick the outside of the jar.',
    ],
    questions: [
      { step: '7a', prompt: 'Who asked the stork to dinner?', answer: 'The fox', lures: [['A crow', 'plausible'], ['The stork’s mother', 'plausible'], ['A wolf', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a fox asked a stork to come to dinner.' },
      { step: '7a', prompt: 'What did the fox serve the soup in?', answer: 'A flat dish', lures: [['A tall jar', 'other-character'], ['A cup', 'plausible'], ['A bowl', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the fox served soup in a flat dish.' },
      { step: '7b', prompt: 'What happened the next day?', answer: 'The stork asked the fox to dinner.', lures: [['The fox asked the stork again.', 'other-character'], ['They went for a walk.', 'plausible'], ['The stork flew away.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says the next day, the stork asked the fox to dinner.' },
      { step: '7c', prompt: 'Why couldn’t the stork eat the soup?', answer: 'The dish was too flat for her long beak.', lures: [['She did not like soup.', 'plausible'], ['The soup was hot.', 'plausible'], ['The fox took it away.', 'plausible']], evidence: [1, 2], kind: 'stated', explain: 'The soup was in a flat dish, and she could only wet the tip of her long beak.' },
      { step: '7c', prompt: 'Why couldn’t the fox eat at the stork’s dinner?', answer: 'The jar had a narrow neck.', lures: [['He was not hungry.', 'opposite'], ['The food was cold.', 'plausible'], ['The stork ate it all first.', 'plausible']], evidence: [3, 4], kind: 'stated', explain: 'The food was in a tall jar with a narrow neck, so he could only lick the outside.' },
      si('8a', 'The fox served soup in a flat dish.', true, [1], 'The story says this.'),
      si('8a', 'The stork paid the fox back for his trick.', false, [3, 4], 'The story never says "paid back." We figured it out because she did the same kind of trick to him.'),
      si('8b', 'The stork has a long beak.', true, [2], 'The story talks about the tip of her long beak.'),
      si('8b', 'The fox was hungry when he went home.', false, [4], 'The story never says this. We figured it out because he could only lick the outside of the jar.'),
      { step: '8c', prompt: 'Why did the stork use a tall jar?', answer: 'To give the fox a taste of his own trick', lures: [['Jars keep food warm.', 'plausible'], ['She had no dishes.', 'plausible'], ['The fox asked for a jar.', 'plausible']], evidence: [1, 3, 4], kind: 'inferred', explain: 'The story does not say why, but the fox had tricked her with a flat dish, so she tricked him back.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'A Trick Comes Back', lures: [['Soup for Dinner', 'too-narrow'], ['The North Wind and the Sun', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'Soup is a detail. The story is about the fox’s trick coming back to him.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'A Trick Comes Back', lures: [['Soup for Dinner', 'too-narrow'], ['The Tall Jar', 'too-narrow'], ['Best Friends Share Dinner', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'The soup and the jar are parts. The big idea is the trick coming back to the fox.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Treat others the way you want to be treated.', lures: [['Storks like jars.', 'word-match'], ['Never eat soup.', 'too-narrow'], ['Foxes are always hungry.', 'plausible']], evidence: [1, 3, 4], kind: 'inferred', explain: 'The fox played a mean trick and got the same trick back.' },
    ],
  },
  {
    id: 'golden-goose',
    title: 'The Goose and the Golden Egg',
    source: SOURCE,
    sentences: [
      'A farmer had a goose that laid one golden egg every day.',
      'The farmer sold the eggs and became rich.',
      'But he wanted to get rich even faster.',
      'He thought the goose must be full of gold, so he cut her open.',
      'There was no gold inside, and now there would be no more golden eggs.',
    ],
    questions: [
      { step: '7a', prompt: 'What did the goose lay?', answer: 'A golden egg', lures: [['A white egg', 'plausible'], ['A gold coin', 'word-match'], ['Two eggs', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says the goose laid one golden egg every day.' },
      { step: '7a', prompt: 'Who owned the goose?', answer: 'A farmer', lures: [['A king', 'plausible'], ['A baker', 'plausible'], ['A fox', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says a farmer had a goose.' },
      { step: '7b', prompt: 'How often did the goose lay a golden egg?', answer: 'Every day', lures: [['Once a year', 'plausible'], ['Every week', 'plausible'], ['Only once', 'plausible']], evidence: [0], kind: 'stated', explain: 'The story says she laid one golden egg every day.' },
      { step: '7c', prompt: 'Why did the farmer cut the goose open?', answer: 'He thought she was full of gold.', lures: [['She was sick.', 'plausible'], ['He was hungry.', 'plausible'], ['She stopped laying eggs.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The story says he thought the goose must be full of gold.' },
      { step: '7c', prompt: 'How did the farmer become rich?', answer: 'He sold the golden eggs.', lures: [['He found gold in the goose.', 'reported'], ['He sold the goose.', 'plausible'], ['He grew a big farm.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The story says the farmer sold the eggs and became rich.' },
      si('8a', 'The farmer sold the eggs and became rich.', true, [1], 'These are the exact words in the story.'),
      si('8a', 'The farmer was sorry at the end.', false, [4], 'The story never says how he felt. We figured it out because he lost his golden eggs for nothing.'),
      si('8b', 'The farmer wanted more money, faster.', true, [2], 'The story says he wanted to get rich even faster.'),
      si('8b', 'The farmer was greedy.', false, [2, 3], 'The story never uses the word "greedy." We figured it out because he was already rich and still wanted more, faster.'),
      { step: '8c', prompt: 'Why will there be no more golden eggs?', answer: 'The farmer killed the goose that laid them.', lures: [['The goose ran away.', 'plausible'], ['The farmer sold the goose.', 'plausible'], ['All the gold was used up.', 'word-match']], evidence: [3, 4], kind: 'inferred', explain: 'The story does not spell it out, but once he cut her open, the goose could not lay any more eggs.' },
      { step: '9a', prompt: 'Which is the best title for this story?', answer: 'Wanting Too Much, Too Fast', lures: [['A Farmer Sells Eggs', 'too-narrow'], ['The Fox and the Grapes', 'plausible']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'Selling eggs is part of it. The big idea is that wanting too much, too fast, ruined everything.' },
      { step: '9b', prompt: 'Which is the best title for this story?', answer: 'Wanting Too Much, Too Fast', lures: [['A Farmer Sells Eggs', 'too-narrow'], ['One Egg a Day', 'too-narrow'], ['The Farmer Finds Gold', 'opposite']], evidence: [0, 1, 2, 3, 4], kind: 'inferred', explain: 'He never found gold inside. The story is about how wanting more, faster, cost him everything.' },
      { step: '9c', prompt: 'What lesson does this story teach?', answer: 'Be happy with what you have, or you may lose it all.', lures: [['Geese are made of gold.', 'reported'], ['Farmers are rich.', 'word-match'], ['Eat an egg every day.', 'plausible']], evidence: [2, 3, 4], kind: 'inferred', explain: 'The farmer already had a golden egg every day, but he wanted more and lost everything.' },
    ],
  },
];
