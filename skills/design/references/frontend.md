# Frontend: how a screen is built in code

**The project's `Architecture Rules` and the patterns already in its code win over everything here.**
Read them first, and copy how the product already does each thing. The stack-specific part at the end
applies only when `.pedd/stack.json` lists that stack.

## Layers

| Layer | Holds | Imports from |
|---|---|---|
| Catalog (`packages/ui`) | Primitives and the product's shared pieces, each with its stories | Tokens only |
| Feature components | The pieces of one module | The catalog |
| Screens and routes | A screen's layout, its states, and its call to the seam | Feature components and the catalog |
| The seam | Every read and write of the feature, in one file (design PRD, step 4) | The data layer |

A layer imports only from the ones below it. A component that fetches its own data cannot be
designed in every state, because its states cannot be reached from the outside.

## Components

| Rule | Why |
|---|---|
| A component receives its data and reports its events; the screen decides | It can be shown in every state from a story |
| State lives in the lowest component that every user of it contains | Higher, everything re-renders; lower, it is copied |
| Derive, do not sync: what can be computed from props or the server is computed, not copied into state | A copy goes stale |
| Composition over configuration ([tokens.md](tokens.md)) | — |
| Extract a piece only on its second real use (closing pass 4) | A guessed abstraction fits neither use |

## Where each kind of state lives

Choose in this order; the first that fits wins.

| Kind | Lives in | For example |
|---|---|---|
| Server data | The data layer the project uses (server components, a query cache), behind the seam | The list of invoices |
| What a link should keep | The URL | Filters, sorting, page, the open tab |
| A form being filled | The form | Field values, errors, dirty fields |
| Local UI | The component | A menu open, a row hovered |
| Shared across the app | A context or store, only when nothing above fits | The signed-in member, the theme |

## Forms

