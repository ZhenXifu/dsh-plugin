// dsh-collapsible-models — browser half.
//
// Shadows the shipped `conversation.input.model` composer seat (single slot,
// priority -1 < shipped 0) with a ModelSelect variant whose provider groups
// are collapsible: clicking a provider row folds/unfolds its model list,
// with a small rotating chevron. The data layer is untouched — the per-session
// ModelDirectory and its load/select verbs come from the shipped
// `modelDirectories` service (client-ui-model-selection), so this plugin is a
// pure presentation shadow. When that service is absent (a harness without the
// shipped model picker) the scoped inject never fires and the plugin no-ops.
//
// Hand-written in the lazy-CJS bundle protocol (window.__ModuleLoader__.load
// with a factory returning cordis-plugin exports): no build step.
window.__ModuleLoader__.load({
	id: "dsh-collapsible-models",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let p = require("@deepseek-ai/dsh-client-ui-primitives");
		//#region css
		const css = "._cmgQ7_root{min-width:0;position:relative}._cmgQ7_trigger{min-width:0;max-width:min(360px,45cqw);height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:24px;outline:none;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:500;line-height:20px;display:flex}._cmgQ7_trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}._cmgQ7_trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}._cmgQ7_trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}._cmgQ7_triggerLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}._cmgQ7_triggerEffort{color:var(--dsw-alias-label-caption);flex:none}._cmgQ7_chevron{color:var(--dsw-alias-label-caption);flex:none;transition:transform .12s}._cmgQ7_chevronOpen{transform:rotate(180deg)}._cmgQ7_menu{z-index:20;border:1px solid var(--dsw-alias-border-inverted);background:var(--dsw-specific-menu);width:max-content;min-width:min(240px,100vw - 32px);max-width:min(420px,100vw - 32px);max-height:min(360px,100vh - 96px);box-shadow:var(--dsw-shadow-lv3);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border-radius:12px;flex-direction:column;padding:4px;display:flex;position:absolute;bottom:calc(100% + 8px);right:0;overflow:hidden}._cmgQ7_status,._cmgQ7_empty{color:var(--dsw-alias-label-tertiary);padding:10px;font-size:13px;line-height:20px}._cmgQ7_error,._cmgQ7_warning{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:8px;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;padding:7px 8px;font-size:12px;line-height:18px;display:flex}._cmgQ7_warning{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-state-warn-label)}._cmgQ7_retry{color:inherit;font:inherit;cursor:pointer;background:0 0;border:none;flex:none;padding:0;font-weight:600}._cmgQ7_groups{min-height:0;overflow-y:auto}._cmgQ7_group+._cmgQ7_group{margin-top:4px}._cmgQ7_groupTitle{z-index:1;background:var(--dsw-specific-menu);color:var(--dsw-alias-label-tertiary);cursor:pointer;border:none;font:inherit;text-align:left;width:100%;align-items:center;gap:4px;padding:5px 8px 3px;font-size:12px;font-weight:500;line-height:18px;display:flex;position:sticky;top:0}._cmgQ7_groupTitle:hover{color:var(--dsw-alias-label-secondary)}._cmgQ7_groupTitleChevron{flex:none;transition:transform .15s ease}._cmgQ7_groupTitleChevronOpen{transform:rotate(90deg)}._cmgQ7_option{box-sizing:border-box;width:auto;min-width:100%;min-height:38px;color:inherit;text-align:left;cursor:pointer;background:0 0;border:none;border-radius:10px;outline:none;align-items:center;gap:8px;padding:6px 8px;display:flex}._cmgQ7_option:hover:not(:disabled),._cmgQ7_option:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}._cmgQ7_selected{background:0 0}._cmgQ7_option:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}._cmgQ7_optionCopy{flex-direction:column;flex:1;min-width:0;display:flex}._cmgQ7_modelName{color:inherit;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:500;line-height:20px;overflow:hidden}._cmgQ7_description{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;overflow:hidden}._cmgQ7_check{color:var(--dsw-alias-label-primary);flex:0 0 18px;place-items:center;display:grid}._cmgQ7_cell{box-sizing:border-box;width:auto;min-width:100%;height:40px;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;background:0 0;border:none;border-radius:10px;align-items:center;gap:8px;padding:0 10px;font-size:14px;line-height:22px;display:flex}._cmgQ7_cell:hover{background:var(--dsw-alias-interactive-bg-hover)}._cmgQ7_cellLabel{white-space:nowrap;flex:none}._cmgQ7_cellValue{text-overflow:ellipsis;white-space:nowrap;text-align:right;min-width:0;color:var(--dsw-alias-label-tertiary);flex:auto;overflow:hidden}._cmgQ7_cellChevron{color:var(--dsw-alias-label-tertiary);flex:none}";
		const tagId = "dsh-collapsible-models/ModelSelect.module.css";
		if (typeof document !== "undefined" && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-collapsible-models";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var C = {
			"cell": "_cmgQ7_cell",
			"cellChevron": "_cmgQ7_cellChevron",
			"cellLabel": "_cmgQ7_cellLabel",
			"cellValue": "_cmgQ7_cellValue",
			"check": "_cmgQ7_check",
			"chevron": "_cmgQ7_chevron",
			"chevronOpen": "_cmgQ7_chevronOpen",
			"description": "_cmgQ7_description",
			"empty": "_cmgQ7_empty",
			"error": "_cmgQ7_error",
			"group": "_cmgQ7_group",
			"groupTitle": "_cmgQ7_groupTitle",
			"groupTitleChevron": "_cmgQ7_groupTitleChevron",
			"groupTitleChevronOpen": "_cmgQ7_groupTitleChevronOpen",
			"groups": "_cmgQ7_groups",
			"menu": "_cmgQ7_menu",
			"modelName": "_cmgQ7_modelName",
			"option": "_cmgQ7_option",
			"optionCopy": "_cmgQ7_optionCopy",
			"retry": "_cmgQ7_retry",
			"root": "_cmgQ7_root",
			"selected": "_cmgQ7_selected",
			"status": "_cmgQ7_status",
			"trigger": "_cmgQ7_trigger",
			"triggerEffort": "_cmgQ7_triggerEffort",
			"triggerLabel": "_cmgQ7_triggerLabel",
			"warning": "_cmgQ7_warning"
		};
		function cx() {
			var out = "";
			for (var i = 0; i < arguments.length; i++) {
				var a = arguments[i];
				if (!a) continue;
				if (typeof a === "string" || typeof a === "number") out += (out ? " " : "") + a;
			}
			return out;
		}
		//#endregion
		//#region locales
		/** Dictionary namespace owned by this plugin. */
		const NS = "collapsibleModels";
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"trigger.fallback": "选择模型",
			"trigger.selectAria": "选择模型",
			"trigger.aria": "选择模型，当前 {model}",
			"trigger.ariaEffort": "选择模型，当前 {model}，推理等级 {effort}",
			"menu.aria": "模型与推理等级",
			"menu.model": "模型",
			"menu.effort": "推理等级",
			"effort.providerDefault": "Default",
			"status.loading": "正在刷新模型列表…",
			"error.action": "模型操作失败：{message}",
			"action.reload": "重新加载",
			"retry": "重试",
			"warning.groupLoad": "{name} 加载失败：{message}",
			"empty.models": "没有可用的模型。",
			"empty.efforts": "当前模型未提供推理等级。",
			"group.collapse": "折叠 {name} 的模型",
			"group.expand": "展开 {name} 的模型"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"trigger.fallback": "Select model",
			"trigger.selectAria": "Select model",
			"trigger.aria": "Select model, current {model}",
			"trigger.ariaEffort": "Select model, current {model}, reasoning effort {effort}",
			"menu.aria": "Model and reasoning effort",
			"menu.model": "Model",
			"menu.effort": "Effort",
			"effort.providerDefault": "Default",
			"status.loading": "Refreshing model list…",
			"error.action": "Model operation failed: {message}",
			"action.reload": "Reload",
			"retry": "Retry",
			"warning.groupLoad": "{name} failed to load: {message}",
			"empty.models": "No models available.",
			"empty.efforts": "This model provides no reasoning effort levels.",
			"group.collapse": "Collapse {name}'s models",
			"group.expand": "Expand {name}'s models"
		};
		//#endregion
		//#region component
		/**
		 * CollapsibleModelSelect: the composer's named model seat
		 * (`conversation.input.model`), a shadow of the shipped ModelSelect
		 * whose provider groups fold and unfold. The group header is a button
		 * with a rotating triangle; its model list renders only while the
		 * group is open. Collapse state is component-local (per open session
		 * of the dropdown), deliberately not persisted.
		 *
		 * Data and submission ride the SAME per-session ModelDirectory as the
		 * shipped seat (injected through the `modelDirectories` service), so
		 * selections, effort handling, load failures, and toasts behave
		 * identically to the shipped UI.
		 */
		function CollapsibleModelSelect({ locked, available, directory, load, select, t }) {
			const state = (0, react.useSyncExternalStore)((fn) => directory.subscribe(fn), () => directory.getSnapshot());
			const [open, setOpen] = (0, react.useState)(false);
			const [pane, setPane] = (0, react.useState)("root");
			const [collapsedGroups, setCollapsedGroups] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const lastActionRef = (0, react.useRef)("load");
			const [toast, setToast] = (0, react.useState)(null);
			const toastSeq = (0, react.useRef)(0);
			const rootRef = (0, react.useRef)(null);
			const triggerRef = (0, react.useRef)(null);
			const itemRefs = (0, react.useRef)([]);
			const id = (0, react.useId)();
			const choices = (0, react.useMemo)(() => state.groups.flatMap((group) => group.models.map((model) => ({
				group,
				model,
				selection: {
					provider: group.id,
					model: model.id,
					...model.reasoning?.defaultEffort === void 0 ? {} : { reasoningEffort: model.reasoning.defaultEffort }
				}
			}))), [state.groups]);
			const currentChoice = choices[state.current === null ? -1 : choices.findIndex((c) => c.selection.provider === state.current?.provider && c.selection.model === state.current.model)];
			const reasoning = currentChoice?.model.reasoning;
			const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort;
			const effortLabel = reasoning === void 0 ? void 0 : effectiveEffort === void 0 ? t("effort.providerDefault") : reasoning.efforts.find((level) => level.id === effectiveEffort)?.name ?? effectiveEffort;
			const effortChoices = (0, react.useMemo)(() => reasoning === void 0 ? [] : [...reasoning.defaultEffort === void 0 ? [{
				key: "provider-default",
				effort: void 0,
				label: t("effort.providerDefault")
			}] : [], ...reasoning.efforts.map((effort) => ({
				key: `effort:${effort.id}`,
				effort: effort.id,
				label: effort.name,
				...effort.description === void 0 ? {} : { description: effort.description }
			}))], [reasoning, t]);
			const busy = state.status === "selecting";
			const reload = () => {
				lastActionRef.current = "load";
				load();
			};
			(0, react.useEffect)(() => {
				if (available) {
					lastActionRef.current = "load";
					load();
				}
			}, [available, load]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const closeOutside = (event) => {
					if (!rootRef.current?.contains(event.target)) setOpen(false);
				};
				document.addEventListener("mousedown", closeOutside);
				return () => {
					document.removeEventListener("mousedown", closeOutside);
				};
			}, [open]);
			if (!available) return null;
			const show = () => {
				setPane("root");
				setOpen(true);
				reload();
			};
			const close = (restoreFocus = false) => {
				setOpen(false);
				setPane("root");
				if (restoreFocus) queueMicrotask(() => {
					triggerRef.current?.focus();
				});
			};
			const moveFocus = (offset) => {
				const items = itemRefs.current.filter((item) => item !== null);
				if (items.length === 0) return;
				const active = items.findIndex((item) => item === document.activeElement);
				items[(Math.max(active, 0) + offset + items.length) % items.length]?.focus();
			};
			const onRootKeyDown = (event) => {
				if (event.key === "Escape" && open) {
					event.preventDefault();
					if (pane !== "root") setPane("root");
					else close(true);
					return;
				}
				if (!open) return;
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					moveFocus(event.key === "ArrowDown" ? 1 : -1);
				}
			};
			const onBlur = (event) => {
				if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) return;
				close();
			};
			const settleSelection = (accepted) => {
				if (accepted) {
					if (rootRef.current !== null) close(true);
					return;
				}
				const message = directory.getSnapshot().error;
				if (message !== null) {
					toastSeq.current += 1;
					setToast({
						seq: toastSeq.current,
						text: t("error.action", { message })
					});
				}
			};
			const choose = (selection) => {
				if (state.current?.provider === selection.provider && state.current.model === selection.model) {
					close(true);
					return;
				}
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			const chooseEffort = (effort) => {
				if (state.current === null) return;
				if (effectiveEffort === effort) {
					close(true);
					return;
				}
				const selection = {
					provider: state.current.provider,
					model: state.current.model,
					...effort === void 0 ? {} : { reasoningEffort: effort }
				};
				lastActionRef.current = "select";
				select(selection).then(settleSelection);
			};
			/** Toggle one provider group's collapse state (latest write wins). */
			const toggleGroup = (groupId) => {
				setCollapsedGroups((current) => {
					const next = new Set(current);
					if (!next.delete(groupId)) next.add(groupId);
					return next;
				});
			};
			const modelLabel = currentChoice?.model.name ?? t("trigger.fallback");
			const triggerLabel = effortLabel === void 0 ? modelLabel : `${modelLabel} · ${effortLabel}`;
			const triggerAria = currentChoice === void 0 ? t("trigger.selectAria") : effortLabel === void 0 ? t("trigger.aria", { model: modelLabel }) : t("trigger.ariaEffort", {
				model: modelLabel,
				effort: effortLabel
			});
			itemRefs.current = [];
			let itemIndex = 0;
			const itemRef = () => {
				const at = itemIndex++;
				return (node) => {
					itemRefs.current[at] = node;
				};
			};
			return (0, react_jsx_runtime.jsxs)("div", {
				ref: rootRef,
				className: C.root,
				onKeyDown: onRootKeyDown,
				onBlur,
				children: [
					(0, react_jsx_runtime.jsxs)("button", {
						ref: triggerRef,
						type: "button",
						className: C.trigger,
						"aria-label": triggerAria,
						"aria-haspopup": "menu",
						"aria-expanded": open,
						"aria-controls": open ? `${id}-menu` : void 0,
						title: triggerLabel,
						disabled: locked,
						onClick: () => {
							if (open) close();
							else show();
						},
						children: [
							(0, react_jsx_runtime.jsx)("span", {
								className: C.triggerLabel,
								children: modelLabel
							}),
							effortLabel !== void 0 && (0, react_jsx_runtime.jsx)("span", {
								className: C.triggerEffort,
								children: effortLabel
							}),
							(0, react_jsx_runtime.jsx)(p.IconChevronDownOutline14, { className: cx(C.chevron, open && C.chevronOpen) })
						]
					}),
					open && (0, react_jsx_runtime.jsxs)("div", {
						id: `${id}-menu`,
						className: C.menu,
						role: "menu",
						"aria-label": t("menu.aria"),
						"aria-busy": state.status === "loading" || busy,
						children: [
							pane === "root" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [(0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitem",
								className: C.cell,
								onClick: () => {
									setPane("model");
								},
								children: [
									(0, react_jsx_runtime.jsx)("span", {
										className: C.cellLabel,
										children: t("menu.model")
									}),
									(0, react_jsx_runtime.jsx)("span", {
										className: C.cellValue,
										children: modelLabel
									}),
									(0, react_jsx_runtime.jsx)(p.IconChevronRightOutline14, { className: C.cellChevron })
								]
							}), reasoning !== void 0 && (0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitem",
								className: C.cell,
								onClick: () => {
									setPane("effort");
								},
								children: [
									(0, react_jsx_runtime.jsx)("span", {
										className: C.cellLabel,
										children: t("menu.effort")
									}),
									(0, react_jsx_runtime.jsx)("span", {
										className: C.cellValue,
										children: effortLabel
									}),
									(0, react_jsx_runtime.jsx)(p.IconChevronRightOutline14, { className: C.cellChevron })
								]
							})] }),
							pane === "model" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								state.status === "loading" && (0, react_jsx_runtime.jsx)("div", {
									className: C.status,
									children: t("status.loading")
								}),
								state.error !== null && lastActionRef.current === "load" && (0, react_jsx_runtime.jsxs)("div", {
									className: C.error,
									children: [(0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: C.retry,
										onClick: reload,
										children: t("retry")
									})]
								}),
								state.failures.map((failure) => (0, react_jsx_runtime.jsxs)("div", {
									className: C.warning,
									children: [(0, react_jsx_runtime.jsx)("span", { children: t("warning.groupLoad", {
										name: failure.name,
										message: failure.message
									}) }), (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: C.retry,
										onClick: reload,
										children: t("retry")
									})]
								}, failure.id)),
								(0, react_jsx_runtime.jsx)("div", {
									className: cx(C.groups, "scrollable"),
									children: state.groups.map((group) => {
										const headingId = `${id}-${group.id}`;
										const collapsed = collapsedGroups.has(group.id);
										return (0, react_jsx_runtime.jsxs)("section", {
											role: "group",
											"aria-labelledby": headingId,
											className: C.group,
											children: [(0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: C.groupTitle,
												id: headingId,
												"aria-expanded": !collapsed,
												"aria-label": t(collapsed ? "group.expand" : "group.collapse", { name: group.name }),
												onClick: () => toggleGroup(group.id),
												children: [(0, react_jsx_runtime.jsx)(p.IconTriangleRightFill14, {
													size: 10,
													className: cx(C.groupTitleChevron, !collapsed && C.groupTitleChevronOpen)
												}), group.name]
											}), !collapsed && group.models.map((model) => {
												const selected = state.current?.provider === group.id && state.current.model === model.id;
												return (0, react_jsx_runtime.jsxs)("button", {
													ref: itemRef(),
													type: "button",
													role: "menuitemradio",
													"aria-checked": selected,
													className: cx(C.option, selected && C.selected),
													title: model.name,
													disabled: busy,
													onClick: () => {
														choose({
															provider: group.id,
															model: model.id
														});
													},
													children: [(0, react_jsx_runtime.jsxs)("span", {
														className: C.optionCopy,
														children: [(0, react_jsx_runtime.jsx)("span", {
															className: C.modelName,
															children: model.name
														}), model.description !== void 0 && (0, react_jsx_runtime.jsx)("span", {
															className: C.description,
															children: model.description
														})]
													}), (0, react_jsx_runtime.jsx)("span", {
														className: C.check,
														children: selected ? (0, react_jsx_runtime.jsx)(p.IconCheckOutline16, {}) : null
													})]
												}, model.id);
											})]
										}, group.id);
									})
								}),
								state.status === "ready" && choices.length === 0 && (0, react_jsx_runtime.jsx)("div", {
									className: C.empty,
									children: t("empty.models")
								})
							] }),
							pane === "effort" && (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [state.error !== null && lastActionRef.current === "load" && (0, react_jsx_runtime.jsxs)("div", {
								className: C.error,
								children: [(0, react_jsx_runtime.jsx)("span", { children: t("error.action", { message: state.error }) }), (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: C.retry,
									onClick: reload,
									children: t("action.reload")
								})]
							}), effortChoices.length === 0 ? (0, react_jsx_runtime.jsx)("div", {
								className: C.empty,
								children: t("empty.efforts")
							}) : effortChoices.map((level) => (0, react_jsx_runtime.jsxs)("button", {
								ref: itemRef(),
								type: "button",
								role: "menuitemradio",
								"aria-checked": effectiveEffort === level.effort,
								className: cx(C.option, effectiveEffort === level.effort && C.selected),
								disabled: busy,
								onClick: () => {
									chooseEffort(level.effort);
								},
								children: [(0, react_jsx_runtime.jsxs)("span", {
									className: C.optionCopy,
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: C.modelName,
										children: level.label
									}), level.description !== void 0 && (0, react_jsx_runtime.jsx)("span", {
										className: C.description,
										children: level.description
									})]
								}), (0, react_jsx_runtime.jsx)("span", {
									className: C.check,
									children: effectiveEffort === level.effort ? (0, react_jsx_runtime.jsx)(p.IconCheckOutline16, {}) : null
								})]
							}, level.key))] })
						]
					}),
					toast !== null && (0, react_jsx_runtime.jsx)(p.Toast, {
						text: toast.text,
						icon: (0, react_jsx_runtime.jsx)(p.IconWarningOutline16, {}),
						anchor: rootRef.current?.closest("[data-composer-card]") ?? null,
						onDone: () => {
							setToast(null);
						}
					}, toast.seq)
				]
			});
		}
		//#endregion
		//#region apply
		/**
		 * Client plugin body: register the `collapsibleModels` dictionaries,
		 * then — once the shipped model-picker service is present — shadow the
		 * `conversation.input.model` seat at priority -1 (the shipped entry
		 * registers at 0; the lowest priority renders). No top-level service
		 * is required beyond `locale`, so a harness without the shipped model
		 * picker still loads this plugin and simply keeps the default UI.
		 */
		const inject = ["locale"];
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "collapsible-models: dictionaries");
			if (typeof ctx.inject !== "function") return;
			ctx.inject(["modelDirectories", "sessions", "slots"], (scope) => {
				const models = scope.modelDirectories;
				const sessions = scope.sessions;
				scope.slots.inject("conversation.input.model", () => scope.slots.register({
					name: "conversation.input.model",
					priority: -1,
					locale: NS,
					registrant: "dsh-collapsible-models",
					inject: (sessionId) => {
						const directory = models.directoryFor(sessionId);
						const available = sessions.subagentAddress(sessionId) === void 0;
						return {
							available,
							directory: directory.store,
							load: () => {
								if (available) directory.load().catch(() => {});
							},
							select: (selection) => available ? directory.select(selection).then(() => true, () => false) : Promise.resolve(false)
						};
					}
				}, CollapsibleModelSelect));
			});
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.CollapsibleModelSelect = CollapsibleModelSelect;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
