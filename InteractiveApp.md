# Interactive applications

Use for continuous work: chat, notebooks, inboxes, editors, boards and canvases. Fill the available host. Preserve the user's working context, drafts and resource identity while panels change.

Follow [llms.txt](llms.txt) and the linked SOPs. Read the public contracts for the components used by the selected template.

## Shared layout rules

- Choose one page type before markup. A product may contain multiple types.
- Use Bootstrap utilities and theme-aware semantic colors. Grid is appropriate for content/form columns; Flex is appropriate for bounded workspaces. Necessary reusable sizing and breakpoint rules belong in the framework.
- A workspace fills its bounded host. Only its outer document shell uses viewport height. Intermediate regions must shrink on both axes.
- Assign one scroll owner per content region. Use flex-fill overflow-auto for ordinary content and flex-fill overflow-hidden around self-scrolling List, DataGrid, or editors.
- Keep headers, toolbars and footers outside their region's scrolling body. Do not create competing nested scrollbars.
- Route state belongs in namespaced Hash fields; layout preferences belong in namespaced LocalStorage fields; temporary state stays with its owning component or view. Create a separate reactive draft only when the task needs one.
- Navigating to a different resource must pass the documented dirty guard. Hash does not perform authorization or confirmation.
- Restore a route by loading and validating its resource. Unknown, missing or denied resources produce a visible state and a recovery action, never a misleading selection.
- Long text, large collections, narrow hosts, keyboard use, zoom and both themes are required boundary states.

## Composition recipes

| Task | Composition | Scroll/interaction owner |
| --- | --- | --- |
| Chat or inbox | Nav + View + LeftPanel + flex layout | Resource list, message history; composer outside history |
| Editor | Nav + View + LeftPanel + editor | Editor viewport; actions outside it |
| Board/canvas | Bootstrap flex + Kanban/Mindmap/GraphEditor | Component viewport and documented gestures |
| Resource preview | Existing workspace + SidePanel | SidePanel's documented responsive panel |

LeftPanel turns the resource list into a drawer on narrow hosts. SidePanel is for auxiliary previews or documented draft tabs; do not implement a second competing tab manager. Derive the initial pane from resource route state when appropriate. Keep hidden drafts mounted only when retention is required, and dispose resource work when the host actually closes it.

Treat route, session memory and durable persistence separately. A route restores resource identity, not an unsaved draft. Continuous autosave requires an explicit host protocol for failures and conflicts; it must not silently bypass the shared save contract.

## Executable example

Open [Component examples](templates/review/index.html#reviewSystem=%22components%22), then choose planning. Read the [planning module](templates/review/modules/component-editor.html) for board, diagram, mind map and split editor/preview composition. This example retains working drafts across view changes.

## Acceptance

At 390px and 1280px, the editor fills its region, its long content scrolls internally, the document does not scroll, and pane changes retain draft input. Verify keyboard operation, selection recovery, browser history and invalid routes. For a real editor, verify save, reload and cancellation; for chat verify long history and composer availability.
