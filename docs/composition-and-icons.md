# Composition and Icon Authoring

## Structural audit

| Components                             | Findings and public composition                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toolbar                                | The existing default and end slots covered two edges. Add a center region, logical distribution and alignment, token gaps, wrap, overflow and surface options. Use labeled groups for related actions.                                                                                                                                                                |
| StatusBar                              | Keeps its live-region semantics. Adds distribution, wrap, token gap and a plain appearance. Place interactive controls in a Toolbar.                                                                                                                                                                                                                                  |
| AppShell                               | Already supports omitted sidebars and optional header, aside and footer. Adds an opt-in persistent narrow aside, a sidebar CSS Part, and an aside padding token. Use a bounded shell size for independent scrolling.                                                                                                                                                  |
| PageLayout and PageHeader              | PageLayout already limited content width and had optional header and footer. It now positions the constrained column and controls section spacing. PageHeader adds an icon, rich heading and description slots, heading level, alignment, gap, direction and borderless appearance.                                                                                   |
| Sidebar, SidebarGroup and SidebarItem  | Sidebar already has regular and compact headers, independent scroll, footer, collapse and keyboard/pointer resizing. `position="end"` moves the resize handle and border to the content-facing edge. Group and Item retain navigation semantics. Keep independent actions in the header or footer and place generic tools in Surface, SplitPane or an AppShell aside. |
| SplitPane and MasterDetail             | SplitPane already has axis, ratio, bounds, keyboard/pointer resize and independent scroll. MasterDetail already reflows and has a configurable master width. Use SplitPane when users need resize behavior.                                                                                                                                                           |
| Stack, Grid and Spacer                 | Stack already covered wrap and token gaps. Adds even distribution and fit sizing. Grid already covered equal tracks and auto-fit. Adds item alignment and fit sizing. Spacer or standard `flex` on children can absorb available space. Use standard logical margins and size rules on hosts for advanced layouts.                                                    |
| Card and Surface                       | Card already has named regions and an elevated treatment. Surface already has padding, background treatments and an exposed base. Compose headings, footers and separate scroll regions with Stack and Surface.                                                                                                                                                       |
| Tabs, ButtonGroup and SegmentedControl | Tabs manages labeled panels and keyboard navigation. ButtonGroup already supports both orientations and joined actions. SegmentedControl remains a compact single-choice control. Use Stack or Toolbar for wrapping heterogeneous actions.                                                                                                                            |
| Dialog                                 | Already has named actions, size presets, a scrollable body and CSS Parts. Compose richer headers and footers in its content and actions slots.                                                                                                                                                                                                                        |
| IconButton                             | Retains ghost, solid, outline, size, loading and disabled treatments. Use `toggle` with `pressed` for persistent state, and `tooltip` to customize the native title.                                                                                                                                                                                                  |

## Toolbar recipes

```html
<lui-toolbar label="Document tools" variant="plain" padding="none" gap="2">
  <lui-stack direction="row" gap="1" role="group" aria-label="Edit history">
    <lui-icon-button icon="undo" label="Undo"></lui-icon-button>
    <lui-icon-button icon="redo" label="Redo"></lui-icon-button>
  </lui-stack>
  <lui-text slot="center">Release Notes</lui-text>
  <lui-tooltip slot="end" text="Save draft">
    <lui-icon-button icon="save" label="Save draft" tooltip=""></lui-icon-button>
  </lui-tooltip>
</lui-toolbar>
```

With only the default slot, use `justify="start"`, `"center"` or `"end"` for a single cluster, and `"between"`, `"around"` or `"evenly"` for distribution. With named regions, the default `justify="auto"` assigns their logical positions. Use `orientation="vertical"` for a tool rail, or `wrap="nowrap" overflow="auto"` for scrolling commands. Default overflow is visible, which lets menus and hints extend beyond the bar when their positioning permits. Arrow keys move among actions across groups. On browsers using the keyboard fallback, form controls and nested widgets keep their own keyboard behavior and tab stops.

## Offline catalog and selective production icons

```ts
import { Camera, Database, FolderOpen } from 'lucide';
import { getIcon, registerLucideIcon } from '@simplelambda/lambdaui/icons';

registerLucideIcon('camera', Camera);
registerLucideIcon('database', Database);
registerLucideIcon('folder-open', FolderOpen);
console.assert(getIcon('database'));
```

