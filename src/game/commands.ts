import { z } from 'zod';

const person = z.enum(['hall', 'garden', 'library']);
const thing = z.enum(['herb', 'flower', 'health', 'mana', 'soul', 'lotus', 'token']);
const timing = z.number().min(0).max(100);
const choice = z.union([z.literal(0), z.literal(1)]);
const index = (max: number) => z.number().int().min(0).max(max);
const words = z.string().trim().min(1).max(80).regex(/^[^\p{C}\r\n]+$/u);

export const commandSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('load') }),
  z.object({ type: z.literal('rename'), name: z.string().trim().regex(/^[\p{Script=Han}a-zA-Z0-9·]{2,6}$/u) }),
  z.object({ type: z.literal('root'), index: index(4) }),
  z.object({ type: z.literal('meditate'), long: z.boolean() }),
  z.object({ type: z.literal('advance'), timing }),
  z.object({ type: z.literal('gather') }),
  z.object({ type: z.literal('craft'), recipe: index(2), timing }),
  z.object({ type: z.literal('learn'), skill: index(3) }),
  z.object({ type: z.literal('use'), item: thing }),
  z.object({ type: z.literal('trade'), item: thing, sell: z.boolean(), amount: z.union([z.literal(1), z.literal(5)]) }),
  z.object({ type: z.literal('exchange') }),
  z.object({ type: z.literal('ore'), stone: index(2) }),
  z.object({ type: z.literal('story'), who: person, choice }),
  z.object({ type: z.literal('talk'), who: person, words }),
  z.object({ type: z.literal('present'), who: person }),
  z.object({ type: z.literal('bond'), who: person }),
  z.object({ type: z.literal('enter'), zone: index(2) }),
  z.object({ type: z.literal('encounter'), choice }),
  z.object({ type: z.literal('cast'), skill: index(3), timing }),
  z.object({ type: z.literal('leave') }),
  z.object({ type: z.literal('daily') }),
  z.object({ type: z.literal('letter'), index: index(4) }),
  z.object({ type: z.literal('side'), index: index(2) }),
  z.object({ type: z.literal('broadcast'), words }),
  z.object({ type: z.literal('reset') }),
]);
export const requestSchema = z.object({ action: commandSchema, version: z.number().int().nonnegative() });
export type Command = z.infer<typeof commandSchema>;
