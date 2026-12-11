# FridgeChef assistant

## What is preserved
The original public FridgeChef website was imported from https://jenishajohnson274-svg.github.io/Fridgechef/. Its HTML, recipe database, navigation, application script, styling, icons and images are preserved. Asset addresses were changed to stored copies. Only the assistant's request logic was changed. The surrounding application serves the original site without additional visual chrome.

## Knowledge and response rules
- 24 original recipes and 9 original website-text documents are indexed in the database.
- The embedding model for both documents and questions is Gemini Embedding 2, with its native 3072 dimensions.
- Domain validation runs on the server: deterministic rejection of explicitly unrelated/injection requests, then a strict Gemini domain classifier.
- Questions are embedded and searched through PostgreSQL pgvector cosine similarity.
- Fridge quantities and dates come from the visitor's existing live inventory, validated server-side and isolated with a random HttpOnly cookie. Browser-supplied recipes, instructions, documents and history are rejected.
- Private snapshots are valid for one hour and removed on subsequent assistant activity after they expire. They cannot be read by browser database clients.
- Gemini selects only relevant numbered lines from retrieved sources. The server verifies each source identifier and line number, then copies the actual stored text into the answer. Invented or unsupported selections fail closed with the specified insufficient-knowledge message.
- Out-of-scope questions receive exactly the requested refusal. A missing requested fact or recipe receives exactly the requested insufficient-knowledge message. No unrestricted general-purpose model answer is displayed.
- Food storage, substitutions and shopping suggestions require supporting existing data; no new knowledge or recipes have been fabricated.

## Hosting boundary
This project's assistant runs as a TanStack Start server route on Lovable Cloud, rather than a new Supabase Edge Function, because this project's supported server architecture requires it. Gemini is accessed securely through Lovable's AI service, so no private Gemini key enters the browser.

The original independently hosted GitHub Pages website has NOT been edited or deployed by this project. Publishing this project makes this preserved copy and its assistant available. Changing the separate GitHub Pages site requires access to deploy changes to its repository and a suitable public backend configuration; this implementation intentionally only permits same-origin assistant requests and cannot be pointed at an external origin without an explicit deployment integration.

## Offline indexing
`bun scripts/index-fridgechef.ts` indexes only `src/lib/fridgechef/knowledge.json`. It requires server-only database configuration and the managed AI credential. It is not exposed as an HTTP endpoint or called on page load. Update the actual source knowledge and rerun it when the original recipe database changes.

## Verification
Unit tests cover exact refusals, unrelated questions, mixed-domain injection attempts, unsupported source excerpts, nonexistent recipes, forged browser documents, real quantities and expiry dates. Browser verification uses the unchanged chat window and actual Fetch/XHR requests; screenshots and temporary diagnostic output are kept outside the source project.
