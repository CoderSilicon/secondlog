# Accessibility

SecondLog aims to be usable by as many people as possible. This document describes what the app currently does for accessibility, where it falls short, and how to report problems.

## What works today

### Keyboard access

Every action in the app is reachable without a mouse:

- **Tab / Shift+Tab** moves focus through the title field, description, date pickers, time fields, and buttons in a logical order.
- **Enter** activates the focused button (Log task, Save, Cancel, Export, Edit, Delete, window controls).
- **CalendarDatePicker** fields are fully keyboard-operable — open with Enter/Space, navigate days with arrow keys.
- The window can be moved by dragging the header; double-clicking the header maximizes/restores. Minimize, maximize, and close are real buttons and work from the keyboard.

### Screen readers

Avalonia exposes the UI through UI Automation on Windows. All controls carry accessible names:

- Every text field has `AutomationProperties.Name` ("Task title", "Description", "Start date", "Start time", "End date", "End time").
- Icon-only buttons — Edit, Delete, Minimize, Maximize, Close — have explicit names plus tooltips, so they are never announced as "button" with no label.
- The Export button and form actions use real text content, which screen readers announce naturally.

### Visual

- **Contrast**: body text `#EDEDEF` on background `#111113` is roughly 17:1 — far above the WCAG AA requirement of 4.5:1. Muted text `#85858D` on `#111113` is roughly 4.9:1, which passes AA for normal text.
- **Focus indicators**: text fields show a visible border change on focus; buttons and pickers use the Fluent theme's focus visuals.
- **No color-only meaning**: validation errors appear as text messages (not just red styling), and destructive actions are labeled "Delete" rather than conveyed by color alone.
- **DPI scaling**: the app is DPI-aware (`app.manifest`) and scales with Windows display settings.
- **Motion**: the only animations are subtle 0.1–0.15s color/opacity transitions — nothing flashes or moves across the screen.

## Known limitations

- **Time fields require 24-hour input.** The start/end time boxes take `HH:MM:SS`. There is no AM/PM toggle or 12-hour entry mode, which may be a barrier for some users. (Display is always 12-hour AM/PM.)
- **Faint text is decorative.** `#5C5C64` is used only for placeholder text and hints; it does not meet AA contrast for body text and should not carry essential information.
- **No high-contrast theme.** The monochrome dark theme is the only theme; there is no light or high-contrast variant.
- **Compact targets.** Buttons and icon actions are sized for a desktop pointer, not the 44px touch-target guideline.
- **Reduced-motion preference** is not explicitly honored — transitions are short enough to be unobtrusive, but the OS "reduce motion" setting does not disable them.
- **Edit-mode keyboard flow** is functional but not optimized: entering edit mode moves focus to the row, and Save/Cancel must be tabbed to.

## Reporting an accessibility problem

If something is hard or impossible to use — with a screen reader, keyboard-only, or otherwise — please open an issue describing:

1. What you were trying to do
2. The assistive technology or input method you used
3. What happened vs. what you expected

Good-faith accessibility reports are treated as bugs, not feature requests.
