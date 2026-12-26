// Collapses the Projects and sessions sidebar when focus enters a session's Changes, Files or Terminals pane, and
// expands it when focus enters Chat (the transcript). A hidden side entry's `commands` component mounts the observer
// in each session frame; the sidebar is toggled by clicking Pi Roam's own collapse trigger (so pi.coding's stored
// sidebar state stays the one that owns it).

import type { SessionId } from "@earendil-works/pi-roam/v1";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { DockToRightIcon, plugin } from "@earendil-works/pi-roam/v1/web";
import { SessionParts, type SideCommandsProps, sidePart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect } from "react";
import { messages } from "./messages.ts";

/** The invisible side entry whose `commands` component the session frame mounts (`SessionCommandsView`). */
const ObserverPart = plugin("umarahzamy.sidebar").sidePart<undefined>("observer");

/** The pane of the conversation (Chat). */
const CHAT = "transcript";
/** The side entries whose panes collapse the sidebar when they are focused or become active. */
const TARGET_PANES = new Set(["side:pi.vcs.changes", "side:pi.files.pane", "side:pi.terminals.pane"]);
/** A File pane has a pane per file: `side:pi.files.file/<encoded spot>`. */
const FILE_PANE_PREFIX = "side:pi.files.file/";

/** Whether `pane` is one of the panes that collapse the sidebar. */
function isTarget(pane: string): boolean {
	return TARGET_PANES.has(pane) || pane.startsWith(FILE_PANE_PREFIX);
}

/** The session frame of `session`. */
function frameOf(session: SessionId): HTMLElement | null {
	for (const frame of document.querySelectorAll<HTMLElement>("[data-coding-session]")) {
		if (frame.dataset.codingSession === session) return frame;
	}
	return null;
}

/** Whether `element` is drawn (its session's screen is the one shown). */
function shown(element: HTMLElement): boolean {
	const rect = element.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}

/**
 * The pane the person is focused on in `frame`: the focused element's active pane, tab or group; when focus fell to
 * the page itself (a click on a menu item that closed), the focused pane group's active pane. `undefined` when
 * focus is elsewhere (the sidebar, composer outside a pane, another panel): a manual expand of the sidebar must not
 * look like a move to another pane.
 */
function focusedPane(frame: HTMLElement): string | undefined {
	const active = document.activeElement;
	if (active instanceof Element && frame.contains(active)) {
		const body = active.closest<HTMLElement>("[data-pane-body]");
		if (body?.dataset.pane !== undefined) return body.dataset.pane;
		const tab = active.closest<HTMLElement>("[data-pane-tab]");
		if (tab?.dataset.paneTab !== undefined) return tab.dataset.paneTab;
		const group = active.closest<HTMLElement>("[data-pane-group]");
		if (group !== null) return group.querySelector<HTMLElement>(":scope > [data-pane-body]")?.dataset.pane;
		return undefined;
	}
	if (active === null || active === document.body) {
		const group = frame.querySelector<HTMLElement>("[data-pane-group][data-focused]");
		return group?.querySelector<HTMLElement>(":scope > [data-pane-body]")?.dataset.pane;
	}
	return undefined;
}

/** Collapse or expand the sidebar through Pi Roam's own collapse control, when it isn't already so. */
function setSidebarCollapsed(collapsed: boolean): void {
	const trigger = document.querySelector<HTMLElement>("[data-coding-rail-collapse]");
	if (trigger === null) return;
	const expanded = trigger.getAttribute("aria-expanded") === "true";
	if (collapsed ? expanded : !expanded) trigger.click();
}

/** Mounted in the session frame's command scope, drawing nothing; watches the session's area and collapses the sidebar. */
function SidebarObserver({ session }: SideCommandsProps<undefined>) {
	useEffect(() => {
		// The pane whose transition we last saw: staying in it never re-collapses a sidebar the person opened by hand.
		let last: string | undefined;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const check = () => {
			timer = undefined;
			const frame = frameOf(session);
			if (frame === null || !shown(frame)) return;
			const pane = focusedPane(frame);
			if (pane === undefined || pane === last) return;
			last = pane;
			if (pane === CHAT) setSidebarCollapsed(false);
			else if (isTarget(pane)) setSidebarCollapsed(true);
		};
		const soon = () => {
			if (timer !== undefined) clearTimeout(timer);
			timer = setTimeout(check, 0);
		};
		const frame = frameOf(session);
		document.addEventListener("focusin", check, true);
		document.addEventListener("click", soon, true);
		let observer: MutationObserver | undefined;
		if (frame !== null) {
			observer = new MutationObserver(soon);
			observer.observe(frame, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: ["data-pane", "data-active", "data-focused", "data-pane-tab"],
			});
		}
		check();
		return () => {
			document.removeEventListener("focusin", check, true);
			document.removeEventListener("click", soon, true);
			observer?.disconnect();
			if (timer !== undefined) clearTimeout(timer);
		};
	}, [session]);
	return null;
}

export default defineFacet((_host, self) => {
	self.contribute(SessionParts, [
		sidePart({
			token: ObserverPart,
			title: messages.message("observer"),
			icon: DockToRightIcon,
			component: () => null,
			opens: "open",
			commands: SidebarObserver,
		}),
	]);
	self.contribute(Translations, messages.translations);
});
