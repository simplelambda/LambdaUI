---
name: lambdaui-design
description: Compose accessible LambdaUI interfaces from public contracts and choose registered or selectively bundled icons.
---

# LambdaUI Design

Read the `x-lui` entries in `@simplelambda/lambdaui/custom-elements.json` before choosing components, properties or slots. Use `properties[].allowedValues`, `slots[].cardinality`, `styles.parts`, `styles.tokens` and `composition` to decide what an editor can expose.

- Use Toolbar for actions, AppShell for application chrome, and PageLayout and PageHeader for page content. Omit unused shell regions. Use SplitPane for adjoining resizable regions, Sidebar for navigation and Surface for generic tools or inspectors.
- Use Toolbar's default, `center` and `end` slots for spatial regions. Use `justify="center"` or `justify="end"` with default-slot controls for a single action cluster. Group related controls with a labeled container. Use Spacer with wrapping Stack for bespoke arrangements.
- Prefer `variant="plain"` on bars embedded in another surface. Keep default-size ghost icon buttons for familiar frequent actions. Use visible text when an action is ambiguous, uncommon, primary, destructive or easily confused with another action.
- Supply each icon button with a meaningful `label`. Wrap it in `lui-tooltip` with `tooltip=""` on the button when the tooltip must appear on keyboard focus. Use `toggle` and `pressed` for persistent state and keep the accessible label stable.
- Verify IDs with `findLucideIcon()` or `listIcons()`. Use named imports from `lucide` and register the chosen nodes with `registerLucideIcon()`. Use the separate catalog export in authoring tools. Use the same icon collection for routine controls and dedicated, licensed assets for marks or flags.
- Use badges for decision-relevant status. Prefer spacing and typography to permanent borders around every control.
- Review real screenshots at narrow and wide sizes in light and dark themes. Check RTL, keyboard reachability, focus visibility and target size on the rendered page.
