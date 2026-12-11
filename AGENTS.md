<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## FridgeChef architecture
- Serve the imported legacy website in a same-origin full-screen iframe; keeping its DOM, scripts and styles isolated preserves its existing appearance and workflows.
- Keep assistant processing in a TanStack server route and Gemini calls in server-only modules; platform deployment does not support adding new Supabase Edge Functions.
- Index immutable original website documents offline with the same Gemini embedding model and native dimension used for queries; never seed data during page loads.
- Treat browser inventory as a validated visitor-owned snapshot, never as authoritative recipe or website knowledge; isolate it using a server-issued HttpOnly session token and service-only database access.
- Require server domain classification, pgvector retrieval, sufficiency validation and exact source-excerpt verification before returning assistant answers; never expose model-generated facts without source validation.
