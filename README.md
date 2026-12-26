# Sidebar

Collapses the **Projects and sessions** sidebar when focus enters a session's Changes, Files or Terminals pane, so
those views get the full width. Expand the sidebar by hand whenever you like: it stays open while you remain in the
same pane, and collapses again only when you move into one of those panes from elsewhere.

## What it does

- Watches the session frame's pane grid (the same DOM Pi Roam's `pi.layout` and `pi.coding` draw) for focus and
  for a pane becoming active:
  - Changes: `side:pi.vcs.changes`
  - Files: `side:pi.files.pane` and file views `side:pi.files.file/…`
  - Terminals: `side:pi.terminals.pane`
- On entering one of those panes, clicks Pi Roam's own collapse control (`[data-coding-rail-collapse]`) when the
  sidebar is expanded. The collapsed state is therefore the built-in one, stored per person and device like when you
  click it yourself.
- Clicking the sidebar's expand control while in Changes/Files/Terminals leaves it open: the plugin only reacts to
  changing panes, not to the sidebar itself expanding.
- Moving from one of those panes to another target pane collapses it again (a new pane transition).

It does not modify `pi.vcs`, `pi.files`, `pi.terminals` or their views; it only uses their pane ids and Pi Roam's
layout attributes (`[data-pane-group]`, `[data-pane-body]`, `[data-pane-tab]`), so it depends on those attributes
staying as they are in Pi Roam 1.12.

## Install

```sh
pi-roam plugin install https://github.com/umarahzamy/pi-roam-sidebar
```
