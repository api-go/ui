# Natural scrolling pages

Use for reading, discovery and sequential flows: homepages, articles, catalogs, ordinary details and checkout. The document scrolls. Do not force content to fill the viewport or put a small scrollbar around every section.

Read [llms.txt](llms.txt), the linked SOPs and the component contracts required by the template.

## Composition

- Use Bootstrap containers for readable widths and its grid utilities for responsive cards and form columns. Let content determine height and allow long text to wrap.
- Keep reading and browsing in one vertical scroll region. The document usually owns it. A shop with persistent bottom navigation can use one scrolling main region, with navigation outside it.
- Bind URL-restorable category, query or detail identity to Hash. Keep view-only state and editable drafts with their owner.
- Show loading, empty and error states for remote content. Keep an explicit next action available in each state.

## Executable example

Open the [mobile commerce template](templates/review/shop.html). Reuse the catalog grid/list, product detail and checkout sections as needed. The template uses a single scrolling main region inside a persistent navigation layout. For a normal document page, let the main content grow naturally and use document scrolling.

## Acceptance

At 390px and 1280px, check reflow, keyboard focus, long localized text, search and empty results. Verify that browsing and returning to a product list preserves the active filters and that the page has no horizontal overflow.
