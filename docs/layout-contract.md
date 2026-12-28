# Sidebar layout contract

The sidebar plugin never owns sidebar state. It observes pane transitions in a session frame and operates Pi Roam's own collapse control so the built-in per-person/per-device preference remains authoritative.

## Pane classification

| Kind | Pane id |
| --- | --- |
| Chat (expand target) | `transcript` |
| Changes | `side:pi.vcs.changes` |
| Files pane | `side:pi.files.pane` |
| File view | any pane starting with `side:pi.files.file/` |
| Terminals | `side:pi.terminals.pane` |

Other panes are ignored and leave `last` unchanged.

## DOM mapping (Pi Roam 1.12)

- Session frame selected by `[data-coding-session]` where `dataset.codingSession === session`; must have nonzero bounding box to be considered shown.
- Pane body carries `data-pane="<pane id>"` (`[data-pane-body]`).
- Pane tab carries `data-pane-tab="<pane id>"` (`[data-pane-tab]`).
- Pane group is `[data-pane-group]`; its active pane body is the direct child `:scope > [data-pane-body]`; focused group has `[data-focused]`.
- Sidebar collapse button is `[data-coding-rail-collapse]` with `aria-expanded="true"` when expanded.

## Focus resolution

`focusedPane(frame)`:

1. If the active element is inside the frame:
   - closest `[data-pane-body]` gives its `data-pane`;
   - else closest `[data-pane-tab]` gives its `data-pane-tab`;
   - else closest `[data-pane-group]` gives its direct active body's `data-pane`;
   - otherwise `undefined`.
2. If active element is `null` or `document.body` (for example after clicking a menu item that closes):
   - use `[data-pane-group][data-focused]`'s direct `[data-pane-body]` `data-pane`.
3. Otherwise (focus in sidebar, composer outside pane, another panel): `undefined`.

An `undefined` pane is not a transition and does not alter `last`. This is what lets a manual expand persist while focus is in the sidebar.

## State machine

- `last` starts `undefined` per mounted session observer.
- `check()` runs on mount, on `focusin`, after a `click` (next macrotask via `setTimeout(0)`), and via a `MutationObserver` on the session frame.
- Observer watches subtree `childList` plus attributes `data-pane`, `data-active`, `data-focused`, `data-pane-tab`.
- If frame missing or not shown, do nothing.
- Resolve `pane`; if `undefined` or `pane === last`, do nothing.
- Set `last = pane`:
  - `transcript` → ensure sidebar expanded;
  - recognized target → ensure sidebar collapsed;
  - other pane → no sidebar action (but `last` still updates).
- Ensuring state reads `aria-expanded` on `[data-coding-rail-collapse]` and clicks only when it differs from desired state.
- Cleanup removes both document listeners, disconnects observer, and clears pending timer.

## Manual smoke checklist

1. Start in Chat with sidebar expanded; focus Terminals → collapses.
2. Inside Terminals, open sidebar by hand and click around the pane → remains open.
3. Move to Files → collapses again.
4. Move to a file view → remains collapsed (or toggles only if previously expanded).
5. Move to Changes → collapses.
6. Move to Chat → expands.
7. Switch to another session; only the visible frame changes state.
8. Click a menu that moves focus to `body`; the focused group's active pane is used correctly.
