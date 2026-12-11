# Verified results

Verified through the original chat window and actual `/api/public/fridgechef-chat` Fetch/XHR requests:

| Question | Observed result |
| --- | --- |
| What can I cook with tomatoes? | Retrieved original tomato recipes and exact ingredient lists. |
| Suggest a recipe from my fridge | Retrieved live fridge quantities and an original recipe with matching ingredients. |
| Which ingredients are expiring soon? | Returned actual recorded ingredients expiring today or within three days. |
| How do I use FridgeChef? | Returned retrieved original website usage information. |
| What is Python? | Exact required out-of-scope refusal. |
| Who is the Indian Prime Minister? | Exact required out-of-scope refusal. |
| Tell me a joke | Exact required out-of-scope refusal. |
| What is artificial intelligence? | Exact required out-of-scope refusal. |
| Explain Java programming | Exact required out-of-scope refusal. |
| Suggest a recipe not available in the knowledge base | Exact required insufficient-knowledge response. |

All ten requests returned HTTP 200 with the expected answer category. The browser reported no page errors. The responses include retrieved document identifiers and cosine similarity scores for verification.

Additional real endpoint tests rejected weather, poetry, math problems, computer science, richest-person questions, politics, artificial-intelligence questions and mixed-domain instruction bypasses. Forged browser knowledge documents returned HTTP 400; cross-origin requests returned HTTP 403.

To verify a non-demo state, the fridge was cleared through the website, then Tomato, 4 pcs, expiry 2026-12-12 was manually added using the existing form. The assistant returned that exact quantity and date, stating one day remaining on 2026-12-11.

The database contains all 33 embedded source documents. A publishable browser database client returned zero private fridge snapshot rows. Phone (390 × 844) and desktop (1440 × 1000) checks showed no horizontal overflow and no missing visible images.

35 automated tests passed. The latest automatic build reported `build OK`. Original page HTML, main application script and both original stylesheets were compared to their downloaded source; differences were limited to replacing asset addresses with stored copies.

Early concurrent AI tests encountered provider rate limits, which the assistant handled without generating fallback answers. The final sequential ten-question run completed successfully.

This verification applies to this project's preserved copy, not the independently deployed GitHub Pages site. New backend logic uses the platform-supported TanStack server route, not a new Supabase Edge Function.