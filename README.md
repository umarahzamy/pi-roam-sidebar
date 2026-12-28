# Sidebar

Collapses the **Projects and sessions** sidebar when focus enters a session's Changes, Files or Terminals pane, so
those views get the full width; entering **Chat** (the transcript) expands it again. Expand or collapse the sidebar by
hand whenever you like: it stays as you left it while you remain in the same pane, and changes again only when you move
into one of those panes from elsewhere.

## What it does

- Watches the session frame's pane grid (the same DOM Pi Roam's `pi.layout` and `pi.coding` draw) for focus and
  for a pane becoming active:
  - Changes: `side:pi.vcs.changes`
  - Files: `side:pi.files.pane` and file views `side:pi.files.file/…`
  - Terminals: `side:pi.terminals.pane`
- On entering one of those panes, clicks Pi Roam's own collapse control (`[data-coding-rail-collapse]`) when the
  sidebar is expanded; on entering Chat, clicks it when the sidebar is collapsed. The collapsed state is therefore the
  built-in one, stored per person and device like when you click it yourself.
- Clicking the sidebar's own control while in a pane leaves it as you set it: the plugin only reacts to changing panes,
  not to the sidebar itself being expanded or collapsed.
- Moving from one of those panes to another target pane collapses it again (a new pane transition); moving to Chat
  expands it again.

It does not modify `pi.vcs`, `pi.files`, `pi.terminals` or their views; it only uses their pane ids and Pi Roam's
layout attributes (`[data-pane-group]`, `[data-pane-body]`, `[data-pane-tab]`), so it depends on those attributes
staying as they are in Pi Roam 1.12.

## Install

```sh
pi-roam plugin install https://github.com/umarahzamy/pi-roam-sidebar
```

## Develop

Use Node.js 26.15.1 or newer:

```sh
npm install --ignore-scripts
npm run check
```

There is no automated test suite yet; verify pane transitions and manual sidebar toggles in a running Pi Roam. See
[AGENTS.md](AGENTS.md) for repository rules and [docs/layout-contract.md](docs/layout-contract.md) for pane ids, DOM
attributes and state-machine rules.
