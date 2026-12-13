# Management workspaces

Use for records, operations, configuration and review. Fill the host and keep navigation, filters and actions stable while results and details scroll independently. Management describes the task, not the end-user identity.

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

| Task | Composition | Scroll owner |
| --- | --- | --- |
| Resource browser | Nav + View + LeftPanel + detail | LeftPanel list and detail scroll independently |
| Filtered records | Nav + View + PagedList or DataGrid | The data component owns the scroll region |
| Configuration | PageHeader + AutoForm in a Bootstrap flex column | Form content; save actions stay outside |
| Dashboard | Nav + View + Bootstrap grid | The content region |

Bind LeftPanel width to LocalStorage when persistence is needed. Bind navigable selection to a namespaced Hash field.

## Executable example

Open the [workbench review](templates/review/index.html) and select the management system. Start with the [admin entry](templates/review/admin.html) and the module closest to your task: [customer table](templates/review/modules/customers.html), [virtual grid and tree sidebar](templates/review/modules/grid.html), or [customer record](templates/review/modules/customer-record.html).

## Acceptance

At 1280px, only list and detail scroll, the document does not scroll, and resizing retains a usable detail region. At 390px or a narrow embedding host, a list icon opens the same resource list in the LeftPanel drawer, retaining content, search and selection; close/Escape restore focus. Reload and back/forward restore the selected resource. Invalid IDs show a recoverable state. For remote data, distinguish loading, successful empty results and errors; verify retry and dirty save/discard through the actual owning APIs.
