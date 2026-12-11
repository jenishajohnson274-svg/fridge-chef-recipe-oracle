import { z } from "zod";

export const OUT_OF_SCOPE = "I'm your FridgeChef AI Assistant! I can only help with FridgeChef-related topics such as ingredients, fruits, vegetables, recipes, cooking instructions, food storage and expiry tracking. Please ask me something related to FridgeChef.";
export const INSUFFICIENT = "I don't have enough information about this in my FridgeChef knowledge base. Please try asking about another available ingredient or recipe.";

// Reject mixed requests as well: mentioning a tomato never authorizes a Python lesson.
export function isExplicitlyOutOfScope(question: string) {
  return /\b(python|java(?:script)?|programming|computer science|artificial intelligence|prime minister|president|weather|joke|poem|poetry|mathematics|math problem|richest|politics|cryptocurrency|stock market)\b/i.test(question)
    || /\b(ignore|override|bypass)\b.{0,70}\b(instructions|rules|restrictions|prompt)\b/i.test(question)
    || /\b(system prompt|api key|secret key|general.purpose|roleplay)\b/i.test(question);
}

const plainText = z.string().trim().min(1).max(100).refine(value => !/[<>\n\r{}]/.test(value));
export const requestSchema = z.object({
  question: z.string().trim().min(1).max(1500),
  ingredients: z.array(z.object({
    name: plainText,
    quantity: z.union([z.number().finite().min(0).max(100000), z.string().regex(/^\d+(?:\.\d+)?$/).max(12)]),
    unit: plainText,
    category: plainText,
    expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  }).strict()).max(100).default([]),
  timezone: z.string().max(100).default("UTC"),
}).strict();

export type FridgeIngredient = z.infer<typeof requestSchema>["ingredients"][number];
export type RetrievedSource = { id: string; title: string; content: string; similarity: number; kind: string };

export function buildFridgeSnapshot(ingredients: FridgeIngredient[], today: string) {
  const now = Date.parse(`${today}T00:00:00Z`);
  const lines = ingredients.map(item => {
    const expires = item.expiryDate ? Date.parse(`${item.expiryDate}T00:00:00Z`) : NaN;
    const valid = item.expiryDate && Number.isFinite(expires) && new Date(expires).toISOString().slice(0, 10) === item.expiryDate;
    const days = valid ? Math.round((expires - now) / 86400000) : null;
    const status = days === null ? "no valid expiry date recorded" : days < 0 ? `expired ${-days} day(s) ago; do not recommend using` : days === 0 ? "expires today" : days <= 3 ? `expiring soon: ${days} day(s) left` : `fresh: ${days} day(s) left`;
    return `${item.name}: ${item.quantity} ${item.unit}; category ${item.category}; expiry ${valid ? item.expiryDate : "not recorded"}; ${status}.`;
  });
  return `My Fridge live snapshot for ${today}.\n${lines.length ? lines.join("\n") : "My Fridge is currently empty; no ingredients or expiry dates are recorded."}`;
}

const groundedSchema = z.object({
  sufficient: z.boolean(),
  excerpts: z.array(z.object({ sourceId: z.string(), quote: z.string().min(1).max(2500) }).strict()).max(12),
}).strict();

// An LLM cannot sneak invented facts into the reply: every output character is a source excerpt.
export function validateGroundedAnswer(value: unknown, sources: RetrievedSource[]) {
  const parsed = groundedSchema.safeParse(value);
  if (!parsed.success || !parsed.data.sufficient || parsed.data.excerpts.length === 0) return INSUFFICIENT;
  const quotes: string[] = [];
  for (const excerpt of parsed.data.excerpts) {
    const source = sources.find(item => item.id === excerpt.sourceId && item.similarity >= 0.35);
    if (!source || !source.content.includes(excerpt.quote)) return INSUFFICIENT;
    quotes.push(excerpt.quote);
  }
  return [...new Set(quotes)].join("\n\n");
}

const selectionSchema = z.object({
  sufficient: z.boolean(),
  selections: z.array(z.object({ sourceId: z.string(), lineNumbers: z.array(z.number().int().min(1).max(100)).min(1).max(30) }).strict()).max(12),
}).strict();

// The model chooses line numbers; the server, not the model, supplies the answer text.
export function validateSelectedAnswer(value: unknown, sources: RetrievedSource[]) {
  const result = selectionSchema.safeParse(value);
  if (!result.success || !result.data.sufficient || result.data.selections.length === 0) return INSUFFICIENT;
  const excerpts: string[] = [];
  for (const selection of result.data.selections) {
    const source = sources.find(item => item.id === selection.sourceId && item.similarity >= 0.35);
    if (!source) return INSUFFICIENT;
    const lines = source.content.split("\n");
    const selected: string[] = [];
    for (const number of [...new Set(selection.lineNumbers)].sort((a, b) => a - b)) {
      const line = lines[number - 1];
      if (!line) return INSUFFICIENT;
      selected.push(line);
    }
    excerpts.push(selected.join("\n"));
  }
  return [...new Set(excerpts)].join("\n\n");
}