/** Offline indexing only. Never called by page loads or public server endpoints. */
import { generateEmbeddings } from "@lovable.dev/ai-gateway";
import { createClient } from "@supabase/supabase-js";
import knowledge from "../src/lib/fridgechef/knowledge.json";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
if (!url || !key) throw new Error("Secure database configuration is required for indexing.");
const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  } },
});
for (let start = 0; start < knowledge.length; start += 8) {
  const batch = knowledge.slice(start, start + 8);
  const result = await generateEmbeddings({ model: "google/gemini-embedding-2", input: batch.map(doc => doc.content) });
  const rows = batch.map((doc, index) => {
    const embedding = result.data.find(item => item.index === index)?.embedding;
    if (!Array.isArray(embedding) || embedding.length !== 3072 || !embedding.every(Number.isFinite)) throw new Error("Invalid embedding size.");
    return { ...doc, embedding: JSON.stringify(embedding) };
  });
  const { error } = await client.from("fridgechef_knowledge").upsert(rows);
  if (error) throw new Error(error.message);
  console.log(`Indexed ${start + rows.length}/${knowledge.length} original FridgeChef documents.`);
}