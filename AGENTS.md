# Repository rules

## Identity

- Plugin id: `umarahzamy.sidebar`
- Title: `Sidebar`
- Requires: `pi.coding`, `pi.layout`, `pi.transcript`
- No public contract export; page-only plugin.
- Source: `git:github.com/umarahzamy/pi-roam-sidebar`

## Files

- `web.tsx` — hidden `SessionParts` observer, pane detection, sidebar toggle via built-in control.
- `messages.ts` — side entry title/catalog.
- `plugin.ts` — plugin name factory; must import nothing from the plugin.
- `docs/layout-contract.md` — pane ids, DOM assumptions and state machine.

## Stable contracts

- Hidden side entry: `SessionParts` contribution with token `ObserverPart` (`umarahzamy.sidebar.observer`), `DockToRightIcon`, `component: () => null`, `opens: "open"`, `commands: SidebarObserver`.
- Pane ids from built-in plugins:
  - Chat: `transcript`
  - Collapse targets: `side:pi.vcs.changes`, `side:pi.files.pane`, `side:pi.terminals.pane`
  - File views: prefix `side:pi.files.file/`
- DOM contracts (Pi Roam 1.12):
  - Session frame: `[data-coding-session]` with `dataset.codingSession === session`.
  - Pane body: `[data-pane-body]` with `dataset.pane`.
  - Pane tab: `[data-pane-tab]` with `dataset.paneTab`.
  - Pane group: `[data-pane-group]`; focused group `[data-pane-group][data-focused]`; active body is `:scope > [data-pane-body]`.
  - Sidebar control: `[data-coding-rail-collapse]` with `aria-expanded="true"` when expanded.
- Behavior invariants:
  - Only act in a frame with nonzero width/height.
  - Resolve focused pane from active element inside frame (`[data-pane-body]`, then `[data-pane-tab]`, then focused group active body); if focus is outside the frame or on the page body, use the focused pane group's active pane only when `activeElement` is null/body; otherwise treat as no pane transition.
  - Track the last pane; same pane never re-collapses a sidebar the person opened by hand.
  - On transition to Chat expand unless already expanded; on transition to a target collapse unless already collapsed.
  - Toggle only by clicking Pi Roam's own `[data-coding-rail-collapse]` control, preserving Pi's stored per-person/per-device sidebar state.
  - Observe frame subtree childList + `data-pane`, `data-active`, `data-focused`, `data-pane-tab` attributes; also document `focusin` (immediate) and `click` (next tick via `setTimeout(0)`).
  - Clean up listeners, observer and pending timer on unmount.

## Constraints

- Do not modify built-ins (`pi.coding`, `pi.layout`, `pi.transcript`, `pi.vcs`, `pi.files`, `pi.terminals`) or implement own sidebar state.
- Do not add inline styles or CSS; there is no UI.
- Do not treat manual sidebar toggles as pane transitions.
- Keep pane ids and DOM selectors stable; update only with confirmation and tests/smoke checks.

## Checks

Use Node >= 26.15.1 (the shell default may be older):

```sh
PATH="$HOME/.local/share/pi/install/current/node/bin:$PATH" npm run check
```

`npm run check` runs TypeScript, Biome with warnings as errors, and `pi-roam plugin check .`.

There is no automated test suite yet. Before declaring UI work done, smoke test in a running Pi Roam:

1. Move focus between Chat, Changes, Files, Terminals and file views; sidebar collapses/expands only on transitions.
2. Open the sidebar by hand inside a target pane; clicking around within that same pane keeps it open.
3. Move to another target pane; sidebar collapses again.
4. Move to Chat; sidebar expands.
5. Switch sessions/tabs; only visible session frames are affected.

## Changes and releases

- Commit subjects: one-line Conventional Commit, no scope.
- Behavior changes: bump `package.json` and `plugin.json` together (minor for new capability, patch for fixes), add `## [<version>]` to `CHANGELOG.md`, and update README/docs.
- Docs-only or repository-hygiene changes do not bump versions.
- After pushing:

```sh
pi-roam plugin update git:github.com/umarahzamy/pi-roam-sidebar
```

Verify `~/.local/share/pi/pis/default/server/last-apply.json` has no `failed` entries, `stopped: null`, `restartNeeded: []`.

## Stop and ask

- Stop before changing pane ids, layout selectors, or the hidden side token.
- Stop if Pi Roam changes `data-pane*`/`data-coding-rail-collapse` attributes or sidebar state behavior.
- Do not change the "manual toggle stays while in same pane" behavior without confirmation.
- Do not force-push or rewrite history.
