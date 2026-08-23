// Smoke test: load dsh/client.js the way the DSH web client would
// (window.__ModuleLoader__.load + factory(require)), then drive the shadowed
// seat through real React (react-dom/client) inside happy-dom and verify the
// collapse/expand behavior end to end.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Window } from "happy-dom";
import React from "react";
import { createRoot } from "react-dom/client";
const { act } = React; // React 18.3+ (avoids the react-dom/test-utils deprecation)

const here = dirname(fileURLToPath(import.meta.url));
const clientJs = readFileSync(join(here, "..", "dsh", "client.js"), "utf8");

// --- 1. browser-ish globals -------------------------------------------------
const window = new Window({ url: "http://localhost/" });
globalThis.window = window;
globalThis.document = window.document;
globalThis.Node = window.Node;
globalThis.HTMLElement = window.HTMLElement;
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
try {
	Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
} catch {
	// newer Node already provides a global navigator; the component does not use it
}

// --- 2. module loader stub --------------------------------------------------
const registrations = [];
window.__ModuleLoader__ = {
	mode: "queue",
	pendingQueue: registrations,
	load(registration) {
		registrations.push(registration);
	},
};

// --- 3. require stub (static table, like the web client) --------------------
// react/jsx-runtime must be the SAME instance react-dom uses; import it once.
const jsxRuntime = await import("react/jsx-runtime");
const requireStub = (specifier) => {
	switch (specifier) {
		case "react":
			return React;
		case "react/jsx-runtime":
			return jsxRuntime;
		case "@deepseek-ai/dsh-client-ui-primitives": {
			// Real icons would ship from dsh-client-ui-primitives (ESM with CSS
			// imports, unusable under plain node). Mock with svg components so
			// the DOM structure stays verifiable.
			const svg = (name) => (props) =>
				jsxRuntime.jsx("svg", { ...props, "data-icon": name });
			return {
				IconChevronDownOutline14: svg("chevron-down"),
				IconChevronRightOutline14: svg("chevron-right"),
				IconCheckOutline16: svg("check"),
				IconWarningOutline16: svg("warning"),
				IconTriangleRightFill14: svg("triangle-right"),
				Toast: () => null,
			};
		}
		default:
			throw new Error(`require stub: unexpected specifier "${specifier}"`);
	}
};

// --- 4. execute the bundle (registers its factory) ---------------------------
new Function("window", "document", clientJs)(window, window.document);
if (registrations.length !== 1) throw new Error(`expected 1 registration, got ${registrations.length}`);
const reg = registrations[0];
if (reg.id !== "dsh-collapsible-models") throw new Error(`bad module id: ${reg.id}`);
const exports = reg.factory(requireStub);
if (typeof exports.apply !== "function") throw new Error("exports.apply missing");
if (!Array.isArray(exports.inject) || exports.inject.join() !== "locale") throw new Error(`bad inject: ${JSON.stringify(exports.inject)}`);
if (typeof exports.CollapsibleModelSelect !== "function") throw new Error("exports.CollapsibleModelSelect missing");
console.log("PASS: module registered, factory materialized, exports shape ok");

