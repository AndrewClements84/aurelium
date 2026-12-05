# Accessibility

The interface uses semantic landmarks, one primary heading per page, native buttons and labelled form controls, explicit table headers, and status text alongside colour. A skip link moves directly to the main content. Visible focus rings, reduced-motion styles, keyboard-operated sliders and review tabs, and native dialogs support keyboard use.

Dialogs receive unique accessible names and use the browser's focus containment, Escape handling and focus return. The command palette opens with Ctrl/⌘ K. Data tables provide the underlying values for charts, and the forecast table's scroll region is keyboard focusable. Transaction filters and exports preserve the same data scope.

The Playwright suite runs axe-core WCAG A/AA checks on six routes at desktop and phone sizes, plus settings and payment-review dialogs. Tests also check horizontal page overflow, confirmation, required reasons, and focus restoration after closing a review. These automated checks do not replace assistive-technology testing or establish complete WCAG compliance.

Before a production release, test the actual device/browser matrix with screen readers, high zoom, forced colours, switch access and representative finance workflows. In particular, verify dense tables, tooltips, mobile navigation and all stateful empty or error conditions with users of assistive technology.
