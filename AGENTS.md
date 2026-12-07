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
- VerifiKelapa rules remain pure functions in src/lib/vk/engine.ts; authenticated batch, inspection, and ledger state uses one per-account Cloud snapshot, while browser storage is reserved for clearly labeled demo sessions, preserving the existing rules and preventing demo data from entering user accounts.
- Database row policies and the protected user_roles table enforce account boundaries; UI checks only guide navigation because route checks alone cannot secure stored data.
- Public QR summaries are stored separately from private account snapshots and contain only approved fields, preventing public scans from exposing private workspace data.
- Chat uses per-user conversation and message records with row-scoped realtime subscriptions, keeping history durable and scoped to the intended participants.
- Solana wallet actions run client-side through Phantom and the Solana SDK over the fixed HTTPS Devnet RPC; receipts stay device-local until authenticated Cloud ownership exists, and only RPC-confirmed memo transactions are labeled on-chain to avoid unsafe custody and false claims.

- Share educational tables and report content through browser-safe modules so the knowledge page, report and slides stay consistent.
- Extend the pure engine with optional inspection records and optional color configuration to preserve legacy rule scenarios and stored demo batches.
