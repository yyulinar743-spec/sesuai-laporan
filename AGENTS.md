<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- VerifiKelapa rules live as pure functions in src/lib/vk/engine.ts; UI only calls them via the localStorage store — keeps rules testable (src/lib/vk/engine.test.ts mirrors report Tabel 5.3/5.4).

- Share educational tables and report content through browser-safe modules so the knowledge page, report and slides stay consistent.
- Extend the pure engine with optional inspection records and optional color configuration to preserve legacy rule scenarios and stored demo batches.
