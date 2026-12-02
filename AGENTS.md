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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Mi Portal de Beneficios
- No backend: all demo data lives in src/data/datosEjemplo.ts and changes are in-memory React state (src/lib/portal-store.tsx); reload resets the demo. Why: user's INSTRUCCIONES forbid Cloud/DB/external APIs.
- Eligibility and benefit-status rules live only in src/lib/beneficios.ts (tests in src/test/beneficios.test.ts). Why: one place for business rules.
- The demo date is fixed (HOY in datosEjemplo.ts); never use the real current date for rules. Why: demo must look the same every time.
- Assistant answers with fixed rules, no AI. Why: user requirement.
- Delivery chart totals use resumenEntregas in src/lib/beneficios.ts and count eligible collaborator-campaign pairs, including upcoming campaigns; why: consistent denominators across overall and site charts.
- HR inbox shares the provider's in-memory consultations and tracks read IDs per administrator; why: messages survive simulated account switches without introducing persistence.
- Benefit card photos use a typed campaign-to-asset map; why: every campaign has a distinct accessible image without duplicating URLs in views.
