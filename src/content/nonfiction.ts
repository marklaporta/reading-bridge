// Nonfiction: short fact passages about North American animals. Facts come from
// The Burgess Animal Book for Children by Thornton W. Burgess (1920, public domain,
// Project Gutenberg #2441), retold in grade 2 to 3 wording.
//
// Each passage has a heading, a picture with a caption, five sentences, one bold
// word to work out from context, and one sentence that is the author's opinion.
// Questions are tagged with the step they belong to, like the fables:
//   Nb details · Na main topic · Nc order of steps
//   Nd cause and effect · Ne words and text features · Nf the author's point
// The opinion, bold-word and caption questions are built from the passage data
// (factQuestions below), so only the others are written by hand.
import type { PassageQuestion } from './fables';

export interface FactPassage {
  id: string;
  /** Shown as the heading above the passage. */
  heading: string;
  /** Stands in for the photo a real article would have. */
  picture: string;
  caption: string;
  sentences: string[];
  source: string;
  /** The public-domain book the facts come from (listed in SOURCES.md). */
  sourceUrl: string;
  /** The bold word in the sentences (marked **like this**) and what it means here. */
  word: { term: string; meaning: string; lures: [string, string, string] };
  /** Index of the sentence that is an opinion, not a fact. */
  opinion: number;
  questions: PassageQuestion[];
}

const SOURCE = 'Facts from The Burgess Animal Book for Children (1920), public domain';
const SOURCE_URL = 'https://www.gutenberg.org/ebooks/2441';