Install the official vanilla `lucide` package in the consuming project at the version reported by `lucideCatalog.version`. Each named import gives the existing registry adapter its typed icon nodes. Tree-shaking keeps the selected SVGs in a production build. LambdaUI ships its essential registry by default. `listIcons()` and `getIcon(id)` describe currently registered icons. Aliases in the catalog resolve to a canonical description and export. An alias only renders if the application has registered that alias.

```ts
import {
  findLucideIcon,
  lucideCatalog,
  searchLucideIcons,
  spanishIconQueries,
} from '@simplelambda/lambdaui/icons/catalog';

const matches = searchLucideIcons('abrir carpeta', { synonyms: spanishIconQueries });
const entry = findLucideIcon('align-right');
console.log(entry?.id, entry?.exportName, matches[0]?.id, lucideCatalog.version);
```

Use the separate `@simplelambda/lambdaui/icons/catalog.json` export for tools that consume JSON directly. The catalog is generated from Lucide 1.84.0 icon, category and tag metadata and the matching vanilla package exports. Short descriptions use upstream use cases where available, with a generated name and keyword summary elsewhere. Each entry supplies its ID, display name, categories, keywords, aliases and import name. Localized queries can be provided through a synonym map or through the picker's catalog keywords. The Spanish map covers representative authoring terms.

Use the catalog in authoring tools. Use static named imports in generated application source. For local, user-owned icons, the same registry accepts supported SVG geometry and validates it through the shared safety boundary. Keep flags and technology logos in an application-owned catalog with verified licensing and trademark requirements. Use SVG fill/stroke geometry for licensed multicolor assets where feasible, or vetted image assets through slots when the geometry format is unsuitable.

To regenerate the catalog, update the pinned `lucide` dependency, extract the matching [Lucide release](https://github.com/lucide-icons/lucide/releases), and run `npm run icons:generate -- /path/to/lucide-release`. Review the version, inventory, license and named-import validation tests.

## Icon picker and visual editors

Import `@simplelambda/lambdaui/icon-picker` and set `picker.catalog` to metadata from Lucide or your own collection. Without a catalog, the picker browses registered icons. Listen for `lui-change` and persist its `detail.value` in the consuming application. An empty value indicates clearing. Supply localized labels, category names and keywords through the public properties.

An authoring app can optionally bundle local preview geometry and listen for `lui-preview-request`. Its `detail.names` contains the unregistered IDs for the visible page and current selection. Register the corresponding vetted definitions through `registerLucideIcon` or `registerIcons`. Attach the listener before assigning the catalog. The gallery demonstrates full local previews. A production app can pass a much smaller subset or rely on its existing registry.

In SimpleAppStudio or another visual editor:

1. Read `x-lui` from `@simplelambda/lambdaui/custom-elements.json`. Build the property inspector from the declared allowed values, layout group, editability and editor hints. Preserve numeric values for numeric settings such as `headingLevel`.
2. Derive named drop zones and region cardinality from `slots` and `composition`. Preserve the real `slot` attribute for assigned children at render and export time.
3. Use `editor.control: "icon"` to open the picker where the contract advertises it. Validate against the selected collection using `findLucideIcon()` or the application allowlist, and use `getIcon()` to verify runtime registration. Reject or surface unknown IDs during authoring.
4. Save canonical IDs in the document and generate static Lucide imports for the used set. Keep the editor's large preview bundle, history and favorite lists in the authoring application.
5. Where a predefined page renderer constructs Toolbar and PageLayout itself, provide a way to set the corresponding properties. The current SimpleAppStudio renderer builds several of those compositions directly. Its structured pages also write `max-width="xl"`; choose one of the contract presets `sm`, `md`, `lg` or `full`.

Explore the live [Toolbar compositions](../examples/components/toolbar.html), [Icon picker](../examples/components/icon-picker.html), [focused preview without navigation](../examples/compositions/focused-preview.html), [AppShell workspace](../examples/compositions/app-shell.html) and [Technical Workbench](../templates/applications/technical-workbench.html).
