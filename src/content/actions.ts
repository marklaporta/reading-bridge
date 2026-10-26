// Level 5: the feeling is never named; she works it out from what the character does.
// Each cue lists close feelings that are still clearly wrong for it, so the
// "close choice" step never makes two answers defensible.
export interface ActionCue {
  feeling: string;
  event: (n: string) => string;
  reaction: (n: string) => string;
  why: string;
  closeLures: string[];
}

export const ACTION_CUES: ActionCue[] = [
  { feeling: 'sad', event: (n) => `${n}'s ice cream fell on the ground.`, reaction: (n) => `${n} started to cry.`, why: 'People often cry when they feel sad.', closeLures: ['tired', 'worried'] },
  { feeling: 'sad', event: (n) => `${n}'s best friend moved far away.`, reaction: (n) => `${n} looked down and did not want to play.`, why: 'Looking down and not wanting to play show someone is sad.', closeLures: ['angry', 'scared'] },
  { feeling: 'happy', event: (n) => `${n} got a new puppy.`, reaction: (n) => `${n} smiled a big smile.`, why: 'A big smile shows someone is happy.', closeLures: ['calm', 'proud'] },
  { feeling: 'happy', event: (n) => `${n}'s grandma came to visit.`, reaction: (n) => `${n} laughed and gave Grandma a big hug.`, why: 'Laughing and hugging show someone is happy.', closeLures: ['calm', 'proud'] },
  { feeling: 'scared', event: (n) => `A big dog barked at ${n}.`, reaction: (n) => `${n} shook and hid behind a tree.`, why: 'Shaking and hiding show someone is scared.', closeLures: ['tired', 'angry'] },
  { feeling: 'scared', event: () => 'The lights went out in the storm.', reaction: (n) => `${n} screamed and pulled the blanket up tight.`, why: 'Screaming and hiding under a blanket show someone is scared.', closeLures: ['tired', 'sad'] },
  { feeling: 'angry', event: (n) => `Someone broke ${n}'s new kite.`, reaction: (n) => `${n} stomped and yelled, "That's not fair!"`, why: 'Stomping and yelling show someone is angry.', closeLures: ['scared', 'tired'] },
  { feeling: 'angry', event: (n) => `A boy cut in front of ${n} in line.`, reaction: (n) => `${n} frowned and crossed both arms.`, why: 'A frown and crossed arms show someone is angry.', closeLures: ['scared', 'tired'] },
  { feeling: 'tired', event: (n) => `${n} played soccer all day.`, reaction: (n) => `${n} yawned and fell asleep on the couch.`, why: 'Yawning and falling asleep show someone is tired.', closeLures: ['sad', 'scared'] },
  { feeling: 'tired', event: (n) => `${n} stayed up very late.`, reaction: (n) => `At breakfast, ${n}'s eyes kept closing.`, why: 'Eyes that keep closing show someone is tired.', closeLures: ['scared', 'angry'] },
  { feeling: 'excited', event: (n) => `Tomorrow was ${n}'s birthday party.`, reaction: (n) => `${n} jumped up and down and could not sit still.`, why: 'Jumping and not sitting still show someone is excited.', closeLures: ['calm', 'proud'] },
  { feeling: 'excited', event: () => 'The circus was coming to town.', reaction: (n) => `${n} counted the days and talked about the circus all the time.`, why: 'Counting the days and talking about it all the time show someone is excited.', closeLures: ['calm', 'proud'] },
];