| Rule | Why |
|---|---|
| One schema validates on the client and on the server, as `Architecture Rules` names it | Two validations disagree |
| The server's errors come back per field, and go where [states.md](states.md) says | — |
| Submit stays enabled; a second click is guarded by the server and by ignoring it while one is in flight | A disabled button does not say what is wrong (RULE-39) |
| Checked when the person leaves the field or submits, never while first typing it; a field in error clears as soon as it is right. With errors, focus to the summary at the top, each error a link to its field; the error in text with `aria-invalid` and `aria-describedby` | [RULE-39](../../../spec/foundations/rules/interaction.md#rule-39) |
| The input stays when a write fails | — |

## Loading, errors and writes

| Rule | Why |
|---|---|
| Each region that loads on its own has its own loading and error boundary; the skeleton draws that region | One slow card does not blank the page |
| A write follows the contract in `Quality Standards`: when it applies, what happens when it fails, who announces success | Closing pass 3 checks each write against it |
| An optimistic update keeps the previous value, and on failure reverts it and says so | ARCH-14 State lens |
| Optimistic only when the result is predictable and usually succeeds; a payment, an email, a record whose ID the server makes, waits with the control `busy` | [RULE-34](../../../spec/foundations/rules/interface.md#rule-34) |
| A failed write keeps what was typed, puts the error next to the action, and offers Retry; a retry sends the same idempotency key | RULE-34 |
| Several writes on the same data: cancel the reads in flight before writing, read again when the last settles (TanStack: `cancelQueries`, then invalidate when `isMutating` is 1) | RULE-34 |
| Undo in the message for what can go back; a confirmation only for what cannot | RULE-34 |

## Holding still while loading and navigating [#holding-still]

The rules are [RULE-48 and RULE-49](../../../spec/foundations/rules/stability.md); this is how.

| Part | How |
|---|---|
| Regions | `data-pedd-region` on each part of the screen, with the names of the `Brand System`'s screen anatomy (`header`, `summary`, `actions`, `filters`, `list`, `dock`, `nav`) |
| Which bars | Decided by the route's layout (a route group with the bottom bar, another with the dock), rendered on the server. Never hidden in `useEffect`, which runs after paint; `useLayoutEffect` blocks paint and does not run on the server |
| The bar before the session | A spacer of the bar's height, with its region name, until the person is known; the screen's container `flex: 1` in a column of `min-height: 100svh` |
| The next screen's code | Navigation in a transition (the router's `Link` already is one), and `loading.tsx` on every dynamic route. Never `<Suspense>` with no fallback around a whole screen: it renders nothing |
| A text that loads | A block inside its own line: `<span class="inline-block h-[0.78em] w-[6ch] align-middle rounded bg-muted">` in the real heading or paragraph, so the line keeps its height |
| A component that loads | The same component draws both: `<Summary loading chips={3}>`, `<Dock loading>` with its same buttons disabled, `<Row loading>` with blocks inside |
| A detail from its list | `placeholderData` from the list query's item (TanStack Query); the fields the list lacks as blocks; `initialData` only when the list holds the whole object |
| A notice that may show | Its `min-height` held, or rendered under the list; otherwise `data-pedd-may-move="<why>"` |
| A tap | The tapped tab marked from local state at once; `:active` styles on rows and buttons; a pending hint of fixed size, shown by opacity after 100 ms (`useLinkStatus`) |
| The cold load | The session read in the server layout, so the first HTML is the person's |

## Drawers and navigation motion [#drawers-and-motion]

The rules are [RULE-51 to RULE-53](../../../spec/foundations/rules/navigation.md); this is how.

| Part | How |
|---|---|
| One drawer, every width | The catalog's drawer (Base UI's `Drawer`, or shadcn's `Drawer` and `Sheet` behind one wrapper): from the bottom under the tablet breakpoint, a 480 px panel on the right above it. On a phone, `Drawer.Provider` around the app with `Drawer.Indent` and `Drawer.IndentBackground` scale the screen behind to 92 % and dim it (Vaul: `shouldScaleBackground`) |
| Its footer | The primary action first, fixed at the foot; on a phone a full-width pill, padded by the safe area |
| Its body | A column that scrolls; its blocks `shrink-0`, or a list inside a flex collapses to 0 |
| Its address | One hook per drawer, `useDrawerParam('product')`: reads `?product=new\|<id>` from the router's search params, opens with `router.push` (shallow, no server trip) and remembers it pushed; closing goes `router.back()` when it pushed, else `router.replace` without the key; a `popstate` closes it |
| Stacked | At most two. The second drawer is rendered inside the first's content (Base UI nests; Vaul's `NestedRoot`); its back arrow closes only it; its `onCreated` hands the new record to the field below |
| Unsaved | Each form hands `isDirty` to its drawer; the drawer's `onOpenChange(false)` (Close, Escape, swipe, outside) asks with the catalog's alert dialog while dirty |
| Saved | Close, the usual toast, and the saved row gets `data-saved` for 2 s: a background that fades, under reduced motion a border |
| Not found, no permission | The hook drops the key with `router.replace`, and the drawer never mounts |
| The old page | A server redirect (`redirect()` in the page, or `next.config` redirects) to the screen with the key, keeping the rest of the query. Its helper lives in a module with no `"use client"`, so the server can import it |
| A list's detail, on a desktop | A non-modal panel beside the list (`modal={false}`): no scrim, `onInteractOutside` prevented, top under the top bar |

| Navigation motion | How |
|---|---|
| What moves | The screen's colored header stays opaque: never animate the opacity of a block that holds it. Its text animates, and so does the content under it, which carries `data-pedd-screen`; both only `transform` and `opacity` |
| The header's height | Keep the last header's height in module state. On mount with motion, paint its ground on a layer as tall as the larger of the two, clipped to the old height (`clip-path: inset(0 0 calc(100% - <old>px) 0 round <radius>)`), and transition the clip to the new one; the box itself has its new height from the first frame |
| The direction | Set by what navigated, with its time: a tab's click, Back's click, `popstate`. Used only if under 1 s old; else no motion. A Back that only closed a drawer changes the pathname of nothing, so nothing moves |
| The first render | No motion on mount, nor when the same pathname renders again (loading to loaded) |
| The values | The header's clip: 260 ms. A detail: its text `translateX(16px)` in 200 ms, the content `translateX(24px)` in 240 ms, 40 ms later; Back: negative. A destination: the text `translateY(4px)` in 160 ms, the content `translateY(6px)` in 200 ms, 60 ms later. All from opacity 0, `motion.ease.out`. Under `prefers-reduced-motion`: no clip, opacity only ([`RULE-53`](../../../spec/foundations/rules/navigation.md#rule-53)) |
| The bar's marker | Moves on the click, from local state, before the route changes (RULE-49) |
| View Transitions | Optional, the same values as `::view-transition-*` with a type per direction. React and Next.js skip them on `popstate`, so the browser's Back does not animate: the wrapper above is the default |

