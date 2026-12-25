# tap-addict

Merging-style tap game inspired by *Tasty Travels: Merge*.

## Fial Context

- **Namespace:** `fial:///games/`. Start with `fial read fial:///games/index.md` and `fial read fial:///games/repos/tap-addict.md`.
- **Daemon:** each developer runs their own `fiald`, reached through `$FIAL_HOST` (default `unix://~/.fial/fial.sock`). If `fial ping` fails, run `/fial` to set it up.
- **Legend:** read `fial:///LEGEND.md` before creating new paths so bucket names stay consistent.
- **When to read:** at session start, before designing mechanics or changing architecture, and before picking up WIP work.
- **When to write:** game mechanics specs and WIP plans to `features/`, ADRs and tech trade-offs to `decisions/`, repo architecture/gotchas/commands to `repos/tap-addict.md`, and session handoffs to `scratch/`.
