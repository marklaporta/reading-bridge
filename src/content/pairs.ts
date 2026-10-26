// Compare two texts (RL.3.9, RI.3.9): two fables that teach the same lesson, or two
// fact passages about related animals, shown side by side. Evidence names the text
// and the sentence: 'a3' is sentence 3 (0-based) of the first text.
import type { AnswerKind, LureType } from './types';

export interface PairQuestion {
  prompt: string;
  answer: string;
  lures: [string, LureType][];
  evidence: string[];
  kind: AnswerKind;
  explain: string;
}

export interface Pair {
  id: string;
  kind: 'fable' | 'fact';
  /** Ids in fables.ts or nonfiction.ts. */
  a: string;
  b: string;
  questions: PairQuestion[];
}

const P = 'plausible' as const;
const W = 'word-match' as const;
const C = 'other-character' as const;
const N = 'too-narrow' as const;

export const PAIRS: Pair[] = [
  {
    id: 'greed', kind: 'fable', a: 'dog-bone', b: 'golden-goose',
    questions: [
      { prompt: 'How are the dog and the farmer alike?', answer: 'They both wanted more and lost what they had.', lures: [['They both were kind to animals.', P], ['They both found gold.', P], ['They both lived near a stream.', W]], evidence: ['a3', 'a5', 'b2', 'b4'], kind: 'inferred', explain: 'The dog wanted a second bone and lost his own. The farmer wanted more gold and lost his goose.' },
      { prompt: 'What lesson do both stories teach?', answer: 'If you want too much, you can lose what you have.', lures: [['Always share with friends.', P], ['Geese make good pets.', P], ['Never walk on bridges.', N]], evidence: ['a5', 'b4'], kind: 'inferred', explain: 'In both stories, wanting more made someone end up with less.' },
      { prompt: 'How are the two stories different?', answer: 'The dog lost a bone, but the farmer lost his golden eggs.', lures: [['The dog got rich, but the farmer got poor.', P], ['The dog was kind, but the farmer was mean.', P], ['The dog won, but the farmer lost.', P]], evidence: ['a4', 'b4'], kind: 'stated', explain: 'The dog’s bone fell into the stream. The farmer would get no more golden eggs.' },
    ],
  },
  {
    id: 'keep-going', kind: 'fable', a: 'tortoise-hare', b: 'crow-pitcher',
    questions: [
      { prompt: 'How are the tortoise and the crow alike?', answer: 'They both kept going until they got what they wanted.', lures: [['They both took a nap.', C], ['They both were very fast.', P], ['They both gave up.', P]], evidence: ['a4', 'b3', 'b4'], kind: 'inferred', explain: 'The tortoise never stopped walking. The crow kept dropping pebbles until it could drink.' },
      { prompt: 'What lesson do both stories teach?', answer: 'If you keep trying, you can do hard things.', lures: [['Crows are smarter than hares.', P], ['Never run in a race.', N], ['Always drink lots of water.', W]], evidence: ['a4', 'a5', 'b4'], kind: 'inferred', explain: 'Both the tortoise and the crow kept at it and got there in the end.' },
      { prompt: 'How are the two stories different?', answer: 'The tortoise wins a race, but the crow gets a drink.', lures: [['The tortoise is thirsty, but the crow is slow.', P], ['The tortoise gives up, but the crow keeps trying.', P], ['The tortoise flies, but the crow walks.', P]], evidence: ['a5', 'b4'], kind: 'stated', explain: 'The tortoise crosses the finish line. The crow finally drinks the water.' },
    ],
  },
  {
    id: 'tricks', kind: 'fable', a: 'boy-wolf', b: 'fox-stork',
    questions: [
      { prompt: 'How are the boy and the fox alike?', answer: 'They both played tricks on others.', lures: [['They both helped their friends.', P], ['They both lived near a village.', W], ['They both were very hungry.', P]], evidence: ['a1', 'a2', 'b1'], kind: 'inferred', explain: 'The boy tricked the people, and the fox tricked the stork.' },
      { prompt: 'What lesson do both stories teach?', answer: 'Tricks can come back to hurt you.', lures: [['Wolves are scary.', N], ['Always eat from a jar.', W], ['Never go to dinner.', P]], evidence: ['a4', 'b7'], kind: 'inferred', explain: 'Nobody believed the boy, and the fox got tricked right back.' },
      { prompt: 'What happened to each of them in the end?', answer: 'Nobody helped the boy, and the fox could not eat.', lures: [['The boy got a prize, and the fox got soup.', P], ['The boy ran away, and the fox flew away.', P], ['The boy and the fox became friends.', P]], evidence: ['a4', 'b7'], kind: 'stated', explain: 'Nobody came to help the boy. The fox could only lick the outside of the jar.' },
    ],
  },
  {
    id: 'kindness', kind: 'fable', a: 'lion-mouse', b: 'wind-sun',
    questions: [
      { prompt: 'How are the mouse and the Sun alike?', answer: 'They both won by being kind or gentle.', lures: [['They both were the biggest.', P], ['They both blew very hard.', C], ['They both were scared.', P]], evidence: ['a6', 'b4', 'b5'], kind: 'inferred', explain: 'The little mouse helped the lion, and the gentle Sun beat the rough Wind.' },
      { prompt: 'What lesson do both stories teach?', answer: 'Being kind or gentle can work better than being big or rough.', lures: [['Lions are the strongest animals.', W], ['Always wear a coat.', N], ['Never argue with the Wind.', P]], evidence: ['a6', 'b5'], kind: 'inferred', explain: 'In both stories, the small or gentle one does what the strong one can’t.' },
      { prompt: 'How are the two stories different?', answer: 'One is about a lion and a mouse, and one is about the Wind and the Sun.', lures: [['One is happy, and one is sad.', P], ['One has a net, and one has a jar.', P], ['One is short, and one has no ending.', P]], evidence: ['a0', 'b0'], kind: 'stated', explain: 'The first story has a lion and a mouse. The second has the Wind and the Sun.' },
    ],
  },
  {
    id: 'water-homes', kind: 'fact', a: 'beaver', b: 'muskrat',
    questions: [
      { prompt: 'How are beavers and muskrats alike?', answer: 'They both build homes in the water.', lures: [['They both cut down trees.', N], ['They both sleep all winter.', P], ['They both live in trees.', P]], evidence: ['a3', 'b2', 'b3'], kind: 'stated', explain: 'Beavers build dams in ponds, and muskrats build lodges in the water.' },
      { prompt: 'How are their homes different?', answer: 'Beavers use trees and mud, but muskrats use cattails and mud.', lures: [['Beavers use rocks, but muskrats use sticks.', P], ['Beavers live in trees, but muskrats live in holes.', P], ['Beavers use cattails, but muskrats use trees.', C]], evidence: ['a2', 'b2'], kind: 'stated', explain: 'Beavers pile up trees with mud. Muskrats pile up cattails and mud.' },
      { prompt: 'Which animal cuts down trees?', answer: 'Only the beaver', lures: [['Only the muskrat', C], ['Both of them', P], ['Neither of them', P]], evidence: ['a1'], kind: 'stated', explain: 'Only the beaver passage says the animal cuts down trees with its teeth.' },
    ],
  },
  {
    id: 'winter', kind: 'fact', a: 'woodchuck', b: 'squirrel',
    questions: [
      { prompt: 'How are woodchucks and squirrels alike?', answer: 'They both get ready for winter.', lures: [['They both sleep all winter.', N], ['They both bury nuts.', N], ['They both live in ponds.', P]], evidence: ['a1', 'b1'], kind: 'inferred', explain: 'Woodchucks get fat, and squirrels save nuts. Both are getting ready for winter.' },
      { prompt: 'How do they get through the winter differently?', answer: 'Woodchucks sleep, but squirrels dig up nuts to eat.', lures: [['Woodchucks eat nuts, but squirrels sleep.', C], ['Woodchucks fly south, but squirrels swim.', P], ['Woodchucks build dams, but squirrels build nests.', P]], evidence: ['a3', 'b3'], kind: 'stated', explain: 'Woodchucks sleep all winter. Squirrels dig up their stored nuts to eat.' },
      { prompt: 'Which animal saves food to eat in the winter?', answer: 'Only the squirrel', lures: [['Only the woodchuck', C], ['Both of them', P], ['Neither of them', P]], evidence: ['b2', 'b3'], kind: 'stated', explain: 'Squirrels bury nuts to eat later. Woodchucks live on their fat instead.' },
    ],
  },
  {
    id: 'staying-safe', kind: 'fact', a: 'skunk', b: 'porcupine',
    questions: [
      { prompt: 'How are skunks and porcupines alike?', answer: 'They both have a way to make enemies leave them alone.', lures: [['They both spray a bad smell.', N], ['They both eat bark.', P], ['They both run very fast.', P]], evidence: ['a2', 'a3', 'b2', 'b3'], kind: 'inferred', explain: 'A skunk sprays a smell, and a porcupine raises its quills. Both make enemies go away.' },
      { prompt: 'How do they stay safe in different ways?', answer: 'A skunk uses a smell, but a porcupine uses sharp quills.', lures: [['A skunk uses quills, but a porcupine uses a smell.', C], ['A skunk hides, but a porcupine runs.', P], ['A skunk climbs, but a porcupine swims.', P]], evidence: ['a2', 'b2'], kind: 'stated', explain: 'The skunk sprays something with a strong smell. The porcupine makes its sharp quills stand up.' },
      { prompt: 'Which animal eats the bark of trees?', answer: 'Only the porcupine', lures: [['Only the skunk', C], ['Both of them', P], ['Neither of them', P]], evidence: ['b1'], kind: 'stated', explain: 'Porcupines eat bark. Skunks eat beetles and grubs.' },
    ],
  },
  {
    id: 'bug-eaters', kind: 'fact', a: 'bat', b: 'mole',
    questions: [
      { prompt: 'How are bats and moles alike?', answer: 'They both eat small bugs or worms.', lures: [['They both fly.', N], ['They both live under the ground.', N], ['They both eat nuts.', P]], evidence: ['a3', 'b3'], kind: 'stated', explain: 'Bats catch insects, and moles eat worms and grubs.' },
      { prompt: 'How do they find food differently?', answer: 'Bats hunt in the air, but moles dig under the ground.', lures: [['Bats dig, but moles fly.', C], ['Bats swim, but moles climb.', P], ['Bats eat bark, but moles eat nuts.', P]], evidence: ['a3', 'b2', 'b3'], kind: 'stated', explain: 'Bats catch insects in the air. Moles find worms as they dig tunnels.' },
      { prompt: 'Which animal can fly?', answer: 'Only the bat', lures: [['Only the mole', C], ['Both of them', P], ['Neither of them', P]], evidence: ['a0'], kind: 'stated', explain: 'The bat passage says a bat can really fly. Moles live under the ground.' },
    ],
  },
];