## Editing, the URL and focus [#editing-the-url-and-focus]

| Rule | How |
|---|---|
| An edit in place: the edit control shows on focus as on hover; Enter or a click opens it, focus inside; Enter saves one line, a valid change saves on blur, Escape restores and returns focus; a failed save stays open | [RULE-36](../../../spec/foundations/rules/interaction.md#rule-36). Enter that saves calls `preventDefault`, or the button that regains focus opens it again |
| One form, one explicit Save; a toggle saves at once. A long text shows *Saving… · Saved* beside its title and keeps a draft on the device | [RULE-37](../../../spec/foundations/rules/interaction.md#rule-37) |
| Leaving with unsaved changes asks: the router's guard for in-app navigation (React Router `useBlocker`), `beforeunload` added only while dirty and removed after saving | RULE-37 |
| Filters, sort, page, tab, search and the open item in the URL, parsed and validated with defaults (TanStack Router `validateSearch`, `nuqs`); a new view pushes, typing replaces, debounced | [RULE-38](../../../spec/foundations/rules/interaction.md#rule-38) |
| Focus after a close goes to the trigger; after a removal, the next item, the previous, or the list; after a route change, the heading (`tabindex="-1"`), with a unique `document.title` | [RULE-40](../../../spec/foundations/rules/interaction.md#rule-40) |
| Each write sends the version it read (`If-Match`, or a `version` column checked in the update); a `409` or `412` shows what changed and lets the person choose, keeping what they typed | [RULE-41](../../../spec/foundations/rules/interaction.md#rule-41); `pedd-conflict-writes=1` |

## Performance

| Rule | Measured by |
|---|---|
| Space is reserved for what loads: skeleton sizes, image width and height, fonts with a fallback of the same metrics | No layout shift: `layoutShift` of [page-check.js](../scripts/page-check.js) after the data arrives; at most 0.1 for the page (Core Web Vitals' "good") unless `Quality Standards` says less |
| No code copied: a second copy is a component or a function | The copy detector, `npx jscpd@5.4.3 --min-tokens 50` |
| Nothing heavy runs on input; long lists paginate in the database, or virtualize past a few hundred rows | Input responsiveness (INP) |
| The largest element of the page loads first | LCP |
| Memoize only what a measurement shows is slow | — |
| The reads a screen needs at mount go in one; no request twice | ARCH-14 Performance lens |

## React and Next.js

Only when `.pedd/stack.json` lists them.

| Rule | Why |
|---|---|
| Server Components by default; `"use client"` only on the leaves that need state, effects or browser APIs | Less JavaScript sent, and data read where it lives |
| Props that cross into a client component are serializable; server-only code never imports into one | It fails at build, or leaks |
| Each route segment maps its states: `loading.tsx` is its skeleton, `error.tsx` its error with a retry, `not-found.tsx` its not found | The states come from the framework, not from each screen |
| Writes go through Server Actions or route handlers, and revalidate what they change | What reads after a write is refreshed (ARCH-14) |
| `useActionState` and `useFormStatus` for a form's errors and pending state; `useOptimistic` for an optimistic update, reverted on failure | — |
| `next/image` and `next/font` | Reserved space, no layout shift |
| Stable keys from the data, never the index, in a list that can reorder | Rows keep their state |