// --- 5. locale dictionaries --------------------------------------------------
const dicts = {};
let effects = 0;
let slotInjectKey = null;
let slotRegisterCb = null;
const slotRegs = [];
const mockCtx = {
	locale: {
		register(ns, dict) {
			dicts[ns] = dict;
		},
	},
	effect(fn) {
		effects += 1;
		fn();
	},
	inject(_names, cb) {
		cb(scope);
	},
};
let snapshot = {
	current: { provider: "deepseek-official", model: "deepseek-chat" },
	routable: true,
	groups: [
		{
			id: "deepseek-official",
			name: "DeepSeek",
			models: [
				{ id: "deepseek-chat", name: "DeepSeek Chat" },
				{
					id: "deepseek-reasoner",
					name: "DeepSeek Reasoner",
					reasoning: {
						defaultEffort: "high",
						efforts: [{ id: "high", name: "High" }, { id: "max", name: "Max" }],
					},
				},
			],
		},
		{
			id: "anthropic",
			name: "Anthropic",
			models: [{ id: "claude-sonnet", name: "Claude Sonnet", description: "balanced" }],
		},
	],
	failures: [],
	status: "ready",
	error: null,
};
const listeners = new Set();
const selectCalls = [];
const directory = {
	// uSES-compatible snapshot store: same reference until a change, then a
	// fresh object + listener notification (mirrors createSnapshotStore).
	store: {
		subscribe: (fn) => {
			listeners.add(fn);
			return () => listeners.delete(fn);
		},
		getSnapshot: () => snapshot,
	},
	load: async () => {},
	select: async (s) => {
		selectCalls.push(s);
		snapshot = {
			...snapshot,
			current: {
				provider: s.provider,
				model: s.model,
				...(s.reasoningEffort === undefined ? {} : { reasoningEffort: s.reasoningEffort }),
			},
		};
		for (const fn of [...listeners]) fn();
	},
};
const scope = {
	modelDirectories: {
		directoryFor: (sessionId) => {
			if (sessionId === "bad") throw new Error("no scope");
			return directory;
		},
	},
	sessions: {
		subagentAddress: () => undefined,
	},
	slots: {
		inject(key, cb) {
			slotInjectKey = key;
			slotRegisterCb = cb;
		},
		register(opts, comp) {
			slotRegs.push({ opts, comp });
			return () => {};
		},
	},
};

exports.apply(mockCtx);
if (effects !== 1) throw new Error("locale dictionary effect not registered");
const dict = dicts["collapsibleModels"];
if (!dict) throw new Error("dictionary not registered under collapsibleModels");
const zhKeys = Object.keys(dict.zh).sort();
const enKeys = Object.keys(dict.en).sort();
if (JSON.stringify(zhKeys) !== JSON.stringify(enKeys)) throw new Error(`zh/en key mismatch: ${zhKeys} vs ${enKeys}`);
for (const key of ["trigger.fallback", "menu.model", "menu.effort", "status.loading", "error.action", "retry", "group.collapse", "group.expand"]) {
	if (!(key in dict.en)) throw new Error(`missing locale key: ${key}`);
}
console.log("PASS: locale dictionary registered (zh/en complete, collapse keys present)");

// --- 6. slot shadow registration --------------------------------------------
slotRegisterCb();
if (slotInjectKey !== "conversation.input.model") throw new Error(`slots.inject key: ${slotInjectKey}`);
if (slotRegs.length !== 1) throw new Error(`expected 1 slot registration, got ${slotRegs.length}`);
const { opts, comp } = slotRegs[0];
if (opts.name !== "conversation.input.model") throw new Error(`slot name: ${opts.name}`);
if (opts.priority !== -1) throw new Error(`priority: ${opts.priority} (expected -1 to shadow the shipped 0)`);
if (opts.locale !== "collapsibleModels") throw new Error(`slot locale: ${opts.locale}`);
if (opts.registrant !== "dsh-collapsible-models") throw new Error(`registrant: ${opts.registrant}`);
if (typeof opts.inject !== "function") throw new Error("slot inject missing");
console.log("PASS: slot shadow registration (name/priority -1/locale/registrar/inject)");

// --- 7. render through real React + happy-dom --------------------------------
const t = (key, vars) => {
	let s = dict.en[key] ?? key;
	if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
	return s;
};
const seatProps = opts.inject("session-1");
if (seatProps.available !== true) throw new Error("seat available=false");
const props = { locked: false, ...seatProps, t };

const container = window.document.createElement("div");
window.document.body.appendChild(container);
const root = createRoot(container);
await act(async () => {
	root.render(React.createElement(comp, props));
});
// trigger renders closed
const trigger = container.querySelector("button[aria-label^='Select model']");
if (!trigger) throw new Error("trigger button not found");
if (trigger.textContent.includes("DeepSeek Chat") === false) throw new Error("trigger should show current model");
if (container.querySelector(".menu, [role='menu']")) throw new Error("menu should be closed initially");
console.log("PASS: initial render (trigger shows current model, menu closed)");

