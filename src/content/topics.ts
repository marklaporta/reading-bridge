import generated from './topics.json';

export const TOPICS = generated.topics;
export type TopicId = keyof typeof TOPICS;

/** Empty is intentional for texts without enough topic evidence. */
export const passageTopics = (id: string): TopicId[] => ((generated.passages as Record<string, string[]>)[id] ?? []) as TopicId[];
