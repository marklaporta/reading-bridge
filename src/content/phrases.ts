// Word lists for two template lessons:
// - Idioms: a phrase that doesn't mean what it says, worked out from the sentence
//   after it (RL.3.4, L.3.5a). The literal reading is always one of the wrong choices.
// - Point of view: who is telling the story, a person in it ("I") or someone outside
//   it (RL.3.6). Each scene can be told either way.

export interface Idiom {
  phrase: string;
  meaning: string;
  /** What the words would mean if you read them word for word. */
  literal: string;
  /** Two sentences: the first uses the phrase, the second shows what it means. */
  story: (name: string) => [string, string];
  /** Group for meanings that are too alike to appear together. */
  group?: string;
}

export const IDIOMS: Idiom[] = [
  { phrase: 'a piece of cake', meaning: 'very easy', literal: 'a slice of dessert', story: (n) => [`${n} said the spelling test was a piece of cake.`, `${n} finished fast and got every word right.`] },
  { phrase: 'raining cats and dogs', meaning: 'raining very hard', literal: 'pets falling from the sky', story: (n) => [`It was raining cats and dogs when ${n} walked home.`, `${n}'s coat and shoes were soaking wet.`] },
  { phrase: 'under the weather', meaning: 'feeling sick', literal: 'standing under the clouds', story: (n) => [`${n} felt under the weather and stayed home from school.`, `${n} had a cough and went back to bed.`] },
  { phrase: 'hit the books', meaning: 'study hard', literal: 'smack some books', story: (n) => [`${n} had a big test, so it was time to hit the books.`, `${n} read every page twice before bed.`] },
  { phrase: 'let the cat out of the bag', meaning: 'told a secret', literal: 'opened a bag with a cat in it', group: 'secret', story: (n) => [`${n} let the cat out of the bag about the surprise party.`, `Now everyone knew about the party.`] },
  { phrase: 'spill the beans', meaning: 'tell a secret', literal: 'drop a bowl of beans', group: 'secret', story: (n) => [`"Please don't spill the beans about the gift," Mom told ${n}.`, `${n} kept the gift a secret all week.`] },
  { phrase: 'all ears', meaning: 'listening closely', literal: 'covered in ears', story: (n) => [`When Grandpa told the story, ${n} was all ears.`, `${n} sat still and heard every word.`] },
  { phrase: 'on cloud nine', meaning: 'very happy', literal: 'sitting on a cloud', story: (n) => [`${n} was on cloud nine after winning the race.`, `${n} smiled all day long.`] },
  { phrase: 'in hot water', meaning: 'in trouble', literal: 'in a hot bath', story: (n) => [`${n} was in hot water for breaking the window.`, `${n} had to say sorry and help fix it.`] },
  { phrase: 'butterflies in my stomach', meaning: 'nervous', literal: 'bugs inside my belly', story: (n) => [`"I have butterflies in my stomach," said ${n} before the play.`, `${n}'s hands shook a little before going on stage.`] },
  { phrase: 'lend a hand', meaning: 'help', literal: 'give someone your hand to keep', story: (n) => [`${n} asked Dad to lend a hand with the heavy box.`, `They carried the box inside together.`] },
  { phrase: 'keep an eye on', meaning: 'watch carefully', literal: 'put an eye on top of something', story: (n) => [`Mom asked ${n} to keep an eye on the baby.`, `${n} watched the baby the whole time.`] },
  { phrase: 'hold your horses', meaning: 'wait', literal: 'grab some horses', story: (n) => [`"Hold your horses!" said Mom when ${n} ran to the car.`, `${n} stopped and waited for Mom to get her keys.`] },
  { phrase: 'zip your lip', meaning: 'stop talking', literal: 'close a zipper on your mouth', story: (n) => [`"Zip your lip, ${n}," said the coach during the game.`, `${n} stopped talking and watched the coach.`] },
];

export interface Scene {
  /** First-person telling: the narrator is a person in the story. */
  first: (name: string, other: string) => string[];
  /** Third-person telling: someone outside the story tells it. */
  third: (name: string, other: string) => string[];
}

export const SCENES: Scene[] = [
  {
    first: (n, o) => [`My name is ${n}.`, `I went to the beach with ${o}.`, 'I built a big sand castle, but a wave knocked it down.'],
    third: (n, o) => [`${n} went to the beach with ${o}.`, `${n} built a big sand castle.`, 'Then a wave knocked it down.'],
  },
  {
    first: (n, o) => [`My name is ${n}.`, `Yesterday I helped ${o} bake bread.`, 'I mixed the flour, and the kitchen smelled great.'],
    third: (n, o) => [`${n} helped ${o} bake bread.`, `${n} mixed the flour.`, 'Soon the kitchen smelled great.'],
  },
  {
    first: (n, o) => [`I am ${n}, and I love my dog.`, `This morning ${o} and I took him to the park.`, 'He ran after a ball and rolled in the grass.'],
    third: (n, o) => [`${n} and ${o} took the dog to the park.`, 'The dog ran after a ball.', 'Then he rolled in the grass.'],
  },
  {
    first: (n, o) => [`My name is ${n}.`, `I lost my first tooth at lunch, and ${o} saw it fall out.`, 'I put the tooth in my pocket to keep it safe.'],
    third: (n, o) => [`${n} lost a tooth at lunch.`, `${o} saw it fall out.`, `${n} put the tooth in a pocket to keep it safe.`],
  },
  {
    first: (n, o) => [`I am ${n}.`, `On Saturday, ${o} and I planted seeds in the garden.`, 'I watered them every day until tiny green leaves came up.'],
    third: (n, o) => [`${n} and ${o} planted seeds in the garden.`, `${n} watered them every day.`, 'At last, tiny green leaves came up.'],
  },
  {
    first: (n, o) => [`My name is ${n}.`, `I was scared on the first day of school, but ${o} sat next to me.`, 'By lunch, we were friends.'],
    third: (n, o) => [`${n} was scared on the first day of school.`, `${o} sat next to ${n}.`, 'By lunch, they were friends.'],
  },
  {
    first: (n, o) => [`I am ${n}.`, `Last night ${o} and I saw a shooting star.`, 'I made a wish, but I will not tell anyone what it was.'],
    third: (n, o) => [`${n} and ${o} saw a shooting star.`, `${n} made a wish.`, `${n} did not tell anyone what it was.`],
  },
  {
    first: (n, o) => [`My name is ${n}.`, `I rode my bike without training wheels while ${o} cheered.`, 'I fell once, but I got back on and kept going.'],
    third: (n, o) => [`${n} rode a bike without training wheels.`, `${o} cheered.`, `${n} fell once but got back on and kept going.`],
  },
];
