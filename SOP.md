# Frontend Development SOP

This SOP applies to application pages and reusable components built with `@api-go/ui`. Read `llms.txt` first, then this file, before changing frontend code.

Read [Interface-Design.md](Interface-Design.md) completely for application and reusable component work. It defines application-level region roles, alignment/spacing, hierarchy, toolbars/forms, pagination/selection, responsive contraction and visual acceptance on top of Bootstrap. Before markup, record the primary task/action, component choices, scroll owner and narrow-host strategy; no extra user approval is implied. Keep host/demo controls visibly separate and identify slot-provided business actions. Protocol and geometry success do not replace visual self-review of the final rendered artifact.

## Design philosophy

1. Start from the data model. Load one editable draft object from the server, bind controls directly to its fields with `$bind`, and let interactions update that draft in memory.
2. Save explicitly. Editing, adding, removing, sorting, selecting, and toggling only mutate the draft and mark it dirty. The Save command submits the complete relevant draft; do not maintain parallel pending queues or perform hidden per-control persistence.
3. Keep components neutral and stateless with respect to business rules. Reusable collection, picker, and editor components expose values, slots, and events; account-specific validation, permission expansion, and persistence stay in the Account page or service.
4. Prefer declarative framework capabilities: `$bind`, `$if`, `$each`, slots, and component events. Do not introduce computed-template tricks when a direct hash/state condition expresses the same state.
5. Use Bootstrap 5 as the visual language. Prefer plain `d-flex`, direction, wrapping, gap, alignment, spacing, typography, color, border, and responsive utility classes. Templates use Bootstrap utilities without page CSS or inline style. Fix missing reusable behavior in the owning component. Keep semantic button colors and interactions in Bootstrap and the shared theme.
6. Classify the interface using llms.txt: DocumentPage.md, AdminWorkspace.md or InteractiveApp.md. Use content-driven height for natural pages and bounded filling regions for workspaces/apps. Use Flex for region composition and Bootstrap Grid for content/form columns. Only the outer application shell owns viewport height. Do not repair unclear structure with arbitrary heights or page-specific overrides.
7. Keep information hierarchy consistent. Use PageHeader when a page needs a title and primary action. Compose fixed tools and a scrolling body with a Bootstrap flex column. Use Toolbar for shared action sizing or overflow. Give each region one scroll owner. If a child owns scrolling, use overflow-hidden on the parent. Keep every region accessible on narrow layouts.
8. Preserve user data. Normalize only what the domain requires; comparisons may be case-insensitive, but stored paths must not be lowercased implicitly.
9. Use State, Hash, Cookie and LocalStorage for their documented responsibilities. Create a page-local NewState only for an independently owned reactive draft or lifecycle that the existing stores do not cover. Immutable constants and pure action helpers may remain outside it. Do not mirror Hash or LocalStorage into another reactive owner unless an explicit editable draft/save boundary requires it.

## Component workflow

Start with the closest runnable source linked from llms.txt. Choose the reuse layer using Templates.md before creating a component. Stable interactions/state/lifecycle or structural capabilities belong in components; customizable business pages and sections belong in the separate templates/ library. Copy and edit template HTML freely using Bootstrap and State; do not require a page schema or invent many slots merely to support arbitrary placement. Templates have application-level browser tests, not registered component contracts.

Set ui-sm/ui-lg once on html/body for global density; omit for BS defaults and use ui-default for a local reset. Explicit BS size classes and spacing utilities win. New generated controls inherit density instead of repeating fixed small classes. See examples/density.html for a complete zero-page-CSS demonstration with FilterBar, ActionBar, RequestState and virtualized data. Density is independent of screen size and theme.

1. Fix the lowest reusable abstraction first, then integrate it into the page.
2. A Slot receiver must contain only replaceable Slot content. Keep required controls, such as remove buttons, in a stable wrapper outside the receiver.
3. Document every public attribute, property, method, event, and Slot in YAML and cover each behavior in the component test page.
4. Application-level reusable components belong in `www/admin/components`; framework-neutral primitives belong in `www/ui/components`.
5. When the host uses automatic asset versioning, load `ui.js?autoversion=1`; do not append or hard-code child asset versions.

## Save and navigation contract

1. Every editable view owns one dirty signal derived from draft mutations.
2. Save is enabled exactly when that draft is dirty and disabled again only after the server confirms the complete save.
3. Switching editable resources and leaving or refreshing the page must use the shared dirty-source mechanism and ask before discarding changes. Navigable identity binds to namespaced Hash fields; local layout preferences bind to LocalStorage.
4. Save failures keep the draft and dirty state intact. Never show success before the server confirms persistence.

## Required verification

1. Run focused syntax/component tests.
2. Use the browser against the human-managed development process; do not use an external watch or start another server. Follow the hosting project's build/restart and final acceptance commands. UI asset changes alone do not require a Go rebuild.
3. Exercise every changed control through the UI: add, edit/select, remove, reorder where supported, save, reload, and verify persisted values.
4. Verify Save enabled/disabled transitions and navigation/unload protection.
5. Test affected page states at wide and narrow sizes, both themes, keyboard navigation, long content and route reload/back/forward. Verify bounded workspaces do not scroll the document and natural pages do.
6. Check browser console errors and the relevant current server log after reproducing the interaction.
7. Remove temporary test data only after persistence has been verified.

Code inspection alone is not UI acceptance. A feature is complete only when its real browser interaction and saved result agree.

## Application component usage audit

1. Map each interaction to a public component contract before writing markup. Compose workspace regions with native HTML and Bootstrap utilities. Use Nav for destinations, View for modules, LeftPanel for a collapsible sidebar, and SplitPane when both panes share an interactive divider. Use Modal for bounded actions, ListDataSource and PagedList for record queries, and AutoForm for field schemas.
2. Use one route, option or field declaration per business concept. Bind arrays and state through documented properties and events. Put business-specific content in slots. Avoid one markup branch per option, hand-built copies of component controls, DOM queries into component internals, and two-way synchronization between equivalent state copies.
3. Keep request, permission, validation, and save decisions in the host. Give each state an owner: Hash for navigable state, LocalStorage for preferences, and component or host memory for open dialogs and draft values. Closing a command must preserve the navigation and applied query.
4. When a requirement cannot be expressed with the public API, record the missing capability, an intended declarative usage, and acceptance evidence. Use a narrow shared composition when existing contracts suffice. Do not fix a missing public contract by patching individual pages.
5. Report UTF-8 bytes in a stated UI scope for HTML (shared fragment and repeated call sites), UI configuration, interaction JavaScript, and page CSS. Exclude fixtures, translations, business operations and framework bundles from that comparison. Also count declarations needed to add one option or route, duplicate control renderers, and private DOM dependencies. Verify the actual flow, including at 320/390px and desktop, both themes, keyboard and error recovery. A data-heavy fixture file cannot improve the composition score.