// helper: click an element inside an act batch, then flush async work
const click = async (el) => {
	await act(async () => {
		el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
	});
	await act(async () => {
		await new Promise((r) => setTimeout(r, 0));
	});
};
const menu = () => container.querySelector("[role='menu']");
const menuText = () => (menu() ? menu().textContent : "");
const menuButtons = () => (menu() ? [...menu().querySelectorAll("button")] : []);

// open the menu -> root pane
await click(trigger);
if (menu() === null) throw new Error("menu did not open");
const modelCell = menuButtons().find((b) => b.textContent.trim().startsWith("Model"));
if (!modelCell) throw new Error("Model cell not found in root pane");
console.log("PASS: menu opens to root pane");

// go to the model pane
await click(modelCell);
const groupHeaders = menuButtons().filter((b) => b.getAttribute("aria-expanded") !== null);
const deepseekBtn = groupHeaders.find((b) => b.textContent.trim() === "DeepSeek");
const anthropicBtn = groupHeaders.find((b) => b.textContent.trim() === "Anthropic");
if (!deepseekBtn || !anthropicBtn) throw new Error("group headers not found");
if (!menuText().includes("DeepSeek Chat") || !menuText().includes("DeepSeek Reasoner") || !menuText().includes("Claude Sonnet")) {
	throw new Error("all models should be visible initially (default expanded)");
}
if (deepseekBtn.getAttribute("aria-expanded") !== "true") throw new Error("deepseek should start expanded");
console.log("PASS: model pane shows all provider groups expanded by default");

// collapse DeepSeek
await click(deepseekBtn);
if (menuText().includes("DeepSeek Chat") || menuText().includes("DeepSeek Reasoner")) throw new Error("DeepSeek models should be hidden when collapsed");
if (!menuText().includes("Claude Sonnet")) throw new Error("other groups must stay visible");
if (deepseekBtn.getAttribute("aria-expanded") !== "false") throw new Error("aria-expanded should be false when collapsed");
console.log("PASS: clicking a provider collapses its models (others untouched)");

// expand DeepSeek again
await click(deepseekBtn);
if (!menuText().includes("DeepSeek Chat")) throw new Error("models should return on re-expand");
if (deepseekBtn.getAttribute("aria-expanded") !== "true") throw new Error("aria-expanded should be true again");
console.log("PASS: clicking again expands the provider");

// select a model through the shadow seat (data path via the service store)
const reasonerBtn = menuButtons().find((b) => b.textContent.includes("DeepSeek Reasoner"));
if (!reasonerBtn) throw new Error("DeepSeek Reasoner option not found");
await click(reasonerBtn);
// the shipped component submits {provider, model} from a model option — the
// default effort is applied by the directory service, not by the UI
if (selectCalls.length !== 1 || selectCalls[0].provider !== "deepseek-official" || selectCalls[0].model !== "deepseek-reasoner" || "reasoningEffort" in selectCalls[0]) {
	throw new Error(`selection not routed through the directory service: ${JSON.stringify(selectCalls)}`);
}
if (menu()) throw new Error("menu should close after selection");
if (!trigger.textContent.includes("DeepSeek Reasoner")) throw new Error("trigger should reflect the new model");
if (!trigger.textContent.includes("High")) throw new Error("trigger should reflect the default effort");
console.log("PASS: model selection routes through the modelDirectories service and updates the trigger");

// effort pane still works
await click(trigger);
const effortCell = menuButtons().find((b) => b.textContent.trim().startsWith("Effort"));
if (!effortCell) throw new Error("Effort cell missing");
await click(effortCell);
const maxBtn = menuButtons().find((b) => b.textContent.trim() === "Max");
if (!maxBtn) throw new Error("effort option Max missing");
await click(maxBtn);
if (selectCalls.at(-1)?.reasoningEffort !== "max") throw new Error("effort selection not routed");
console.log("PASS: reasoning-effort pane intact under the shadow seat");

await act(async () => {
	root.unmount();
});
console.log("\nALL SMOKE TESTS PASSED");
