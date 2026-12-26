# @editorcn/block-editor

## 0.7.0

### Features

- A card appears when you hover a link or move the caret into one, with Open, Copy, Edit and Remove. Read-only editors show Open and Copy only.
- The link form edits the address, the link text and "Open in new tab", and shows an inline error for invalid input. With nothing selected, it inserts the typed text as a new link.
- Bare domains get `https://` and emails become `mailto:`. Relative paths, `#anchor`, `mailto:` and `tel:` links are kept as typed. `javascript:`, `data:`, `vbscript:` and `file:` links are rejected, and the card won't open them if a document already contains one.
- Mod+K opens the link form.
- New exports: `Link`, `LinkMenu` (also `BlockEditor.LinkMenu`), `normalizeLinkHref` and `requestLinkForm`.

### Changes

- The bubble menu's link button opens the shared link form instead of its own URL field. `BlockEditor` renders the form, and a standalone `BubbleMenu` brings its own.
- Use the exported `Link` extension so "Open in new tab" is set per link. Tiptap's own `Link` gives every link `target="_blank"` by default, which hides the option.

## 0.6.4

### Fixes

- On touch screens, the bottom toolbar stays on top of the on-screen keyboard when the editor sits inside a scrolling or `overflow: hidden` box. Before, it could end up behind the keyboard or in the middle of the editor.
- The editor is a flex column, so the bottom toolbar sits at the bottom of the height the editor is given instead of right under the last line of text.

## 0.6.2

### Changes

- The source uses preset slots, which the build turns into the default preset's classes. No change to exports, styles or behavior for npm users.

## 0.6.0

### Changes

- The source follows the extensions layout: `core/`, `icons/`, `ui/` and a folder per feature. Components in `ui/` have plain names (`Button`, `Dropdown`, `DropdownItem`, `DropdownSeparator`, `Separator`, `Overlay`) instead of `Rte*` / `Bubble*`.
- No change to exports, styles or behavior for npm users. Registry users get new file paths; see the [changelog entry](https://www.rtecn.space/docs/changelog/2026-11-28-ui-structure).

## 0.5.3

### Fixes

- The slash menu's suggestion list has a display name, and its empty state uses curly quotes (`No results for “…”`), so `react/display-name` and `react/no-unescaped-entities` no longer flag it.
- The image slash item uses lucide's `ImageIcon` export instead of `Image`, so `jsx-a11y/alt-text` no longer mistakes the icon for an `<img>`.

## 0.5.1

### Dependencies

- `@tiptap/react` peer range is now `>=3.0.1 <4`. The bubble menu imports `@tiptap/react/menus`, which 3.0.0 doesn't export.
- `lucide-react` range is now `>=0.400.0 <2.0.0`, so projects on lucide-react 1.x don't get a second copy.

### Changes

- No visible change to the icons. `icons.tsx` is now shared with the shadcn registry (where it follows the project's `iconLibrary`), and the npm build still renders lucide icons.

## 0.5.0

The block editor chrome is now styled with Tailwind classes instead of a hand-written stylesheet. It looks the same, but npm installs need two lines of Tailwind setup.

### Upgrading

In the CSS file that imports `tailwindcss`, import the block editor theme and add the package to Tailwind's sources (the path is relative to that file):

```css
@import "@editorcn/block-editor/theme.css";
@source "../node_modules/@editorcn/block-editor/dist";
```

Keep importing `@editorcn/block-editor/style.css` as before. Without `@source`, the bubble menu, slash menu and drag handle are unstyled, and the touch toolbar shows on desktop. Without the theme import, the build still passes, but the menus don't animate.

### Changes

- The drag handle, bubble menu, dropdowns, color picker, link form, slash menu and touch toolbar use Tailwind utility classes. The old class names (`.block-editor-bubble-menu`, `.block-editor-slash-menu` and so on) stay on the elements, so your CSS that targets them keeps working. Because the utilities live in Tailwind's `utilities` layer, plain CSS now overrides them without `!important`.
- New `preset` prop on `BlockEditor`: `"block"` (default, the current look) or `"document"` (the toolbar editor's typography). The content element gets `editorcn-content` and `data-preset`.
- Animations are Tailwind theme variables (`--animate-block-editor-bubble-pop-in`, `--animate-block-editor-slide-in`, `--animate-block-editor-fade-in`, `--animate-block-editor-fade-out`) in the new `theme.css` export. Override one by setting it again in your own `@theme` block.
- The bubble menu keyframe is renamed from `bubble-pop-in` to `block-editor-bubble-pop-in`.

## 0.4.1

- The package now ships `dist`. 0.4.0 only contained `src`, so importing it failed with `ERR_MODULE_NOT_FOUND`.