export const FACTS: FactPassage[] = [
  {
    id: 'beaver',
    heading: 'Beavers Build Dams',
    picture: '🦫',
    caption: 'A beaver carries a stick to its dam.',
    sentences: [
      'Beavers live in ponds in the woods.',
      'They cut down small trees with their strong front teeth.',
      'First they drag the trees to a stream, and then they pile them up with mud.',
      'The pile becomes a **dam** that holds back the water and makes a pond.',
      'I think beavers are the best builders in the woods.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'dam', meaning: 'A wall that holds back water', lures: ['A kind of tree', 'A beaver’s tooth', 'A deep hole in the mud'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How beavers build dams', lures: [['Why beavers have strong teeth', 'too-narrow'], ['How to find a pond in the woods', 'word-match'], ['How birds build nests', 'plausible']], evidence: [0, 1, 2, 3], kind: 'stated', explain: 'Most of the sentences tell how beavers cut trees and build a dam.' },
      { step: 'Nb', prompt: 'Which detail tells how beavers build?', answer: 'They pile up trees with mud.', lures: [['They live in ponds in the woods.', 'word-match'], ['They sleep all winter.', 'plausible'], ['They eat fish.', 'plausible']], evidence: [2], kind: 'stated', explain: 'The passage says beavers pile up trees with mud. That tells how they build.' },
      { step: 'Nb', prompt: 'Which detail tells what beavers use to cut trees?', answer: 'Their strong front teeth', lures: [['Their long tails', 'plausible'], ['Sharp rocks', 'plausible'], ['Mud from the stream', 'word-match']], evidence: [1], kind: 'stated', explain: 'The passage says they cut down trees with their strong front teeth.' },
      { step: 'Nc', prompt: 'What do beavers do right after they cut down the trees?', answer: 'They drag the trees to a stream.', lures: [['They make a pond.', 'too-narrow'], ['They eat the trees.', 'plausible'], ['They go to sleep.', 'plausible']], evidence: [2], kind: 'stated', explain: 'First they drag the trees to a stream. Then they pile them up with mud.' },
      { step: 'Nd', prompt: 'What happens because the dam holds back the water?', answer: 'A pond forms.', lures: [['The trees fall down.', 'plausible'], ['The stream gets faster.', 'opposite'], ['The beavers move away.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The dam holds back the water and makes a pond.' },
      { step: 'Nf', prompt: 'What does the author think about beavers?', answer: 'They are the best builders in the woods.', lures: [['They are too noisy.', 'plausible'], ['They should not cut trees.', 'plausible'], ['They are scary.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says, "I think beavers are the best builders in the woods."' },
    ],
  },
  {
    id: 'muskrat',
    heading: 'The Muskrat’s House',
    picture: '🐀',
    caption: 'A muskrat swims near its house of cattails.',
    sentences: [
      'Muskrats live in marshes and ponds.',
      'They swim a lot and are almost never far from water.',
      'In the fall, a muskrat piles up cattails and mud in the water.',
      'The pile becomes a **lodge**, a snug house with a dry room inside.',
      'A muskrat’s lodge is the coziest house in the marsh.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'lodge', meaning: 'An animal’s house', lures: ['A kind of plant', 'A pond', 'A boat'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How muskrats live and build their houses', lures: [['Cattails in a marsh', 'too-narrow'], ['How fish swim', 'plausible'], ['Why ponds freeze', 'plausible']], evidence: [0, 1, 2, 3], kind: 'stated', explain: 'The passage tells where muskrats live and how they build a house.' },
      { step: 'Nb', prompt: 'Which detail tells that muskrats like water?', answer: 'They are almost never far from water.', lures: [['They pile up cattails.', 'word-match'], ['They have a dry room.', 'word-match'], ['They climb tall trees.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The passage says muskrats swim a lot and are almost never far from water.' },
      { step: 'Nb', prompt: 'Which detail tells what a muskrat uses to build?', answer: 'Cattails and mud', lures: [['Sticks and stones', 'plausible'], ['Leaves and grass', 'plausible'], ['Water and ice', 'word-match']], evidence: [2], kind: 'stated', explain: 'The passage says a muskrat piles up cattails and mud.' },
      { step: 'Nc', prompt: 'When does a muskrat build its house?', answer: 'In the fall', lures: [['In the spring', 'plausible'], ['In the summer', 'plausible'], ['At night only', 'plausible']], evidence: [2], kind: 'stated', explain: 'The passage says in the fall a muskrat piles up cattails and mud.' },
      { step: 'Nd', prompt: 'Why is a muskrat’s lodge a good place to live?', answer: 'It has a dry room inside.', lures: [['It is made of stone.', 'plausible'], ['It is far from water.', 'opposite'], ['It is up in a tree.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The lodge is a snug house with a dry room inside.' },
      { step: 'Nf', prompt: 'What does the author think about the muskrat’s lodge?', answer: 'It is the coziest house in the marsh.', lures: [['It is too small.', 'plausible'], ['It is hard to build.', 'plausible'], ['It smells bad.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says it is the coziest house in the marsh. That is what the author thinks.' },
    ],
  },
  {
    id: 'woodchuck',
    heading: 'A Long Winter Sleep',
    picture: '🐿️',
    caption: 'A woodchuck peeks out of its hole in the spring.',
    sentences: [
      'Woodchucks live in holes they dig in fields.',
      'All summer they eat clover and grass until they get very fat.',
      'When the cold weather comes, they curl up in their holes and **hibernate**.',
      'They sleep all winter and live on their fat.',
      'Sleeping through the winter sounds like a wonderful idea.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'hibernate', meaning: 'Sleep through the whole winter', lures: ['Dig a new hole', 'Eat a lot of grass', 'Run away from danger'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How woodchucks get through the winter', lures: [['What clover tastes like', 'too-narrow'], ['How to dig a hole', 'word-match'], ['How birds fly south', 'plausible']], evidence: [1, 2, 3], kind: 'stated', explain: 'Most of the passage tells how woodchucks get fat and then sleep all winter.' },
      { step: 'Nb', prompt: 'Which detail tells how woodchucks get ready for winter?', answer: 'They eat until they get very fat.', lures: [['They live in fields.', 'word-match'], ['They store nuts.', 'plausible'], ['They grow thick fur.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The passage says they eat all summer until they get very fat.' },
      { step: 'Nb', prompt: 'Which detail tells where woodchucks live?', answer: 'In holes they dig in fields', lures: [['In nests in trees', 'plausible'], ['In ponds', 'plausible'], ['In barns', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says woodchucks live in holes they dig in fields.' },
      { step: 'Nc', prompt: 'What does a woodchuck do after it gets fat?', answer: 'It curls up in its hole and sleeps.', lures: [['It eats more clover.', 'opposite'], ['It digs a new field.', 'plausible'], ['It runs to a pond.', 'plausible']], evidence: [2], kind: 'stated', explain: 'When the cold weather comes, they curl up in their holes and hibernate.' },
      { step: 'Nd', prompt: 'Why do woodchucks get fat in summer?', answer: 'So they can live on their fat all winter', lures: [['So they can swim', 'plausible'], ['Because clover is sweet', 'word-match'], ['So they can run fast', 'opposite']], evidence: [1, 3], kind: 'stated', explain: 'They sleep all winter and live on their fat.' },
      { step: 'Nf', prompt: 'What does the author think about sleeping all winter?', answer: 'It sounds like a wonderful idea.', lures: [['It is a bad idea.', 'opposite'], ['It is too cold.', 'plausible'], ['It is boring.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says sleeping through the winter sounds like a wonderful idea.' },
    ],
  },
  {
    id: 'squirrel',
    heading: 'Squirrels Save Nuts',
    picture: '🐿️',
    caption: 'A gray squirrel holds an acorn.',
    sentences: [
      'Gray squirrels live in trees and eat nuts.',
      'In the fall, they gather acorns and other nuts.',
      'They bury many nuts in the ground and under leaves.',
      'In the winter they dig up their **stored** nuts to eat.',
      'Squirrels are the cleverest animals in the park.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'stored', meaning: 'Saved to use later', lures: ['Lost forever', 'Cracked open', 'Bought at a store'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How squirrels save food for winter', lures: [['What acorns look like', 'too-narrow'], ['How trees grow', 'word-match'], ['How bears sleep', 'plausible']], evidence: [1, 2, 3], kind: 'stated', explain: 'Most of the passage tells how squirrels gather, bury and dig up nuts.' },
      { step: 'Nb', prompt: 'Which detail tells where squirrels hide nuts?', answer: 'In the ground and under leaves', lures: [['Up in their nests', 'plausible'], ['Inside rocks', 'plausible'], ['In a pond', 'plausible']], evidence: [2], kind: 'stated', explain: 'The passage says they bury nuts in the ground and under leaves.' },
      { step: 'Nb', prompt: 'Which detail tells what squirrels eat?', answer: 'Nuts', lures: [['Grass', 'plausible'], ['Fish', 'plausible'], ['Leaves', 'word-match']], evidence: [0], kind: 'stated', explain: 'The first sentence says gray squirrels eat nuts.' },
      { step: 'Nc', prompt: 'What do squirrels do first in the fall?', answer: 'They gather nuts.', lures: [['They dig up nuts.', 'other-character'], ['They go to sleep.', 'plausible'], ['They eat leaves.', 'plausible']], evidence: [1, 2], kind: 'stated', explain: 'In the fall they gather nuts. Then they bury them.' },
      { step: 'Nd', prompt: 'Why do squirrels bury nuts in the fall?', answer: 'So they have food in the winter', lures: [['So the nuts grow into trees', 'plausible'], ['Because the nuts are bad', 'plausible'], ['To play a game', 'plausible']], evidence: [2, 3], kind: 'stated', explain: 'In the winter they dig up their stored nuts to eat.' },
      { step: 'Nf', prompt: 'What does the author think about squirrels?', answer: 'They are the cleverest animals in the park.', lures: [['They are lazy.', 'opposite'], ['They are too loud.', 'plausible'], ['They are sad in winter.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says squirrels are the cleverest animals in the park.' },
    ],
  },
  {
    id: 'skunk',
    heading: 'The Skunk’s Secret',
    picture: '🦨',
    caption: 'A skunk lifts its striped tail.',
    sentences: [
      'A skunk has black fur with white stripes.',
      'It hunts for beetles and grubs at night.',
      'When a skunk is in danger, it sprays something with a strong smell.',
      'This **scent** makes other animals run away.',
      'Skunks are the most polite animals in the woods.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'scent', meaning: 'A smell', lures: ['A kind of bug', 'A white stripe', 'A loud noise'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How skunks live and stay safe', lures: [['What beetles eat', 'word-match'], ['Why fur is black', 'too-narrow'], ['How owls hunt', 'plausible']], evidence: [0, 1, 2, 3], kind: 'stated', explain: 'The passage tells what skunks look like, what they eat and how they stay safe.' },
      { step: 'Nb', prompt: 'Which detail tells how a skunk stays safe?', answer: 'It sprays something with a strong smell.', lures: [['It has white stripes.', 'word-match'], ['It runs very fast.', 'plausible'], ['It climbs a tree.', 'plausible']], evidence: [2], kind: 'stated', explain: 'When a skunk is in danger, it sprays something with a strong smell.' },
      { step: 'Nb', prompt: 'Which detail tells what skunks eat?', answer: 'Beetles and grubs', lures: [['Nuts and seeds', 'plausible'], ['Fish', 'plausible'], ['Grass', 'plausible']], evidence: [1], kind: 'stated', explain: 'The passage says it hunts for beetles and grubs.' },
      { step: 'Nc', prompt: 'When does a skunk hunt for food?', answer: 'At night', lures: [['In the morning', 'plausible'], ['At noon', 'plausible'], ['Only in winter', 'plausible']], evidence: [1], kind: 'stated', explain: 'The passage says it hunts for beetles and grubs at night.' },
      { step: 'Nd', prompt: 'What happens when a skunk sprays its scent?', answer: 'Other animals run away.', lures: [['The skunk falls asleep.', 'plausible'], ['Other animals come closer.', 'opposite'], ['It starts to rain.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The scent makes other animals run away.' },
      { step: 'Nf', prompt: 'What does the author think about skunks?', answer: 'They are the most polite animals in the woods.', lures: [['They are mean.', 'opposite'], ['They are ugly.', 'plausible'], ['They are lazy.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says skunks are the most polite animals in the woods.' },
    ],
  },
  {
    id: 'porcupine',
    heading: 'A Coat of Quills',
    picture: '🦔',
    caption: 'A porcupine sits on a branch with its quills up.',
    sentences: [
      'A porcupine is covered with sharp **quills**.',
      'It moves slowly and eats the bark of trees.',
      'When an enemy comes near, the porcupine makes its quills stand up.',
      'The sharp quills hurt, so the enemy leaves it alone.',
      'A porcupine has the strangest coat of any animal.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'quills', meaning: 'Sharp spines on an animal’s body', lures: ['Soft feathers', 'Long claws', 'Pieces of bark'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How porcupines use their quills to stay safe', lures: [['What tree bark is like', 'word-match'], ['Why porcupines are slow', 'too-narrow'], ['How rabbits hide', 'plausible']], evidence: [0, 2, 3], kind: 'stated', explain: 'Most of the passage is about the porcupine’s sharp quills and how they keep it safe.' },
      { step: 'Nb', prompt: 'Which detail tells what porcupines eat?', answer: 'The bark of trees', lures: [['Bugs and worms', 'plausible'], ['Fish', 'plausible'], ['Quills', 'word-match']], evidence: [1], kind: 'stated', explain: 'The passage says it eats the bark of trees.' },
      { step: 'Nb', prompt: 'Which detail tells how a porcupine moves?', answer: 'It moves slowly.', lures: [['It hops quickly.', 'opposite'], ['It swims fast.', 'plausible'], ['It flies.', 'plausible']], evidence: [1], kind: 'stated', explain: 'The passage says it moves slowly.' },
      { step: 'Nc', prompt: 'What does a porcupine do when an enemy comes near?', answer: 'It makes its quills stand up.', lures: [['It runs away fast.', 'plausible'], ['It climbs down the tree.', 'plausible'], ['It eats some bark.', 'word-match']], evidence: [2], kind: 'stated', explain: 'When an enemy comes near, the porcupine makes its quills stand up.' },
      { step: 'Nd', prompt: 'Why do enemies leave a porcupine alone?', answer: 'The sharp quills hurt.', lures: [['It smells bad.', 'plausible'], ['It is too big.', 'plausible'], ['It hides in a hole.', 'plausible']], evidence: [3], kind: 'stated', explain: 'The sharp quills hurt, so the enemy leaves it alone.' },
      { step: 'Nf', prompt: 'What does the author think about the porcupine’s coat?', answer: 'It is the strangest coat of any animal.', lures: [['It is soft and warm.', 'plausible'], ['It is too heavy.', 'plausible'], ['It is boring.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says the porcupine has the strangest coat of any animal.' },
    ],
  },
  {
    id: 'opossum',
    heading: 'Opossum Babies',
    picture: '🐾',
    caption: 'A mother opossum carries her babies on her back.',
    sentences: [
      'An opossum has a long tail with no fur on it.',
      'A mother opossum has a **pouch**, like a pocket, on her belly.',
      'Her tiny babies live in the pouch at first.',
      'When they get bigger, they ride on her back.',
      'Baby opossums are the funniest babies in the woods.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'pouch', meaning: 'A pocket on an animal’s body', lures: ['A long tail', 'A nest in a tree', 'A baby animal'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How a mother opossum carries her babies', lures: [['Why the opossum’s tail has no fur', 'too-narrow'], ['How to sew a pocket', 'word-match'], ['How birds feed their babies', 'plausible']], evidence: [1, 2, 3], kind: 'stated', explain: 'Most of the passage tells where opossum babies live as they grow.' },
      { step: 'Nb', prompt: 'Which detail tells where tiny opossum babies live?', answer: 'In their mother’s pouch', lures: [['In a hole in the ground', 'plausible'], ['In a nest of leaves', 'plausible'], ['On a long tail', 'word-match']], evidence: [2], kind: 'stated', explain: 'The passage says her tiny babies live in the pouch at first.' },
      { step: 'Nb', prompt: 'Which detail tells what an opossum’s tail is like?', answer: 'It is long with no fur.', lures: [['It is short and fluffy.', 'opposite'], ['It is striped.', 'plausible'], ['It has quills.', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence says an opossum has a long tail with no fur on it.' },
      { step: 'Nc', prompt: 'Where do the babies go after they get bigger?', answer: 'They ride on their mother’s back.', lures: [['They go back in the pouch.', 'opposite'], ['They live alone in a tree.', 'plausible'], ['They dig a hole.', 'plausible']], evidence: [3], kind: 'stated', explain: 'When they get bigger, they ride on her back.' },
      { step: 'Nd', prompt: 'Why do the babies stop living in the pouch?', answer: 'They get bigger.', lures: [['The pouch gets wet.', 'plausible'], ['They want to swim.', 'plausible'], ['Their mother is sleepy.', 'plausible']], evidence: [3], kind: 'stated', explain: 'When they get bigger, they ride on her back instead.' },
      { step: 'Nf', prompt: 'What does the author think about baby opossums?', answer: 'They are the funniest babies in the woods.', lures: [['They are scary.', 'plausible'], ['They are too small.', 'plausible'], ['They are noisy.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says baby opossums are the funniest babies in the woods.' },
    ],
  },
  {
    id: 'rabbit',
    heading: 'How Rabbits Stay Safe',
    picture: '🐇',
    caption: 'A cottontail rabbit sits still in the grass.',
    sentences: [
      'A cottontail rabbit has brown and gray fur and a short white tail.',
      'When a fox comes near, the rabbit sits very still.',
      'Its fur matches the ground, so it is hard to see.',
      'If the fox gets too close, the rabbit **dashes** away into the bushes.',
      'Cottontails are the cutest animals in the meadow.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'dashes', meaning: 'Runs very fast', lures: ['Sits very still', 'Falls asleep', 'Eats some grass'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How rabbits stay safe from foxes', lures: [['What a rabbit’s tail looks like', 'too-narrow'], ['How foxes hunt mice', 'word-match'], ['How bushes grow', 'plausible']], evidence: [1, 2, 3], kind: 'stated', explain: 'Most of the passage tells what a rabbit does to stay safe from a fox.' },
      { step: 'Nb', prompt: 'Which detail tells why a rabbit is hard to see?', answer: 'Its fur matches the ground.', lures: [['Its tail is white.', 'word-match'], ['It is very big.', 'opposite'], ['It lives in a tree.', 'plausible']], evidence: [2], kind: 'stated', explain: 'The passage says its fur matches the ground, so it is hard to see.' },
      { step: 'Nb', prompt: 'Which detail tells what a cottontail looks like?', answer: 'It has brown and gray fur and a short white tail.', lures: [['It has black fur with white stripes.', 'plausible'], ['It has sharp quills.', 'plausible'], ['It has a long tail with no fur.', 'plausible']], evidence: [0], kind: 'stated', explain: 'The first sentence tells what a cottontail looks like.' },
      { step: 'Nc', prompt: 'What does a rabbit do first when a fox comes near?', answer: 'It sits very still.', lures: [['It dashes into the bushes.', 'too-narrow'], ['It digs a hole.', 'plausible'], ['It chases the fox.', 'opposite']], evidence: [1, 3], kind: 'stated', explain: 'First the rabbit sits very still. It only dashes away if the fox gets too close.' },
      { step: 'Nd', prompt: 'What makes the rabbit dash into the bushes?', answer: 'The fox gets too close.', lures: [['It gets hungry.', 'plausible'], ['It starts to rain.', 'plausible'], ['Its fur gets wet.', 'plausible']], evidence: [3], kind: 'stated', explain: 'If the fox gets too close, the rabbit dashes away into the bushes.' },
      { step: 'Nf', prompt: 'What does the author think about cottontails?', answer: 'They are the cutest animals in the meadow.', lures: [['They are too slow.', 'opposite'], ['They are mean.', 'plausible'], ['They are boring.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says cottontails are the cutest animals in the meadow.' },
    ],
  },
  {
    id: 'bat',
    heading: 'Bats at Night',
    picture: '🦇',
    caption: 'A bat hangs upside down from a branch.',
    sentences: [
      'A bat is the only furry animal that can really fly.',
      'In the daytime, a bat sleeps hanging upside down by its toes.',
      'At dusk, it wakes up and flies out to hunt.',
      'It catches **insects** like moths and mosquitoes in the air.',
      'Watching bats fly at dusk is the best part of a summer night.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'insects', meaning: 'Small bugs', lures: ['Small birds', 'Tree branches', 'Furry animals'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How bats sleep and hunt', lures: [['What moths eat', 'word-match'], ['How a bat holds on with its toes', 'too-narrow'], ['How birds build nests', 'plausible']], evidence: [1, 2, 3], kind: 'stated', explain: 'The passage tells when bats sleep and how they hunt.' },
      { step: 'Nb', prompt: 'Which detail tells how a bat sleeps?', answer: 'It hangs upside down by its toes.', lures: [['It curls up in a hole.', 'plausible'], ['It lies in a nest.', 'plausible'], ['It flies in the air.', 'word-match']], evidence: [1], kind: 'stated', explain: 'The passage says a bat sleeps hanging upside down by its toes.' },
      { step: 'Nb', prompt: 'Which detail tells what bats eat?', answer: 'Insects like moths and mosquitoes', lures: [['Nuts and seeds', 'plausible'], ['Fish', 'plausible'], ['Leaves', 'plausible']], evidence: [3], kind: 'stated', explain: 'The passage says bats catch insects like moths and mosquitoes.' },
      { step: 'Nc', prompt: 'What does a bat do after it wakes up at dusk?', answer: 'It flies out to hunt.', lures: [['It goes back to sleep.', 'opposite'], ['It hangs by its toes.', 'word-match'], ['It builds a nest.', 'plausible']], evidence: [2], kind: 'stated', explain: 'At dusk, it wakes up and flies out to hunt.' },
      { step: 'Nd', prompt: 'Why do bats fly out at dusk?', answer: 'To hunt for insects', lures: [['To find a new home', 'plausible'], ['To get warm in the sun', 'opposite'], ['To play with birds', 'plausible']], evidence: [2, 3], kind: 'stated', explain: 'At dusk a bat flies out to hunt, and it catches insects in the air.' },
      { step: 'Nf', prompt: 'What does the author think about watching bats?', answer: 'It is the best part of a summer night.', lures: [['It is scary.', 'opposite'], ['It is boring.', 'plausible'], ['It is too hard.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says watching bats is the best part of a summer night.' },
    ],
  },
  {
    id: 'mole',
    heading: 'Digging Under the Ground',
    picture: '🕳️',
    caption: 'A raised ridge in a lawn shows where a mole is digging.',
    sentences: [
      'A mole lives under the ground.',
      'It has big front feet that are made for digging.',
      'It digs long **tunnels** just under the grass.',
      'As it digs, it eats the worms and grubs it finds.',
      'Moles are the hardest workers in the garden.',
    ],
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    word: { term: 'tunnels', meaning: 'Long holes under the ground', lures: ['Tall piles of dirt', 'Small worms', 'Big front feet'] },
    opinion: 4,
    questions: [
      { step: 'Na', prompt: 'What is this passage mostly about?', answer: 'How moles live and dig under the ground', lures: [['What worms eat', 'word-match'], ['Why grass is green', 'plausible'], ['The size of a mole’s feet', 'too-narrow']], evidence: [0, 1, 2, 3], kind: 'stated', explain: 'The passage tells how a mole lives and digs under the ground.' },
      { step: 'Nb', prompt: 'Which detail tells how a mole is made for digging?', answer: 'It has big front feet.', lures: [['It has a long tail.', 'plausible'], ['It has sharp quills.', 'plausible'], ['It eats worms.', 'word-match']], evidence: [1], kind: 'stated', explain: 'The passage says it has big front feet that are made for digging.' },
      { step: 'Nb', prompt: 'Which detail tells what moles eat?', answer: 'Worms and grubs', lures: [['Grass', 'word-match'], ['Nuts', 'plausible'], ['Fish', 'plausible']], evidence: [3], kind: 'stated', explain: 'The passage says it eats the worms and grubs it finds.' },
      { step: 'Nc', prompt: 'What does a mole do while it digs?', answer: 'It eats the worms it finds.', lures: [['It sleeps.', 'plausible'], ['It climbs up to the grass.', 'plausible'], ['It builds a nest.', 'plausible']], evidence: [3], kind: 'stated', explain: 'As it digs, it eats the worms and grubs it finds.' },
      { step: 'Nd', prompt: 'Why can a mole dig so well?', answer: 'Its front feet are made for digging.', lures: [['It is very big.', 'plausible'], ['It has strong teeth.', 'plausible'], ['It is very hungry.', 'plausible']], evidence: [1], kind: 'stated', explain: 'Its big front feet are made for digging.' },
      { step: 'Nf', prompt: 'What does the author think about moles?', answer: 'They are the hardest workers in the garden.', lures: [['They are lazy.', 'opposite'], ['They are pests.', 'plausible'], ['They are too small.', 'plausible']], evidence: [4], kind: 'stated', explain: 'The author says moles are the hardest workers in the garden.' },
    ],
  },
];

/** Questions built from each passage's data: the bold word, the caption and the opinion. */
export function factQuestions(p: FactPassage, others: FactPassage[]): PassageQuestion[] {
  const facts = p.sentences.map((_, i) => i).filter((i) => i !== p.opinion);
  const plain = (s: string) => s.replace(/\*\*/g, '');
  const otherCaptions = others.filter((o) => o.id !== p.id).map((o) => o.caption);
  return [
    {
      step: 'Ne',
      prompt: `What does the bold word "${p.word.term}" mean?`,
      answer: p.word.meaning,
      lures: p.word.lures.map((l) => [l, 'plausible'] as [string, 'plausible']),
      evidence: [p.sentences.findIndex((s) => s.includes(`**${p.word.term}**`))],
      kind: 'inferred',
      explain: `Read the sentence around "${p.word.term}." It tells you that it means: ${p.word.meaning.toLowerCase()}.`,
    },
    {
      step: 'Ne',
      prompt: 'Read the caption under the picture. What does the picture show?',
      answer: p.caption,
      lures: otherCaptions.slice(0, 3).map((c) => [c, 'word-match'] as [string, 'word-match']),
      evidence: ['caption'],
      kind: 'stated',
      explain: 'A caption is the line under a picture. It tells what the picture shows.',
    },
    {
      step: 'Nf',
      prompt: 'Which sentence is an opinion?',
      answer: plain(p.sentences[p.opinion]),
      lures: facts.slice(0, 3).map((i) => [plain(p.sentences[i]), 'plausible'] as [string, 'plausible']),
      evidence: [p.opinion],
      kind: 'stated',
      explain: 'An opinion tells what someone thinks or feels. You can check a fact, but not an opinion.',
    },
  ];
}
