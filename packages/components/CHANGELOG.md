# @frontify/fondue-components

## 37.0.0-rc.12

### Patch Changes

- [#3238](https://github.com/Frontify/fondue/pull/3238) [`72587a4`](https://github.com/Frontify/fondue/commit/72587a445a4691070adb44cc1d4e2146af7c5f0c) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(ScrollArea): with `showShadow`, the content at the top edge is no longer cut off sharply when scrolling starts, because the fades now grow from the edge instead of sliding in.

## 37.0.0-rc.11

### Patch Changes

- [#3088](https://github.com/Frontify/fondue/pull/3088) [`df4af2a`](https://github.com/Frontify/fondue/commit/df4af2a07e4b8ce095b3219d754892ae8573b78e) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(EditableText, Textarea): ignore the Enter that confirms an input-method composition: EditableText no longer commits and Textarea no longer calls `onEnterPressed`

## 37.0.0-rc.10

### Minor Changes

- [#3231](https://github.com/Frontify/fondue/pull/3231) [`269926c`](https://github.com/Frontify/fondue/commit/269926cb315e1a75cc960c5dfdba9a81808c8f3a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(ScrollArea): `showShadow` now fades the content out at the top and bottom edges while there is more content in that direction, instead of showing a grey inset shadow. The fade works on any background.

### Patch Changes

- [#3233](https://github.com/Frontify/fondue/pull/3233) [`92aa22b`](https://github.com/Frontify/fondue/commit/92aa22bc5e00bd91b2e24031df96873326c18615) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(SegmentedControl): announce each item's label once

## 37.0.0-rc.9

### Major Changes

- [#3156](https://github.com/Frontify/fondue/pull/3156) [`34a9059`](https://github.com/Frontify/fondue/commit/34a9059c5613b17aed10beb5cd81d4b2238a7034) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Table)!: add `sticky` to `Table.HeaderCell` and `Table.RowCell` so several columns can be pinned to the start or end edge; the table measures the offsets

  `firstColumnSticky` and `lastColumnSticky` have been removed from `Table.Body`. Set `sticky="start"` or `sticky="end"` on the header cell and the body cells of that column instead.

### Minor Changes

- [#3215](https://github.com/Frontify/fondue/pull/3215) [`75ff68c`](https://github.com/Frontify/fondue/commit/75ff68c6c35c7a2f7edab74381d3ba301121d4e8) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - feat(DatePicker): add a `placeholder` prop to `DatePicker.Input`, shown when no date is selected. It defaults to "Select Date", so existing inputs don't change.

- [#3218](https://github.com/Frontify/fondue/pull/3218) [`d21c8dd`](https://github.com/Frontify/fondue/commit/d21c8ddfb93e492edcb80feb640a0b346efef56b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: make the package compatible with React 19, `@frontify/fondue` itself still requires React 18

### Patch Changes

- [#3224](https://github.com/Frontify/fondue/pull/3224) [`a9d45c6`](https://github.com/Frontify/fondue/commit/a9d45c6018ca8a10b4dabccf6dda91053a6f53da) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: address the new oxlint warnings in the components package

## 37.0.0-rc.8

### Minor Changes

- [#3213](https://github.com/Frontify/fondue/pull/3213) [`b8ecbd5`](https://github.com/Frontify/fondue/commit/b8ecbd576a6b67c0a8dcc9dfca1a539fbc22339d) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card)!: move `dropTarget` from `Card.Banner` to `Card.Root`. A drop target card now takes the secondary container color as a whole, the banner drops its background and border, and the banner icon shows in the primary color. Pass `dropTarget` to `Card.Root` instead of `Card.Banner`.

### Patch Changes

- [#3212](https://github.com/Frontify/fondue/pull/3212) [`5663e09`](https://github.com/Frontify/fondue/commit/5663e09213348ae86dd0e2ed055f21910fc376fa) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Label): keep the required asterisk out of the field's accessible name

  Screen readers read the asterisk of a required `Label` as part of the field's name, as in "Name star". The asterisk is still shown, but it has empty alt text now, so the name is just "Name".

## 37.0.0-rc.7

### Patch Changes

- [#3177](https://github.com/Frontify/fondue/pull/3177) [`777411d`](https://github.com/Frontify/fondue/commit/777411df2aa8e6b8bb3fda2f9c419a303db218c9) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - fix(TextInput): keep the success and error icons at full size in narrow inputs

  The status icon could shrink below 16px when the input was narrow or had slots, because it was the only shrinkable item next to the full-width input.

## 37.0.0-rc.6

### Minor Changes

- [#3174](https://github.com/Frontify/fondue/pull/3174) [`a461c81`](https://github.com/Frontify/fondue/commit/a461c81ddb23fe2b9025d53772e497e2104eb433) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): add `backgroundColor` to `Card.BannerImage` and an `overlay` variant to `Card.BannerIcon`. The overlay variant centers a white icon with a shadow on top of the banner image, for example a play icon on a video preview.

  `Card.BannerImage` `padding="small"` is now 16px instead of 12px, to match the design for logo and icon previews.

### Patch Changes

- [#3167](https://github.com/Frontify/fondue/pull/3167) [`f281aec`](https://github.com/Frontify/fondue/commit/f281aeca55516deeda5ff4458571c7687fac7eb5) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): draw a 1px `line-subtle` border around `Card.Banner`.

- [#3167](https://github.com/Frontify/fondue/pull/3167) [`f281aec`](https://github.com/Frontify/fondue/commit/f281aeca55516deeda5ff4458571c7687fac7eb5) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): add `tabIndex` for the overlay and `checkboxTabIndex` for the selection checkbox to `Card.Root`, so a parent widget such as a grid can manage the tab order.

## 37.0.0-rc.5

### Minor Changes

- [#3151](https://github.com/Frontify/fondue/pull/3151) [`d7d52ae`](https://github.com/Frontify/fondue/commit/d7d52ae1bd8262398c580d3a205dafb67551bc04) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Select): add `size` with `small` and `medium` to `Select` and `Select.Combobox`. Small is 24px tall and lines up with the small `Button`.

### Patch Changes

- [#3162](https://github.com/Frontify/fondue/pull/3162) [`aced13f`](https://github.com/Frontify/fondue/commit/aced13f9239a98b4ad871d477ee09eba6b674270) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Flyout): keep focus in the flyout on Shift+Tab when its first control is a segmented control or radio list

- [#3161](https://github.com/Frontify/fondue/pull/3161) [`92777ab`](https://github.com/Frontify/fondue/commit/92777ab13e042a90492caf1ff9be9c64aa6016c9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Select): expose `Select.Group` as a group to screen readers. The group gets `role="group"` and, with a `heading`, is named after it through `aria-labelledby`. The heading is `aria-hidden`, since a group in a listbox may only contain options.

- [#3157](https://github.com/Frontify/fondue/pull/3157) [`7cacec9`](https://github.com/Frontify/fondue/commit/7cacec91506ecc09c215174252ccd941963786ee) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Table): show the selected and hover row highlight on sticky first and last columns

## 37.0.0-rc.4

### Minor Changes

- [#3142](https://github.com/Frontify/fondue/pull/3142) [`cbfc73b`](https://github.com/Frontify/fondue/commit/cbfc73b12bc77365068edfcc48d091e96edee426) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): update the card to the new design. The card now has 8px inner padding and 12px corners, so the banner, thumbnail and actions line up on the same edge. The banner is 16:9, always keeps its rounded corners and stays dim on hover. The thumbnail is 36px and the title uses the small text size. A selected card has the active surface and a 2px border inside it. The banner description, checkbox and badges follow the new spacing. Banner icons are now 48px and thumbnail icons 20px. For a user-defined color, such as a folder color, pass `color` to the icon inside `Card.BannerIcon` or `Card.ThumbnailIcon`.

- [#3143](https://github.com/Frontify/fondue/pull/3143) [`160c66e`](https://github.com/Frontify/fondue/commit/160c66e77df456627a0f2a9fac13c5847b1ad427) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: give screen readers a name for the `Slider` thumb, `Dropdown.Group` and the `Tabs` overflow button.

  - `Slider`: `aria-label`, `aria-labelledby` and `aria-describedby` move from the root to the thumb. A range puts the label on a `role="group"` root, names its thumbs in the current locale and gives every thumb the description. Disabled thumbs get `aria-disabled`. Tests that read `aria-label` from the slider root now find it on the thumb, `getByRole('slider')`.
  - `Label`: when `htmlFor` points at a `Slider`, a click focuses its first thumb.
  - `Dropdown.Group`: the group is named after its `heading` through `aria-labelledby`. The heading no longer renders a `span[aria-label]` and is `aria-hidden`.
  - `Tabs`: the overflow button is named "More tabs".
  - Locales: new keys `Slider_minimum`, `Slider_maximum`, `Slider_valueOfCount` and `Tabs_moreTabs`. A custom locale built against `TranslationStrings` must add them.

- [#3147](https://github.com/Frontify/fondue/pull/3147) [`63ff159`](https://github.com/Frontify/fondue/commit/63ff15972b4fd4cb671811bbfc12837066606917) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RadioList): rename the `pill` variant to `chip`. Replace `RadioList.Root variant="pill"` with `variant="chip"`.

- [#3133](https://github.com/Frontify/fondue/pull/3133) [`854df6f`](https://github.com/Frontify/fondue/commit/854df6f8ee2febc5ac1d68aeca956146be287a48) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat(Table): add a `focusable` prop to `Table.Row` so rows that hold their own focusable control are no longer an extra Tab stop

- [#3114](https://github.com/Frontify/fondue/pull/3114) [`a5a5a2c`](https://github.com/Frontify/fondue/commit/a5a5a2cacb8c2ffd2a1756485b58d38d05bce09d) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat(Tag): translate the add and dismiss button names and add `addLabel` and `dismissLabel` to name them after the action, for example "Remove link to cotton"

### Patch Changes

- [#3113](https://github.com/Frontify/fondue/pull/3113) [`d9a247d`](https://github.com/Frontify/fondue/commit/d9a247dded33222334b9da1122f0f3e019bb7053) Thanks [@jcosta33](https://github.com/jcosta33)! - Update dependencies to the latest patch and minor versions the current ranges already allow. Scroll area moves to 1.4.0, which includes the thumb-tracking fix, and the local patch is removed.

- [#3146](https://github.com/Frontify/fondue/pull/3146) [`df8823a`](https://github.com/Frontify/fondue/commit/df8823afc8a089da447858554c102489e11e0bed) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): position the checkbox and badges from the banner, restore the white background and drop the minimum width. The card no longer has a minimum width, so set the column width in the layout that holds the cards. The card sets its icon sizes, 48px in the banner and 20px in the thumbnail, so don't pass `size` to those icons. The checkbox now renders inside `Card.Banner`, and the banner description starts below it, so the description no longer needs a fixed space for the checkbox. `Card.Banner`'s `tone` prop is replaced by `dropTarget`: use `dropTarget` instead of `tone="inverted"`, and remove `tone="dim"`, since the banner is always dim.

## 37.0.0-rc.3

### Patch Changes

- [#2959](https://github.com/Frontify/fondue/pull/2959) [`64301ce`](https://github.com/Frontify/fondue/commit/64301ceb88436477fe8bf8d1243b11a68ca2019b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): rebuild the tree when reorderable or multiSelect changes after mount

  The tree is rebuilt when either prop changes, so internal focus and rename drafts reset while selection and expansion stay as passed in.

## 37.0.0-rc.2

### Minor Changes

- [#3108](https://github.com/Frontify/fondue/pull/3108) [`e90d1bf`](https://github.com/Frontify/fondue/commit/e90d1bf5928b85014c35b825a216651b4ecfb85f) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): add `actionsVisibility` to `Card.Root`. Set it to `hover` to hide the `Card.Action` children until the card is hovered, has keyboard focus or has an open menu, so the title gets the full width. The default `always` keeps the current behaviour.

- [#3084](https://github.com/Frontify/fondue/pull/3084) [`4f5626d`](https://github.com/Frontify/fondue/commit/4f5626d9639b4a81558c0c92119cddf1af566791) Thanks [@mikeyrayvon](https://github.com/mikeyrayvon)! - feat(RadioList): add a `pill` variant. `RadioList.Root variant="pill"` renders each `RadioList.RadioButton` as a pill with its children inside and a checkmark when selected. `RadioList.RadioButton` now renders its children.

  ```tsx
  <RadioList.Root
    variant="pill"
    aria-label="Page size"
    value={size}
    onValueChange={setSize}
  >
    <RadioList.RadioButton id="a4" value="a4">
      A4 <Badge size="small">12</Badge>
    </RadioList.RadioButton>
    <RadioList.RadioButton id="letter" value="letter">
      Letter
    </RadioList.RadioButton>
  </RadioList.Root>
  ```

- [#3106](https://github.com/Frontify/fondue/pull/3106) [`2809824`](https://github.com/Frontify/fondue/commit/2809824f273f4cbd1c4d8b109429076aaf4a3723) Thanks [@jcosta33](https://github.com/jcosta33)! - feat: add a small size to Segmented Control

### Patch Changes

- [#3112](https://github.com/Frontify/fondue/pull/3112) [`ab677bc`](https://github.com/Frontify/fondue/commit/ab677bc458458f81ed256d1367334fa1d30e2798) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): ease the banner corners with the hover background, so they no longer snap to square before the card is tinted

- [#3107](https://github.com/Frontify/fondue/pull/3107) [`13a5be5`](https://github.com/Frontify/fondue/commit/13a5be559ec82d81270617911daa77676a634aed) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): keep the selection checkbox border when a card is selected, so the box and its check mark no longer move

- [#3099](https://github.com/Frontify/fondue/pull/3099) [`a541057`](https://github.com/Frontify/fondue/commit/a541057c61d9e9803a21c9d4b89041a7f547af99) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(ColorPicker): explain an invalid hex value below the field and link it to the input

- [#3093](https://github.com/Frontify/fondue/pull/3093) [`e737498`](https://github.com/Frontify/fondue/commit/e737498f217159d8e83fc0860e1d7469012f8dd1) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Label): focus a `contenteditable` `role="textbox"` target when the label is clicked

- [#3101](https://github.com/Frontify/fondue/pull/3101) [`3693a48`](https://github.com/Frontify/fondue/commit/3693a48b6d54182e4a857123588b1c5a3bfd429d) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Select): open the list on the selected option, name the list from the trigger's `aria-label`, and drop the unnamed dialog around it

## 37.0.0-rc.1

### Patch Changes

- [#3026](https://github.com/Frontify/fondue/pull/3026) [`9b6a452`](https://github.com/Frontify/fondue/commit/9b6a452773883a485b221894cea4496708a679db) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(ColorPicker): the HEX field of `ColorPicker.Values` reports each valid typed value through `onColorChange`, as the R, G, B and alpha fields already do, instead of only on blur

- [#3083](https://github.com/Frontify/fondue/pull/3083) [`8d134e1`](https://github.com/Frontify/fondue/commit/8d134e1ec9dd723a9782bda0f15e1e8919dec3a2) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Divider): set `aria-orientation` on a vertical divider and stop the browser default border width from widening it

## 37.0.0-rc.0

### Patch Changes

- [#3035](https://github.com/Frontify/fondue/pull/3035) [`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581) Thanks [@noahwaldner](https://github.com/noahwaldner)! - First release candidate for Fondue v14.

## 37.0.0-beta.1

### Major Changes

- [#3019](https://github.com/Frontify/fondue/pull/3019) [`4e92d69`](https://github.com/Frontify/fondue/commit/4e92d69a07cd9df0763a2e00cbd78c7ca3ceb4ed) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat!: remove deprecated APIs

  - `Accordion.Trigger`: put the content in `Accordion.Header` directly.
  - `Table.Root` `sticky` (`'head' | 'col' | 'both'`): use `Table.Header sticky` for a sticky header, and `Table.Body firstColumnSticky` or `lastColumnSticky` for sticky columns.
  - `Textarea` `extraActions` and the `ExtraAction` type: use `Textarea.Slot` with your own buttons.
  - `ThemeProvider` `translations`: use `locale`.

### Patch Changes

- [#3013](https://github.com/Frontify/fondue/pull/3013) [`b7bc6c7`](https://github.com/Frontify/fondue/commit/b7bc6c7774795824cdcf52cb10201162d83ee252) Thanks [@noahwaldner](https://github.com/noahwaldner)! - docs: update import paths and links for fondue 14. The SDK guides no longer mention the removed `@frontify/fondue` root entry or `@frontify/fondue/styles`, and `ThemeProvider` points to `@frontify/fondue/components/locales`.

## 37.0.0-beta.0

### Major Changes

- [#3008](https://github.com/Frontify/fondue/pull/3008) [`40df7a2`](https://github.com/Frontify/fondue/commit/40df7a2c25b4d2ec66e4bc2017c966fa277fda03) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - Release components on the fondue v14 line, continuing from 36.0.2. The peer dependency now requires `@frontify/fondue-tokens` 6.

### Patch Changes

- [#2978](https://github.com/Frontify/fondue/pull/2978) [`a59db73`](https://github.com/Frontify/fondue/commit/a59db7301cbb6d4dd9d62dcdad5bbd63542bc49b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix: declare `sideEffects` in both packages so bundlers drop the icons and components you do not import.

- [#2994](https://github.com/Frontify/fondue/pull/2994) [`d5df360`](https://github.com/Frontify/fondue/commit/d5df3600960affc56fbf662d807ef3a31578ce20) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Select): reset the option menu's list margin, padding and bullets so it has no empty strip on pages without a CSS reset

- [#2965](https://github.com/Frontify/fondue/pull/2965) [`e610067`](https://github.com/Frontify/fondue/commit/e610067b4878e90f675aabb4a61333002bd99105) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tabs): call `onActiveTabChange` once per tab change. `@radix-ui/react-tabs` 1.2.1 focuses the trigger on mouse down, which with automatic activation requested the tab twice, so controlled Tabs called the handler twice per click. See https://github.com/radix-ui/primitives/pull/4060 and https://github.com/Frontify/web-app/pull/18284.

- [#2975](https://github.com/Frontify/fondue/pull/2975) [`66a5800`](https://github.com/Frontify/fondue/commit/66a5800ac077b4bf23f943e845b68cec8b7a7c3a) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(TextInput, Textarea): remove the browser's default border from the inner `<input>` and `<textarea>`. Hosts without a CSS reset showed a native border inside the component frame, for example in the ColorPicker hex and opacity fields.

- [#2997](https://github.com/Frontify/fondue/pull/2997) [`a711a4d`](https://github.com/Frontify/fondue/commit/a711a4d48ceda578e757296dfbef6f0baea2ad40) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): truncate long labels so the row's actions stay in view. A long label widened the row past its container and pushed the actions out of reach.

## 34.0.0-beta.0

### Major Changes

- [#2877](https://github.com/Frontify/fondue/pull/2877) [`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - bump packages for fondue v14

### Patch Changes

- Updated dependencies [[`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7)]:
  - @frontify/fondue-icons@1.0.0-beta.0
  - @frontify/fondue-tokens@6.0.0-beta.0

## 36.0.3

### Patch Changes

- [#3016](https://github.com/Frontify/fondue/pull/3016) [`48899ef`](https://github.com/Frontify/fondue/commit/48899ef5a6beb9eb5e2bf36f36deb6a97918aa49) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(ColorPicker): forward the ref and id of `ColorPicker.Input` to its button, so focus returns to it when a flyout closes, and add the shown color to a name given by `aria-labelledby`

- [#3016](https://github.com/Frontify/fondue/pull/3016) [`48899ef`](https://github.com/Frontify/fondue/commit/48899ef5a6beb9eb5e2bf36f36deb6a97918aa49) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Select): don't show the no-match error of `Select.Combobox` while its input is empty

- [#2978](https://github.com/Frontify/fondue/pull/2978) [`a59db73`](https://github.com/Frontify/fondue/commit/a59db7301cbb6d4dd9d62dcdad5bbd63542bc49b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix: declare `sideEffects` in both packages so bundlers drop the icons and components you do not import.

- [#2991](https://github.com/Frontify/fondue/pull/2991) [`136542d`](https://github.com/Frontify/fondue/commit/136542d78767263187de2011bab9194078e79a38) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Flyout): expose `onInteractOutside` and `aria-label` on `Flyout.Content`

- [#3016](https://github.com/Frontify/fondue/pull/3016) [`48899ef`](https://github.com/Frontify/fondue/commit/48899ef5a6beb9eb5e2bf36f36deb6a97918aa49) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(OrderableList): stop making the content of a non-selectable item a tab stop when it has a drag handle

- [#2994](https://github.com/Frontify/fondue/pull/2994) [`d5df360`](https://github.com/Frontify/fondue/commit/d5df3600960affc56fbf662d807ef3a31578ce20) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Select): reset the option menu's list margin, padding and bullets so it has no empty strip on pages without a CSS reset

- [#2965](https://github.com/Frontify/fondue/pull/2965) [`e610067`](https://github.com/Frontify/fondue/commit/e610067b4878e90f675aabb4a61333002bd99105) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tabs): call `onActiveTabChange` once per tab change. `@radix-ui/react-tabs` 1.2.1 focuses the trigger on mouse down, which with automatic activation requested the tab twice, so controlled Tabs called the handler twice per click. See https://github.com/radix-ui/primitives/pull/4060 and https://github.com/Frontify/web-app/pull/18284.

- [#2975](https://github.com/Frontify/fondue/pull/2975) [`66a5800`](https://github.com/Frontify/fondue/commit/66a5800ac077b4bf23f943e845b68cec8b7a7c3a) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(TextInput, Textarea): remove the browser's default border from the inner `<input>` and `<textarea>`. Hosts without a CSS reset showed a native border inside the component frame, for example in the ColorPicker hex and opacity fields.

- [#2997](https://github.com/Frontify/fondue/pull/2997) [`a711a4d`](https://github.com/Frontify/fondue/commit/a711a4d48ceda578e757296dfbef6f0baea2ad40) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): truncate long labels so the row's actions stay in view. A long label widened the row past its container and pushed the actions out of reach.

- Updated dependencies [[`a59db73`](https://github.com/Frontify/fondue/commit/a59db7301cbb6d4dd9d62dcdad5bbd63542bc49b)]:
  - @frontify/fondue-icons@0.32.1
  - @frontify/fondue-tokens@5.2.0

## 36.0.2

### Patch Changes

- [#2966](https://github.com/Frontify/fondue/pull/2966) [`04ee335`](https://github.com/Frontify/fondue/commit/04ee335b4f5071262315ac1df2d6297fb82fc602) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Card): center `Card.BannerDescription` in the banner and only leave room for the selection checkbox when the card is selectable, so the description shows more lines. The revealed description now has a bottom border that separates it from the card content.

- [#2962](https://github.com/Frontify/fondue/pull/2962) [`eddd1cc`](https://github.com/Frontify/fondue/commit/eddd1cc0a496ba20e3f8926d893b0bc2ee25dfe2) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Tree): add `folderClickType` to `Tree.Root`. The default `'select'` keeps the current single-select behavior (the first click on a folder only selects it). `'toggle'` expands or collapses a folder on every click, for trees whose folders are only containers.

- [#2963](https://github.com/Frontify/fondue/pull/2963) [`f9f8c9f`](https://github.com/Frontify/fondue/commit/f9f8c9f39efab944a8163cb912ca31f0e17f6a7b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): keep focus where the user moved it when a rename input blurs

  Blurring the rename input still commits the name, but it no longer moves focus back to a tree row afterwards. Before, opening another row's action menu while a row was renaming closed the menu right after it opened, because the deferred focus restore pulled focus out of it. Enter and Escape still return focus to the renamed row.

- Updated dependencies []:
  - @frontify/fondue-tokens@5.2.0

## 36.0.1

### Patch Changes

- [#2923](https://github.com/Frontify/fondue/pull/2923) [`ed52d6e`](https://github.com/Frontify/fondue/commit/ed52d6e458a8c03be92559fc00fc43d648106608) Thanks [@jcosta33](https://github.com/jcosta33)! - Update runtime dependencies to the latest versions already allowed by the current majors. Radix primitives move to their current 1.x minors, except `@radix-ui/react-scroll-area`, which stays on the patched 1.2.18. `@headless-tree/*` moves to 1.8, `@react-types/shared` to 3.37, and `@ctrl/tinycolor`, `react-colorful`, and `unist-util-visit` move to their latest patches.

- [#2914](https://github.com/Frontify/fondue/pull/2914) [`cbec3e4`](https://github.com/Frontify/fondue/commit/cbec3e41f01ac497b59816bae2b771c3f10e7315) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): removing a row no longer pulls focus back into the tree after focus has moved elsewhere, such as after a dismissed row menu

- [#2931](https://github.com/Frontify/fondue/pull/2931) [`90552fe`](https://github.com/Frontify/fondue/commit/90552fe1a71ccf86b58d87b792dd711794965608) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Tree): add `onDoubleClick` to rows; the second click of a double-click no longer selects or toggles a row that has one

- [#2945](https://github.com/Frontify/fondue/pull/2945) [`35390a0`](https://github.com/Frontify/fondue/commit/35390a03b88f30045d5b8b738564fb33e43031ad) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): the drag handle no longer shifts row content in single-select reorderable trees. It overlays the row's leading space, so reorderable and static roots align. Row content in every tree moves 2px toward the end to make room for it.

- [#2949](https://github.com/Frontify/fondue/pull/2949) [`2c9db91`](https://github.com/Frontify/fondue/commit/2c9db91df4d604b5c1ee6518b64f2f8368b4753b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): derive the row geometry from shared custom properties and align the drag line in right-to-left trees

  The indent, drag handle, drag line and loading row now derive their offsets from custom properties declared once on the tree root, and the indent step comes from the same constant headless-tree uses for drop hit-testing. At the default 16px root font size nothing moves; at other root font sizes each level now indents 16px (the step drop hit-testing already used) instead of `1rem`, and the drag line follows the chevron. The drag line uses logical properties, so in right-to-left trees it starts under the target folder's chevron instead of from the left edge.

- Updated dependencies []:
  - @frontify/fondue-tokens@5.2.0

## 36.0.0

### Patch Changes

- [#2919](https://github.com/Frontify/fondue/pull/2919) [`a6eec2b`](https://github.com/Frontify/fondue/commit/a6eec2b98efd41dada738fcbe9aec1a67f090a60) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Card): stop the hover background from flickering in Chrome

- [#2920](https://github.com/Frontify/fondue/pull/2920) [`d0d8cba`](https://github.com/Frontify/fondue/commit/d0d8cba2e2ddf05c7d3d5149a23e750cbf45756d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Flyout): expose `onCloseAutoFocus` on `Flyout.Content`

- [#2915](https://github.com/Frontify/fondue/pull/2915) [`5c9ad21`](https://github.com/Frontify/fondue/commit/5c9ad2104dfb30cbac659e7fe72b57dd17a89771) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select): add onOpenChange prop to signal state change

- [#2860](https://github.com/Frontify/fondue/pull/2860) [`5a7b8cb`](https://github.com/Frontify/fondue/commit/5a7b8cbbce4a53eeb0a55f386dd55ce5ba802ef4) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): while the tree has no DOM focus, put the roving tab stop on the first visible selected row (in multi-select, the first checked row or fully checked folder). With no visible selection it stays on the row last clicked or arrowed to

- [#2857](https://github.com/Frontify/fondue/pull/2857) [`d55e0e0`](https://github.com/Frontify/fondue/commit/d55e0e0f297a416193f3142ec04f82cf6b00933c) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): when the focused row is removed, move the tab stop to its next visible row (else the previous); when a collapse hides it, move the tab stop to the collapsed folder. DOM focus follows when it was inside the tree, so the tree keeps one tabbable row

- Updated dependencies [[`381b6dd`](https://github.com/Frontify/fondue/commit/381b6dd482a79e3092e179f5fbae180eb903db73)]:
  - @frontify/fondue-icons@0.32.0
  - @frontify/fondue-tokens@5.2.0

## 35.0.0

### Minor Changes

- [#2910](https://github.com/Frontify/fondue/pull/2910) [`9945481`](https://github.com/Frontify/fondue/commit/9945481e717e55afb7bfb014c676ecc1fd5fce20) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat(Card): add `Card.BannerDescription` to fade the description in over the banner on hover

### Patch Changes

- [#2912](https://github.com/Frontify/fondue/pull/2912) [`696aae0`](https://github.com/Frontify/fondue/commit/696aae089d9734ee119febcc80eb5b21f1caeb62) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update happy-dom, zod and fast-uri to resolve dependabot vulnerabilities

- [#2911](https://github.com/Frontify/fondue/pull/2911) [`877bd76`](https://github.com/Frontify/fondue/commit/877bd763297a281f6df8b5c01b60b3318c69d8b0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update storybook and vitest to resolve dependabot vulnerabilities

- [#2905](https://github.com/Frontify/fondue/pull/2905) [`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update dependencies to resolve dependabot vulnerabilities

- [#2894](https://github.com/Frontify/fondue/pull/2894) [`4ebcdf2`](https://github.com/Frontify/fondue/commit/4ebcdf243182aa7af5a525632a7b72c68f3198a8) Thanks [@syeo66](https://github.com/syeo66)! - fix(TextInput): adjust 'read only' state

- [#2899](https://github.com/Frontify/fondue/pull/2899) [`a92f2c2`](https://github.com/Frontify/fondue/commit/a92f2c21c2507569fa7b3f0ef01fcfc430b3ddaf) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Table): don't touch DOM globals when the module loads, so it can be imported outside a browser

- [#2899](https://github.com/Frontify/fondue/pull/2899) [`a92f2c2`](https://github.com/Frontify/fondue/commit/a92f2c21c2507569fa7b3f0ef01fcfc430b3ddaf) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Table): don't read DOM globals at module load, so importing the package in Node/SSR no longer throws

- [#2908](https://github.com/Frontify/fondue/pull/2908) [`dc39f6e`](https://github.com/Frontify/fondue/commit/dc39f6e1f9435968afa41db4d3f1e70dd34e5fc5) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Tree): stop propagation in decorators

- [#2898](https://github.com/Frontify/fondue/pull/2898) [`24ca3f7`](https://github.com/Frontify/fondue/commit/24ca3f7c5c136ad843114031f41ee7ededc5b908) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Tree): in single-select mode, the first click on a folder selects it without toggling; clicking the selected folder or its chevron toggles it

- Updated dependencies [[`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e), [`f36fd76`](https://github.com/Frontify/fondue/commit/f36fd76971a3f8b1c4d787bb9f0147b2778a3c6c), [`3b8590b`](https://github.com/Frontify/fondue/commit/3b8590bc6767ba3aad5b3284fb0b811c797cd95a), [`1756b4f`](https://github.com/Frontify/fondue/commit/1756b4f053643139f6ab622a7df52c70ce7677c2), [`4a5ce84`](https://github.com/Frontify/fondue/commit/4a5ce8431289b1886757454db0e10ed9d9b4891e)]:
  - @frontify/fondue-icons@0.31.0
  - @frontify/fondue-tokens@5.2.0

## 34.0.0

### Minor Changes

- [#2881](https://github.com/Frontify/fondue/pull/2881) [`56f03e4`](https://github.com/Frontify/fondue/commit/56f03e4a733e88e21f0b5c9a367b1d7176148355) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat(Notice): add `role` prop to announce urgent notices as `alert` instead of the default `status`

### Patch Changes

- [#2880](https://github.com/Frontify/fondue/pull/2880) [`99d46d8`](https://github.com/Frontify/fondue/commit/99d46d8bb3a64d7989b4d2af8fe7343ee9fff89c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Dialog): header close button is a single tab stop instead of a button nested in a button

- [#2891](https://github.com/Frontify/fondue/pull/2891) [`e384f9b`](https://github.com/Frontify/fondue/commit/e384f9ba46ee3269e10757c5fb787535d9667a70) Thanks [@syeo66](https://github.com/syeo66)! - fix(SegmentedControl): keep bottom border visible on hover for icon-only items

- Updated dependencies [[`cd3ff93`](https://github.com/Frontify/fondue/commit/cd3ff9384b7160ec3ece9b4169026e9a7daf91e5)]:
  - @frontify/fondue-icons@0.30.0
  - @frontify/fondue-tokens@5.1.2

## 33.0.2

### Patch Changes

- [#2872](https://github.com/Frontify/fondue/pull/2872) [`1711a8a`](https://github.com/Frontify/fondue/commit/1711a8a40a51bc16962a8067df68bd73dc7f1703) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: improve the component manifest data. Canonical examples of `TextInput`, `Checkbox`, `Label`, `Switch`, `Dialog`, `ThemeProvider`, `Select`, `DatePicker`, `Flyout`, `RadioList`, `Textarea` and `Tooltip` are now copy-pasteable, `Text` lists its props, `Switch` and other labelled inputs list `aria-label`/`aria-labelledby`/`aria-describedby`, `Select` no longer lists internal props or a non-existent `Select.Multi`/`Select.Menu`, and the `Checkbox.onChange` and `Select.onSelect` docs explain how to read the checked state and the `null` value on clear

- [#2878](https://github.com/Frontify/fondue/pull/2878) [`557a49d`](https://github.com/Frontify/fondue/commit/557a49dc1226498e121660acc2869d47610eca48) Thanks [@syeo66](https://github.com/syeo66)! - fix(OrderableList): prevent stale a11y attributes after disabled state

- [#2879](https://github.com/Frontify/fondue/pull/2879) [`cff52fb`](https://github.com/Frontify/fondue/commit/cff52fbfb2349bffae3b498a72a01d959d98942f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Link): respect `target="_blank"` and modifier clicks instead of always navigating through the router

- [#2873](https://github.com/Frontify/fondue/pull/2873) [`9e83eee`](https://github.com/Frontify/fondue/commit/9e83eee7cf76830d5e6e1f28e5dd72fde8036393) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add entrypoint for ai agents

- [#2872](https://github.com/Frontify/fondue/pull/2872) [`1711a8a`](https://github.com/Frontify/fondue/commit/1711a8a40a51bc16962a8067df68bd73dc7f1703) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(ThemeProvider): remove `base` from the accepted `theme` values; it only holds the primitive palette and left components without their semantic colours

- [#2870](https://github.com/Frontify/fondue/pull/2870) [`07d0eb8`](https://github.com/Frontify/fondue/commit/07d0eb8b048b119cbc251bd77618b667563e1c3f) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): hide the drag handle until the pointer or keyboard focus is on the row

- [#2871](https://github.com/Frontify/fondue/pull/2871) [`5f55b89`](https://github.com/Frontify/fondue/commit/5f55b892dd6ce8fd9ba9c744c4e95df01cf0e816) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): round the ends of the drop line, and composite the dragged row so the preview keeps its rounded corners

- Updated dependencies [[`1711a8a`](https://github.com/Frontify/fondue/commit/1711a8a40a51bc16962a8067df68bd73dc7f1703)]:
  - @frontify/fondue-icons@0.29.1
  - @frontify/fondue-tokens@5.1.2

## 33.0.1

### Patch Changes

- [#2866](https://github.com/Frontify/fondue/pull/2866) [`f8a87bd`](https://github.com/Frontify/fondue/commit/f8a87bd1ab2ec860a02a8b67c06ef1e0fa9c7b8a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Select): filter `Select.Combobox` items inside `Select.Group` and hide groups without matches, so selecting a filtered grouped item works

- [#2867](https://github.com/Frontify/fondue/pull/2867) [`9e286b1`](https://github.com/Frontify/fondue/commit/9e286b180734d5aa53922fce34d2f6b063f607e6) Thanks [@syeo66](https://github.com/syeo66)! - feat(Dialog): enable container prop

- [#2869](https://github.com/Frontify/fondue/pull/2869) [`64345cf`](https://github.com/Frontify/fondue/commit/64345cfe58d90fdb636e3830974265d76d816acc) Thanks [@syeo66](https://github.com/syeo66)! - fix(TextInput): hide the visual placeholder from screen readers so the placeholder is not announced twice

- Updated dependencies []:
  - @frontify/fondue-tokens@5.1.2

## 33.0.0

### Minor Changes

- [#2853](https://github.com/Frontify/fondue/pull/2853) [`b3f18e2`](https://github.com/Frontify/fondue/commit/b3f18e25aed00ee5b27fc348ac8256abacc04a25) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Tree): export the Tree prop and callback types (`TreeDropCandidate`, `TreeMoveInfo`, `TreeRootProps` and the rest) from the package entry

### Patch Changes

- [#2863](https://github.com/Frontify/fondue/pull/2863) [`1ba4166`](https://github.com/Frontify/fondue/commit/1ba4166cafcf628a32b412be17c2d568cfa93570) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select.Multiple): respect disable state in badges

- [#2855](https://github.com/Frontify/fondue/pull/2855) [`4fda25c`](https://github.com/Frontify/fondue/commit/4fda25c441c8d123fff4022f8ecfc15cfef931e6) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(Tree): give the loading row the same transparent border as real rows and start the drop line under the target chevron, both were 2px off

- Updated dependencies [[`0b47424`](https://github.com/Frontify/fondue/commit/0b47424d1102807a48f22333e37b5cb6449de87d)]:
  - @frontify/fondue-icons@0.29.0
  - @frontify/fondue-tokens@5.1.2

## 32.1.0

### Minor Changes

- [#2847](https://github.com/Frontify/fondue/pull/2847) [`bab07c2`](https://github.com/Frontify/fondue/commit/bab07c2f5b12c0f39e82107f0cf52a05e2d9a0f2) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Select): add indeterminate values to the multi-select variants

  `Select.Multi` and `Select.Combobox.Multiple` accept `indeterminateValues` for values that apply to
  only some of the records being edited. Those options render a dash instead of a checkmark and the
  field gains a "2 mixed" badge next to the selection badges.

  The prop is purely visual and never reported by `onSelect`. Once the user selects such a value,
  remove it from `indeterminateValues`; otherwise the dash returns as soon as it is deselected again.

  In a narrow field the selection badges collapse into a "3 selected" badge instead of a lone clipped
  badge, and into a single "Mixed" badge when not even the counts fit next to each other.

### Patch Changes

- [#2842](https://github.com/Frontify/fondue/pull/2842) [`2a8b2c8`](https://github.com/Frontify/fondue/commit/2a8b2c8339e83f80d034c9781e39b8c209c066b0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: missing title attribute on table header

- [#2848](https://github.com/Frontify/fondue/pull/2848) [`394d462`](https://github.com/Frontify/fondue/commit/394d462a0ff9d178607fbd32d7cf7d86beb60d48) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust tree styling

- [#2841](https://github.com/Frontify/fondue/pull/2841) [`b5b8684`](https://github.com/Frontify/fondue/commit/b5b8684aebbe36535bc8aec99ec5505bf88f2604) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add patch for radix scrollarea to avoid bug during minification

- Updated dependencies []:
  - @frontify/fondue-tokens@5.1.2

## 32.0.3

### Patch Changes

- [#2839](https://github.com/Frontify/fondue/pull/2839) [`3033a66`](https://github.com/Frontify/fondue/commit/3033a66836b8bd8f01c971f26e7d6c553e306240) Thanks [@syeo66](https://github.com/syeo66)! - fix(SegmentedControl): prevent Firefox from collapsing icon only widths

- Updated dependencies [[`65b05b3`](https://github.com/Frontify/fondue/commit/65b05b323bcd2d6ae6b087eba513e170010a0fdd)]:
  - @frontify/fondue-icons@0.28.2
  - @frontify/fondue-tokens@5.1.2

## 32.0.2

### Patch Changes

- [#2831](https://github.com/Frontify/fondue/pull/2831) [`9fd6a43`](https://github.com/Frontify/fondue/commit/9fd6a436b253530d1b7782a358ccccfaad1ecc05) Thanks [@noahwaldner](https://github.com/noahwaldner)! - pathc: update vite version to 6.x to patch cve

- Updated dependencies [[`507b2ca`](https://github.com/Frontify/fondue/commit/507b2ca71658aa4b03d7f8fb8e74e8c71c554772), [`c75ce34`](https://github.com/Frontify/fondue/commit/c75ce342ae4bbdb3ba6f390c1f7bb09ac99809de), [`9fd6a43`](https://github.com/Frontify/fondue/commit/9fd6a436b253530d1b7782a358ccccfaad1ecc05)]:
  - @frontify/fondue-tokens@5.1.2
  - @frontify/fondue-icons@0.28.1

## 32.0.1

### Patch Changes

- [#2829](https://github.com/Frontify/fondue/pull/2829) [`611afc2`](https://github.com/Frontify/fondue/commit/611afc25cd5ed6051e61ce6965b054cbd211b659) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: minor style adjustments in card component

- [#2828](https://github.com/Frontify/fondue/pull/2828) [`e151937`](https://github.com/Frontify/fondue/commit/e15193701148d060c9ba307fdc2b2d123a7051c1) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust styling to have background when sticky and pill are combined

- Updated dependencies []:
  - @frontify/fondue-tokens@5.1.1

## 32.0.0

### Patch Changes

- [#2827](https://github.com/Frontify/fondue/pull/2827) [`39ea4e6`](https://github.com/Frontify/fondue/commit/39ea4e61b222c1522571724ab5c555b87fffa202) Thanks [@syeo66](https://github.com/syeo66)! - feat(SegmentedControl & RadioList): add aria props for improved a11y handling

- [#2821](https://github.com/Frontify/fondue/pull/2821) [`d558c6b`](https://github.com/Frontify/fondue/commit/d558c6bb8df7aa81212be84cf0ad063baa4c2dce) Thanks [@syeo66](https://github.com/syeo66)! - chore(Select): improve error a11y

- Updated dependencies [[`4c5229a`](https://github.com/Frontify/fondue/commit/4c5229aeb9eb0b101ad2cdac2d9fcefdeaeda706), [`113d84b`](https://github.com/Frontify/fondue/commit/113d84b4f9fc160faebe0f0f488e11cf6712665a)]:
  - @frontify/fondue-icons@0.28.0
  - @frontify/fondue-tokens@5.1.1

## 31.2.0

### Minor Changes

- [#2818](https://github.com/Frontify/fondue/pull/2818) [`72028b1`](https://github.com/Frontify/fondue/commit/72028b1545b9f9810f48b025033152ceaca55fac) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tabs): allow Tabs to be disabled after init

### Patch Changes

- [#2819](https://github.com/Frontify/fondue/pull/2819) [`cacf33d`](https://github.com/Frontify/fondue/commit/cacf33d1a1f12b735f055377175adae2b74cb813) Thanks [@syeo66](https://github.com/syeo66)! - feat(lang): expose lang prop in appropriate components

- [#2816](https://github.com/Frontify/fondue/pull/2816) [`e0d89ff`](https://github.com/Frontify/fondue/commit/e0d89ff68f4f7cf88ab54904e23c207cd83a6de1) Thanks [@syeo66](https://github.com/syeo66)! - fix(Button): icon hover state colors

- [#2814](https://github.com/Frontify/fondue/pull/2814) [`82e01df`](https://github.com/Frontify/fondue/commit/82e01df7936e9b12e52f52e9b5304f17b252e3c0) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - Fix `Textarea` with `autosize` overflowing its container horizontally when the value contains a long word with no spaces.

- [#2817](https://github.com/Frontify/fondue/pull/2817) [`e762315`](https://github.com/Frontify/fondue/commit/e76231585ea57f564cccc3f1c8cc31974c11a7fd) Thanks [@jcosta33](https://github.com/jcosta33)! - Update runtime dependencies to their latest patch and minor versions. Radix primitives pick up fixes for broken Dialog ARIA references when no title or description is rendered, Tooltip children mounting twice, `Slider.onValueCommit` not firing when thumbs cross, and value updates on form reset for RadioGroup, Slider, Select and Switch. `@react-aria/*` and `@react-stately/*` move to their latest patches, `downshift` gains a React Compiler compatibility fix, and `react-day-picker`, `react-colorful`, `@headless-tree/*` and `motion` move to their latest minors.

- [#2810](https://github.com/Frontify/fondue/pull/2810) [`84272da`](https://github.com/Frontify/fondue/commit/84272dab09bc8d13941c81d073145b81dcb871ea) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: prepare for react 19 compatibility

- Updated dependencies [[`84272da`](https://github.com/Frontify/fondue/commit/84272dab09bc8d13941c81d073145b81dcb871ea)]:
  - @frontify/fondue-tokens@5.1.1
  - @frontify/fondue-icons@0.27.1

## 31.1.0

### Minor Changes

- [#2803](https://github.com/Frontify/fondue/pull/2803) [`1617bbc`](https://github.com/Frontify/fondue/commit/1617bbcfa0727d5a4c33109408fe5b902946c6ec) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: adjust dialog component styling

- [#2808](https://github.com/Frontify/fondue/pull/2808) [`2dbaebf`](https://github.com/Frontify/fondue/commit/2dbaebfb9c66fd1cb629c1116abe64def2a42e15) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress minor styling issues

### Patch Changes

- [#2807](https://github.com/Frontify/fondue/pull/2807) [`b889bc1`](https://github.com/Frontify/fondue/commit/b889bc1377f530571b27a56e0ea676db5996c5fb) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat(Card): allow for `target` and `rel`

- Updated dependencies []:
  - @frontify/fondue-tokens@5.1.0

## 31.0.1

### Patch Changes

- [#2797](https://github.com/Frontify/fondue/pull/2797) [`19809e5`](https://github.com/Frontify/fondue/commit/19809e5b23969b72dffa637e946bb5cce30f748e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - Pin the `Badge` text to the regular font weight so it no longer inherits a bold weight from an ancestor with `font-weight: bold`.

- [#2801](https://github.com/Frontify/fondue/pull/2801) [`a086574`](https://github.com/Frontify/fondue/commit/a086574a656be667b17f780fca44abf769ad6e37) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Harden the Fondue SDK contract ahead of the 1.0 release (still prerelease, 0.x):
  - **Component `status` is now always set.** The manifest parser understands `const meta = { … } satisfies Meta<…>` story files, the six components whose stories weren't wired up (`LoadingBar`, `LoadingCircle`, `RouterProvider`, `Section`, `Text`, `ThemeProvider`) now expose their Storybook status, and icons are bundled as `'released'`.
  - **Data-derived literal unions.** `status`, `category`, and token `category` are typed as `ComponentStatus`, `ComponentCategory`, and `TokenCategory` (exported), so a typo in a filter fails at compile time instead of silently matching nothing.
  - **New `components.statuses()` / `components.status(name)` facet accessors**, mirroring categories and tags.
  - **Uniform identity.** Every entity now carries a canonical `id`; for components it equals `name`. The redundant `ComponentDetails.subComponentNames` was dropped (use `subComponents[].name`).
  - **`null` for not-applicable fields.** `ComponentNode.instructions` and `ComponentProp.deprecationMessage` are `string | null` instead of sometimes-empty strings; `Token.cssVariable` is `string | null` for inlined-literal tokens.
  - **Segment-aware `keyPathStartsWith`.** The prefix `'colors.chart'` no longer matches `colors.charts.*`; filter edge cases (empty-array clauses, empty `text`) are now documented behavior.
  - **Deep-frozen data.** Nodes, `toJSON()` payloads, and the arrays returned by `list()` are frozen — mutating shared SDK state now throws instead of silently corrupting other consumers.
  - **Build-time data validation.** The SDK build fails on missing statuses/categories, dangling `relatedComponents` references, duplicate ids, and token/cssVariable inconsistencies.
  - **Packaging:** `sideEffects: false`, engines bumped to Node 20+, and the `*`-prefix `tailwindClass` placeholder convention is documented.

- [#2800](https://github.com/Frontify/fondue/pull/2800) [`a5ceef1`](https://github.com/Frontify/fondue/commit/a5ceef1fa4e8aca69650f88b9a8720d9a583ffeb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add deprecation notices to legacy components

- Updated dependencies []:
  - @frontify/fondue-tokens@5.1.0

## 31.0.0

### Minor Changes

- [#2796](https://github.com/Frontify/fondue/pull/2796) [`08f8b59`](https://github.com/Frontify/fondue/commit/08f8b593c631d6ea851269fc91665b327bbaa2ee) Thanks [@syeo66](https://github.com/syeo66)! - feat(DatePicker): allow setting min and max month

### Patch Changes

- Updated dependencies [[`a9efb33`](https://github.com/Frontify/fondue/commit/a9efb338b6c90e45bd091833e8c018c80fcf9f23), [`f11475e`](https://github.com/Frontify/fondue/commit/f11475ede100f764b527cca4db9ea3b65f6fd100), [`4532ec4`](https://github.com/Frontify/fondue/commit/4532ec49cbf613d63a3313a1e82031ab782900e2)]:
  - @frontify/fondue-tokens@5.1.0
  - @frontify/fondue-icons@0.27.0

## 30.9.1

### Patch Changes

- [#2780](https://github.com/Frontify/fondue/pull/2780) [`6a49b0b`](https://github.com/Frontify/fondue/commit/6a49b0bfe42b0af7b0a53e11c28d196dcd37eaa2) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tree): allow an indeterminate checkbox on a collapsed, not-yet-loaded folder

- [#2779](https://github.com/Frontify/fondue/pull/2779) [`6b2b0f6`](https://github.com/Frontify/fondue/commit/6b2b0f6243accd8059d54c9c78c734183ce2ab2e) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tree): change the default behavior of folder selection with disabled items

- [#2785](https://github.com/Frontify/fondue/pull/2785) [`ee0a8f2`](https://github.com/Frontify/fondue/commit/ee0a8f240ed9ce0c48f9f2e79418c3c1155d453f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add breakpoints as tokens

- [#2784](https://github.com/Frontify/fondue/pull/2784) [`dda0b97`](https://github.com/Frontify/fondue/commit/dda0b97f639d8dd1876c24fd58fa1e80a4c71cf6) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: properly resolve type defintions in manifest files

- Updated dependencies [[`6631e8a`](https://github.com/Frontify/fondue/commit/6631e8ab1b639fcd60de23760a6437c1086baa2c), [`ee0a8f2`](https://github.com/Frontify/fondue/commit/ee0a8f240ed9ce0c48f9f2e79418c3c1155d453f), [`1bd2892`](https://github.com/Frontify/fondue/commit/1bd28924f96325435924dd461057bbf5c6caa8f7)]:
  - @frontify/fondue-tokens@5.0.5

## 30.9.0

### Minor Changes

- [#2775](https://github.com/Frontify/fondue/pull/2775) [`cd2aaab`](https://github.com/Frontify/fondue/commit/cd2aaab95bad74dae36fddccbd5012ab1fe4c5b7) Thanks [@syeo66](https://github.com/syeo66)! - feat(Accordion): add pill variant

### Patch Changes

- [#2773](https://github.com/Frontify/fondue/pull/2773) [`97fd796`](https://github.com/Frontify/fondue/commit/97fd796443b8b91d5579c4c4e8081273b1d05b82) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): add 'hidden' prop to table header

- [#2777](https://github.com/Frontify/fondue/pull/2777) [`1a5388e`](https://github.com/Frontify/fondue/commit/1a5388ec424cd7b6e647979de11cd01cdceaa67f) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Textarea): replace resize handle with a custom element and adjust clearble icon position

- [#2772](https://github.com/Frontify/fondue/pull/2772) [`7588386`](https://github.com/Frontify/fondue/commit/7588386aa01bc5cb81e57c162dca22c85601f9b2) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tooltip): close when the pointer enters an iframe

  The tooltip could get stuck open when moving the pointer from the trigger or
  its content into an iframe (e.g. a platform app), because the parent document
  stops receiving pointer events and Radix never fires the close. The tooltip now
  closes when the pointer enters an iframe or when an iframe gains focus, working
  around [radix-ui/primitives#3394](https://github.com/radix-ui/primitives/issues/3394).

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.4

## 30.8.0

### Minor Changes

- [#2769](https://github.com/Frontify/fondue/pull/2769) [`a75f700`](https://github.com/Frontify/fondue/commit/a75f70073774d8814c31423cf7c83356959e7159) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card.Action): forward arbitrary `data-*` attributes

  `Card.Action` now spreads unknown props (notably `data-*` attributes, e.g. an
  analytics or onboarding-tour selector) onto the rendered element, so consumers
  no longer need an extra wrapper to carry them.

- [#2769](https://github.com/Frontify/fondue/pull/2769) [`a75f700`](https://github.com/Frontify/fondue/commit/a75f70073774d8814c31423cf7c83356959e7159) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card.BannerImage): add a `padding` prop

  `Card.BannerImage` now accepts `padding="none" | "small" | "medium" | "large"`
  (none by default; small 12px, medium 24px, large 32px). Padding is applied
  inside the banner and pairs best with `fit="contain"`, giving previews such as
  logos or icons breathing room without dropping out of the component. Backward
  compatible — existing images default to `none`.

- [#2769](https://github.com/Frontify/fondue/pull/2769) [`a75f700`](https://github.com/Frontify/fondue/commit/a75f70073774d8814c31423cf7c83356959e7159) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card.Banner): add a `tone` prop

  `Card.Banner` now accepts `tone="dim" | "inverted"`. `inverted` renders the dark
  drop-target state (near-black background, white icon), while `dim` pins the
  background and opts out of the implicit hover/active background shift that
  otherwise applies when a `Card.BannerIcon` is nested. Leaving `tone` unset
  preserves the previous behavior, so existing consumers are unaffected.

- [#2769](https://github.com/Frontify/fondue/pull/2769) [`a75f700`](https://github.com/Frontify/fondue/commit/a75f70073774d8814c31423cf7c83356959e7159) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card.Root): forward `className`

  `Card.Root` now forwards a `className` onto its root element, merged after the
  internal styles. This enables layout hooks such as Tailwind's `group` (e.g. to
  drive `group-hover:` styles on descendants) without an extra wrapper element.

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.4

## 30.7.1

### Patch Changes

- [#2765](https://github.com/Frontify/fondue/pull/2765) [`4a95e4a`](https://github.com/Frontify/fondue/commit/4a95e4a814533ad5f823a88a4a9308d7766992c1) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): restore the border on the selected state

  A selected card (and a selected card on hover) lost its border. The selected border now shows again, using the `color-line-strong` value from the design.

- Updated dependencies [[`cf5c6df`](https://github.com/Frontify/fondue/commit/cf5c6df9b95a4b106c91b2259ac205c996a1314c)]:
  - @frontify/fondue-tokens@5.0.4

## 30.7.0

### Minor Changes

- [#2758](https://github.com/Frontify/fondue/pull/2758) [`46b8a6f`](https://github.com/Frontify/fondue/commit/46b8a6fdd3fac00a468ed55dc7e92667bb308bb9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add beta version of the new tree component

### Patch Changes

- [#2755](https://github.com/Frontify/fondue/pull/2755) [`c4c3b2a`](https://github.com/Frontify/fondue/commit/c4c3b2a96af2c7f83a26464ebd2627d1439e0ab6) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: adjust tight spacing on orderable list

- [#2762](https://github.com/Frontify/fondue/pull/2762) [`a63a9b4`](https://github.com/Frontify/fondue/commit/a63a9b47df35f38055f126b3d580bbdc35bf81a8) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): keep the border in place on hover, show the banner border over images, and make the small banner square its images

  Hovering a card no longer shifts the border outward by a pixel — it stays in the banner's position and simply extends down around the rest of the card. The banner border is now visible whether or not the banner has an image. The small banner uses a 3:1 aspect ratio so that a banner split into three images shows each one as a square.

- [#2739](https://github.com/Frontify/fondue/pull/2739) [`3637ecf`](https://github.com/Frontify/fondue/commit/3637ecf2b9d43f3b2d3785ff3c111c8128c181d7) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: refactor layout component styles to utilize @property, which leads to less generated styles

- [#2750](https://github.com/Frontify/fondue/pull/2750) [`a6c5285`](https://github.com/Frontify/fondue/commit/a6c528586441ef0b2b81e283d843665853d02276) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: align tab trigger with content

- [#2757](https://github.com/Frontify/fondue/pull/2757) [`bdac90c`](https://github.com/Frontify/fondue/commit/bdac90c87cd57e62820a3f993a1441549382f10d) Thanks [@syeo66](https://github.com/syeo66)! - fix(Accordion): fix stuck sticky styles

- [#2759](https://github.com/Frontify/fondue/pull/2759) [`89f1e9d`](https://github.com/Frontify/fondue/commit/89f1e9d34a902db7a4fe437c3513f514bca7f022) Thanks [@syeo66](https://github.com/syeo66)! - chore: update radix

- [#2761](https://github.com/Frontify/fondue/pull/2761) [`ca073ca`](https://github.com/Frontify/fondue/commit/ca073cac14dd0e9e3d32ea29fa43f39f451b1036) Thanks [@jamescazzetta](https://github.com/jamescazzetta)! - fix(DatePicker): report single-click edits to an existing `DatePicker.Range`

  When a range is already selected, adjusting it with a single click — for example clicking a day before the current start to move it — is now reported through `onChange` immediately, instead of only after a full two-click selection. Selecting a brand-new range is unchanged (still start, then end).

- [#2754](https://github.com/Frontify/fondue/pull/2754) [`af9549b`](https://github.com/Frontify/fondue/commit/af9549b4ef93a7b50292c57832a242468608bc4e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add alignContent Variant to the Notice component

- [#2756](https://github.com/Frontify/fondue/pull/2756) [`88d9459`](https://github.com/Frontify/fondue/commit/88d9459ebc31404ab07c798c55640b00130dba27) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: set fixed size for datepicker and align month caption style

- [#2763](https://github.com/Frontify/fondue/pull/2763) [`94f889a`](https://github.com/Frontify/fondue/commit/94f889aee29c21b86cb9b9fb419bed8ba51696ff) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Tree): anatomy-part composition, custom icons, and inline renaming

  Changes to the unbreleased Tree component:
  - The `label` prop on `Tree.Item` / `Tree.Folder` is removed. Row content is now declared with anatomy parts: `<Tree.Label>` (plain text, required), an optional `<Tree.Icon>`, and an optional `<Tree.Action>`. For items the parts are direct children; for folders they live inside the new `<Tree.FolderHeader>`, and every other folder child is a nested row.
  - `Tree.ItemAction` is renamed to `Tree.Action` (`TreeItemActionProps` → `TreeActionProps`).
  - Rows no longer render default document/folder icons — icons are opt-in via `<Tree.Icon>`.

  New features:
  - Custom per-row icons via `<Tree.Icon>`.
  - Inline renaming: provide `onRename` and control the new `isRenaming` prop (e.g. from a `Tree.Action` overflow menu) to swap the row label for a text input. Enter or blur commits — firing the item's `onRename(newName)` and the root `onChange` with the updated `name` — Escape cancels, and `onRenamingChange(false)` signals the end of the rename session either way. Unchanged or empty names are no-ops. Dragging is suspended while renaming.

- [#2758](https://github.com/Frontify/fondue/pull/2758) [`46b8a6f`](https://github.com/Frontify/fondue/commit/46b8a6fdd3fac00a468ed55dc7e92667bb308bb9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Tree): unify `isSelected` to drive both checkbox (multiSelect) and row highlight (single-select); remove `isActive`. Single-select state is now tracked internally — clicking a row selects it, the highlight follows, and `isSelected` is emitted via `onChange` without a parallel `selectedId`.

- [#2751](https://github.com/Frontify/fondue/pull/2751) [`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: swicth to oxc and tsgo

- Updated dependencies [[`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b)]:
  - @frontify/fondue-tokens@5.0.3
  - @frontify/fondue-icons@0.26.3

## 30.6.1

### Patch Changes

- [#2740](https://github.com/Frontify/fondue/pull/2740) [`fb4968f`](https://github.com/Frontify/fondue/commit/fb4968fbaabcd57eb715bdea235db9c5d9e5c0d1) Thanks [@syeo66](https://github.com/syeo66)! - chore(OrderableList): adjust gap between icon and handle; no opacity on disabled border

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.2

## 30.6.0

### Minor Changes

- [#2733](https://github.com/Frontify/fondue/pull/2733) [`4c2894f`](https://github.com/Frontify/fondue/commit/4c2894f2bfdf147e0a32b7bd084607e0f5bc27e9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove unused tailwind styles from bundle

### Patch Changes

- [#2735](https://github.com/Frontify/fondue/pull/2735) [`ec9720e`](https://github.com/Frontify/fondue/commit/ec9720e81bf8dcbae59b98a02e5eb463936e2923) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add fondue sdk package

- Updated dependencies [[`ec9720e`](https://github.com/Frontify/fondue/commit/ec9720e81bf8dcbae59b98a02e5eb463936e2923)]:
  - @frontify/fondue-tokens@5.0.2
  - @frontify/fondue-icons@0.26.2

## 30.5.0

### Minor Changes

- [#2722](https://github.com/Frontify/fondue/pull/2722) [`70612d4`](https://github.com/Frontify/fondue/commit/70612d4b59b7bf1a684b941a9e9477cb77247bc4) Thanks [@syeo66](https://github.com/syeo66)! - feat(SegmentedControl): allow square display for icon items

### Patch Changes

- [#2726](https://github.com/Frontify/fondue/pull/2726) [`7d61c92`](https://github.com/Frontify/fondue/commit/7d61c92f53d159cd91eb7e785d81f9712928ba6b) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - feat(AssetInput): add AssetInput component

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.1

## 30.4.0

### Minor Changes

- [#2728](https://github.com/Frontify/fondue/pull/2728) [`7f34ed7`](https://github.com/Frontify/fondue/commit/7f34ed7e227edc01056acaaf548c47a39898d5ca) Thanks [@syeo66](https://github.com/syeo66)! - fix(TextInput): prevent input from growing past the border

- [#2720](https://github.com/Frontify/fondue/pull/2720) [`976e5c8`](https://github.com/Frontify/fondue/commit/976e5c845b955324ec41ace74a2cd52e22678c91) Thanks [@syeo66](https://github.com/syeo66)! - feat(Accordion): add sticky flag to make headers sticky in ScrollArea

### Patch Changes

- [#2725](https://github.com/Frontify/fondue/pull/2725) [`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [#2723](https://github.com/Frontify/fondue/pull/2723) [`aee34c3`](https://github.com/Frontify/fondue/commit/aee34c36cea553f8220810c584d4c1c948525b3f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add inheritance to theme provider

- [#2729](https://github.com/Frontify/fondue/pull/2729) [`c9534a1`](https://github.com/Frontify/fondue/commit/c9534a11a5e42aab2fb4efae1b8d9bced1bd6a90) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - feat(Table): add stickyBackgroundColor prop

- Updated dependencies [[`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f)]:
  - @frontify/fondue-tokens@5.0.1
  - @frontify/fondue-icons@0.26.1

## 30.3.0

### Minor Changes

- [#2705](https://github.com/Frontify/fondue/pull/2705) [`aa34763`](https://github.com/Frontify/fondue/commit/aa347635032749139726ba1ffd242fa0a3b2ed7a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow locale configuration in ThemeProvider component

- [#2710](https://github.com/Frontify/fondue/pull/2710) [`7be99ca`](https://github.com/Frontify/fondue/commit/7be99cac8dff538d7c7ff75008fc4e3568c69e58) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(`Dropdown`): add `Dropdown.Shortcut` & improve a11y

### Patch Changes

- [#2712](https://github.com/Frontify/fondue/pull/2712) [`6c6f7b3`](https://github.com/Frontify/fondue/commit/6c6f7b3143f7ee7323eadd0ddabef1c806dfa528) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - fix(Table): sticky column border color should be the same as the other borders

- [#2711](https://github.com/Frontify/fondue/pull/2711) [`620ecf3`](https://github.com/Frontify/fondue/commit/620ecf332801fbbb3c29c3a6ad86fee7d3ec98b7) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: use padding-inline instead of text-indent, as it causes a bug in firefox 151

- [#2707](https://github.com/Frontify/fondue/pull/2707) [`992bbae`](https://github.com/Frontify/fondue/commit/992bbae0b71da4b073a6918253b044a44efe9d29) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - refactor: remove unused `forwardRef` from `Tabs.Tab` and add `forwardRef` in `Accordion`

- [#2706](https://github.com/Frontify/fondue/pull/2706) [`b04aff2`](https://github.com/Frontify/fondue/commit/b04aff28f1a7482438326839d35810759543589f) Thanks [@LeoBakerHytch](https://github.com/LeoBakerHytch)! - Expose onCloseAutoFocus on Dropdown.Content

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 30.2.1

### Patch Changes

- [#2702](https://github.com/Frontify/fondue/pull/2702) [`a4edda1`](https://github.com/Frontify/fondue/commit/a4edda143cf458ca55b687a381f8ecf4b0e36d3e) Thanks [@mbgspcii](https://github.com/mbgspcii)! - fix: prevent input clicks and keydown events inside <Table.Row> from triggering row click

- [#2698](https://github.com/Frontify/fondue/pull/2698) [`8fd789c`](https://github.com/Frontify/fondue/commit/8fd789c934f11973248b616e5f9f3ccb41105636) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: minor component adjustments

- [#2703](https://github.com/Frontify/fondue/pull/2703) [`60c0a8f`](https://github.com/Frontify/fondue/commit/60c0a8f8586050bf027e921d881af4baed2aa33a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add forwardRef to `ThemeProvider` to avoid an error to be thrown in Radix UIs `Presence` component

- [#2701](https://github.com/Frontify/fondue/pull/2701) [`0a90eb3`](https://github.com/Frontify/fondue/commit/0a90eb3cd8c904454b3cebcd47cb9dff3a661f35) Thanks [@jcosta33](https://github.com/jcosta33)! - fix: externalize JS subpaths and inline stylesheet subpaths in the library build so `OrderableList` drag choreography works in published consumers

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 30.2.0

### Minor Changes

- [#2696](https://github.com/Frontify/fondue/pull/2696) [`b12a56f`](https://github.com/Frontify/fondue/commit/b12a56f7c69ca54bf4ae6684d28fee20d9601f6f) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): add pressed state that shifts the card and banner background to `surface-active` while the card is actively clicked

### Patch Changes

- [#2694](https://github.com/Frontify/fondue/pull/2694) [`5e09e6c`](https://github.com/Frontify/fondue/commit/5e09e6ce620c24027a273a6e92a93b88ef5bbee5) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress issues in date picker implementation

- [#2691](https://github.com/Frontify/fondue/pull/2691) [`5612597`](https://github.com/Frontify/fondue/commit/56125971edc9114ead73d58e070e83d26af50a04) Thanks [@syeo66](https://github.com/syeo66)! - chore(Select): smaller distances between icons

- [#2693](https://github.com/Frontify/fondue/pull/2693) [`37c5e3d`](https://github.com/Frontify/fondue/commit/37c5e3d4b949311ea182d340098683576e81ed0e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust icon color in date input & color input

- [#2695](https://github.com/Frontify/fondue/pull/2695) [`a2f79ae`](https://github.com/Frontify/fondue/commit/a2f79ae5b8a6e5f20586cc93f3280285a3c597fe) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(`OrderableList`): not ordering when dragging and dropping

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 30.1.0

### Minor Changes

- [#2688](https://github.com/Frontify/fondue/pull/2688) [`371c67a`](https://github.com/Frontify/fondue/commit/371c67a2bbf370ffb6cf821874cb40e062f42687) Thanks [@mnoleto](https://github.com/mnoleto)! - feat(Card): add `onNavigate` prop to track link overlay activation for analytics

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 30.0.0

### Minor Changes

- [#2685](https://github.com/Frontify/fondue/pull/2685) [`653ee58`](https://github.com/Frontify/fondue/commit/653ee58dcb5d29f256c893b75fedc2b9cc432aec) Thanks [@LeoBakerHytch](https://github.com/LeoBakerHytch)! - feat(Dialog): add dismissable prop to control escape and underlay-click close behavior

### Patch Changes

- [#2686](https://github.com/Frontify/fondue/pull/2686) [`3f56c07`](https://github.com/Frontify/fondue/commit/3f56c07edf7576961b8003ee1abf72ec16e6e2a9) Thanks [@mnoleto](https://github.com/mnoleto)! - fix(Card): prevent card from growing on hover/selection by setting box-sizing to border-box

- [#2682](https://github.com/Frontify/fondue/pull/2682) [`93f063d`](https://github.com/Frontify/fondue/commit/93f063ddc6aa7558424d846cbd18a0312dac7ae9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove background for disabled button with weak emphasis

- [#2684](https://github.com/Frontify/fondue/pull/2684) [`2c85a6a`](https://github.com/Frontify/fondue/commit/2c85a6a3a1ec36336bfe3e91c10b9ef49ea5da36) Thanks [@syeo66](https://github.com/syeo66)! - fix(Select): Focus ring in firefox

- [#2683](https://github.com/Frontify/fondue/pull/2683) [`c867d36`](https://github.com/Frontify/fondue/commit/c867d360aa1056a9fc30b9ffeb3553fa535b5875) Thanks [@syeo66](https://github.com/syeo66)! - fix(Textarea): (re-)enable focus ring in Textarea

- Updated dependencies [[`bd66533`](https://github.com/Frontify/fondue/commit/bd665332fbae1bcd77aad9d885525dea3b3d75ee)]:
  - @frontify/fondue-icons@0.26.0
  - @frontify/fondue-tokens@5.0.0

## 29.2.0

### Minor Changes

- [#2647](https://github.com/Frontify/fondue/pull/2647) [`2ec59ab`](https://github.com/Frontify/fondue/commit/2ec59ab55830e3a8126a14de1e9acf3f49a4a408) Thanks [@mnoleto](https://github.com/mnoleto)! - feat: add `Card` component

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 29.1.0

### Minor Changes

- [#2672](https://github.com/Frontify/fondue/pull/2672) [`b8744a7`](https://github.com/Frontify/fondue/commit/b8744a79da349bf9c34f25f826546bddc7678207) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: align prop types in DatePicker

- [#2670](https://github.com/Frontify/fondue/pull/2670) [`d9c4843`](https://github.com/Frontify/fondue/commit/d9c4843c9eae13e54a78654c8ce714f8d030c52d) Thanks [@joelharkes](https://github.com/joelharkes)! - fixes date picker time zone issues

### Patch Changes

- [#2668](https://github.com/Frontify/fondue/pull/2668) [`253d60e`](https://github.com/Frontify/fondue/commit/253d60e13fc9f34d089b199ceeb06dea42e47453) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix text wrapping issue in datepicker input

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 29.0.1

### Patch Changes

- [#2664](https://github.com/Frontify/fondue/pull/2664) [`d70403d`](https://github.com/Frontify/fondue/commit/d70403d07d7e4890666c4950c5f272b02c36953c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust datepicker box sizing and add missing exports

- [#2667](https://github.com/Frontify/fondue/pull/2667) [`164a1fb`](https://github.com/Frontify/fondue/commit/164a1fb455d3d796fded75508fbd2eb203934dd1) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Badge): missing `-` in variable

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 29.0.0

### Minor Changes

- [#2658](https://github.com/Frontify/fondue/pull/2658) [`2e5534d`](https://github.com/Frontify/fondue/commit/2e5534d53a8587786311f011b32f1bf9c4e55454) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: refactor EditableText component

- [#2655](https://github.com/Frontify/fondue/pull/2655) [`16899f6`](https://github.com/Frontify/fondue/commit/16899f6005f9ec2bf63f6ebe5ed7467b53c27a98) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: refactor OrderableList component

### Patch Changes

- [#2659](https://github.com/Frontify/fondue/pull/2659) [`3ed56a6`](https://github.com/Frontify/fondue/commit/3ed56a6185d9f96959d8e38d34b34bbb6d526fde) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress minor prop incinsistencies

- [#2657](https://github.com/Frontify/fondue/pull/2657) [`500b8de`](https://github.com/Frontify/fondue/commit/500b8de27ce5d50e8b37929e32dd61cfd348ce6b) Thanks [@syeo66](https://github.com/syeo66)! - fix(Label): it should not react on disabled nested elements

- Updated dependencies [[`4794c76`](https://github.com/Frontify/fondue/commit/4794c762088e99a3a8da5160c4a9cb21e32019f4), [`dab4cef`](https://github.com/Frontify/fondue/commit/dab4cef3c76d71b115142fc465b3259ce5e3e97b)]:
  - @frontify/fondue-icons@0.25.0
  - @frontify/fondue-tokens@5.0.0

## 28.0.0

### Major Changes

- [#2642](https://github.com/Frontify/fondue/pull/2642) [`f9216f3`](https://github.com/Frontify/fondue/commit/f9216f33c2f37dc65531717f0aefe1ac8654cdfe) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: Add refactored `DatePicker` component

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 27.0.1

### Patch Changes

- [#2643](https://github.com/Frontify/fondue/pull/2643) [`42aabbe`](https://github.com/Frontify/fondue/commit/42aabbe4c8d7e19575f591a8c6d957e9485ce347) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tabs): Tabs should only use flex layout with ScrollArea

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 27.0.0

### Major Changes

- [#2639](https://github.com/Frontify/fondue/pull/2639) [`39a18ec`](https://github.com/Frontify/fondue/commit/39a18ec58cb6d3b4bfffd3cc48b311b59e91bda2) Thanks [@joelharkes](https://github.com/joelharkes)! - Fix badge button in button a11y issue when onclick and dimiss are both set.

### Minor Changes

- [#2629](https://github.com/Frontify/fondue/pull/2629) [`e8cf780`](https://github.com/Frontify/fondue/commit/e8cf7807a7856c8535b40e75682054eb2749ccb8) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tabs): add pill tabs with divider line

### Patch Changes

- [#2630](https://github.com/Frontify/fondue/pull/2630) [`49665d9`](https://github.com/Frontify/fondue/commit/49665d9d3e14c956e0da9089b12af01a5dce7ecc) Thanks [@syeo66](https://github.com/syeo66)! - feat(Dialog): improve composability with Tabs and ScrollArea

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 26.0.3

### Patch Changes

- [`70062c5`](https://github.com/Frontify/fondue/commit/70062c5ccd1adf6c2748494226d3b7fc07f0f0b4) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: selecting the same item shouldn't fire `null` in the `onSelect`

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 26.0.2

### Patch Changes

- [#2623](https://github.com/Frontify/fondue/pull/2623) [`95e1fb5`](https://github.com/Frontify/fondue/commit/95e1fb59b52ff2e5203bd8147ecbc6f712464b83) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: allow empty string values in the Select / Combobox / Multiselect

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0

## 26.0.1

### Patch Changes

- [`80d58b0`](https://github.com/Frontify/fondue/commit/80d58b07a7026cda8b47299558e07ada953afdb9) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update fondue export json

- Updated dependencies [[`80d58b0`](https://github.com/Frontify/fondue/commit/80d58b07a7026cda8b47299558e07ada953afdb9)]:
  - @frontify/fondue-icons@0.24.1
  - @frontify/fondue-tokens@5.0.0

## 26.0.0

### Minor Changes

- [#2619](https://github.com/Frontify/fondue/pull/2619) [`31f7341`](https://github.com/Frontify/fondue/commit/31f7341a466649fac3363d4a753fd8101d4fb4cb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add refactored multi select component

### Patch Changes

- Updated dependencies [[`0509788`](https://github.com/Frontify/fondue/commit/050978884da4e1c654f1a2d8cbb36f49950bcaa3)]:
  - @frontify/fondue-icons@0.24.0
  - @frontify/fondue-tokens@5.0.0

## 25.0.0

### Major Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: adjust components with the new token styles

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improve token preview in storybook

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: merge main branch into v13

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add utility for focus ring

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: release all packages

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improved story preview and typing

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add deprecation notices to legacy components

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: bump versions

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: update components with new tokens

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update token usage

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: minor style approvements

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

### Minor Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore(Button): decrease side padding

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Tag): background colors were missing

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: bump versions after merging main

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(ScrollArea): move ref in actual viewport

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Checkbox): add error state

- [#2611](https://github.com/Frontify/fondue/pull/2611) [`bfa2903`](https://github.com/Frontify/fondue/commit/bfa29038ada10805ccf4d52e4f4034aea4c7163a) Thanks [@joelharkes](https://github.com/joelharkes)! - Made SegmentedControl.Root default value optional

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Notice): initial implementation

### Patch Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Checkbox): prevent readonly hover

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Switch): medium size 32px instead of 30px

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(LoadingBar): migrate Tailwind to SCSS

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(Tag): add ref prop

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(Switch): replace cn tool with data attribute

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: merge main into v13

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Badge): disabled color

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(Button): move styles to scss

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: expose onEscapeKeyDown in multiple components

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add basic `RouterProvider` and `Link`

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(Checkbox): move checkbox form tailwind to scss

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Buttons): icon styles of buttons did not respect forced-colors

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(SplitButton): update side padding

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(Notice): add colors to weak variant icons

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- Updated dependencies [[`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`eb292a2`](https://github.com/Frontify/fondue/commit/eb292a255c4b8459f3ca0e06d5fbfcd3d155ca4b), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669)]:
  - @frontify/fondue-icons@0.23.0
  - @frontify/fondue-tokens@5.0.0

## 25.0.0-rc.6

### Minor Changes

- [#2600](https://github.com/Frontify/fondue/pull/2600) [`0bf06d0`](https://github.com/Frontify/fondue/commit/0bf06d03217ff2b8c3ccaa3c4e9e573981e520e2) Thanks [@syeo66](https://github.com/syeo66)! - chore(Button): decrease side padding

- [#2604](https://github.com/Frontify/fondue/pull/2604) [`64de9ad`](https://github.com/Frontify/fondue/commit/64de9adab9080e5414ed95d5d97f10dedb3cb7e2) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tag): background colors were missing

- [#2607](https://github.com/Frontify/fondue/pull/2607) [`e888ea6`](https://github.com/Frontify/fondue/commit/e888ea616ddc4f8e7abd54572796fc0022c77fa5) Thanks [@syeo66](https://github.com/syeo66)! - feat(Checkbox): add error state

### Patch Changes

- [#2598](https://github.com/Frontify/fondue/pull/2598) [`19f55b5`](https://github.com/Frontify/fondue/commit/19f55b50fa30f51e21305ec58653b78545a5d1aa) Thanks [@syeo66](https://github.com/syeo66)! - fix(Checkbox): prevent readonly hover

- [#2605](https://github.com/Frontify/fondue/pull/2605) [`7d0e2bf`](https://github.com/Frontify/fondue/commit/7d0e2bf98768f1b131e12526e6f1f067e35dd345) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tag): add ref prop

- [#2609](https://github.com/Frontify/fondue/pull/2609) [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [#2602](https://github.com/Frontify/fondue/pull/2602) [`98dbeb6`](https://github.com/Frontify/fondue/commit/98dbeb6794a5960685db5520267a0f5a2a736fe8) Thanks [@syeo66](https://github.com/syeo66)! - refactor(SplitButton): update side padding

- Updated dependencies [[`7952ccf`](https://github.com/Frontify/fondue/commit/7952ccf0083efddcbf3ff453430981d18da2fb3b), [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a)]:
  - @frontify/fondue-tokens@5.0.0-rc.6
  - @frontify/fondue-icons@0.23.0-rc.5

## 25.0.0-rc.5

### Major Changes

- [#2596](https://github.com/Frontify/fondue/pull/2596) [`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

### Patch Changes

- Updated dependencies [[`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354)]:
  - @frontify/fondue-tokens@5.0.0-rc.5
  - @frontify/fondue-icons@0.23.0-rc.4

## 25.0.0-rc.4

### Major Changes

- [#2594](https://github.com/Frontify/fondue/pull/2594) [`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874) Thanks [@github-actions](https://github.com/apps/github-actions)! - chore: release all packages

### Patch Changes

- [#2593](https://github.com/Frontify/fondue/pull/2593) [`4e21dbc`](https://github.com/Frontify/fondue/commit/4e21dbcf8b9058d720c0ca704b1153717222fd3d) Thanks [@syeo66](https://github.com/syeo66)! - feat: expose onEscapeKeyDown in multiple components

- Updated dependencies [[`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874)]:
  - @frontify/fondue-tokens@5.0.0-rc.4
  - @frontify/fondue-icons@0.23.0-rc.3

## 25.0.0-rc.3

### Major Changes

- [#2583](https://github.com/Frontify/fondue/pull/2583) [`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

### Minor Changes

- [#2567](https://github.com/Frontify/fondue/pull/2567) [`46016ad`](https://github.com/Frontify/fondue/commit/46016ad4ce7f7a05c5fc666311e5815eec791514) Thanks [@syeo66](https://github.com/syeo66)! - refactor(ScrollArea): move ref in actual viewport

- [#2562](https://github.com/Frontify/fondue/pull/2562) [`493b333`](https://github.com/Frontify/fondue/commit/493b33342f695f43c3371a9d5ab852babb5ffca6) Thanks [@syeo66](https://github.com/syeo66)! - feat(Notice): initial implementation

### Patch Changes

- [#2564](https://github.com/Frontify/fondue/pull/2564) [`8a33af1`](https://github.com/Frontify/fondue/commit/8a33af120b8379fdd5ee3164af9e8901ecf4f7cb) Thanks [@syeo66](https://github.com/syeo66)! - fix(Switch): medium size 32px instead of 30px

- [#2580](https://github.com/Frontify/fondue/pull/2580) [`1ff2cab`](https://github.com/Frontify/fondue/commit/1ff2cab1dd80d104b762a78b978cfdc06b70da3b) Thanks [@syeo66](https://github.com/syeo66)! - refactor(LoadingBar): migrate Tailwind to SCSS

- [#2582](https://github.com/Frontify/fondue/pull/2582) [`888ae9b`](https://github.com/Frontify/fondue/commit/888ae9b0056762c802a9c60626b44cb71d7e925c) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Switch): replace cn tool with data attribute

- [#2572](https://github.com/Frontify/fondue/pull/2572) [`2f33abe`](https://github.com/Frontify/fondue/commit/2f33abe5b6b8a1c4719b5dca01519ac980292044) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Button): move styles to scss

- [#2577](https://github.com/Frontify/fondue/pull/2577) [`77e5ab9`](https://github.com/Frontify/fondue/commit/77e5ab9d24477a94865497f544d1ac06d221d4a1) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Checkbox): move checkbox form tailwind to scss

- [#2570](https://github.com/Frontify/fondue/pull/2570) [`e9f4ebd`](https://github.com/Frontify/fondue/commit/e9f4ebd640f775c5813bf77d4fe038bd18dd674f) Thanks [@syeo66](https://github.com/syeo66)! - fix(Buttons): icon styles of buttons did not respect forced-colors

- [#2568](https://github.com/Frontify/fondue/pull/2568) [`cfc1142`](https://github.com/Frontify/fondue/commit/cfc11424a43ecb18547f4c6035c4dd56cc351799) Thanks [@syeo66](https://github.com/syeo66)! - fix(Notice): add colors to weak variant icons

- Updated dependencies [[`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c)]:
  - @frontify/fondue-tokens@5.0.0-rc.3
  - @frontify/fondue-icons@0.23.0-rc.2

## 25.0.0-rc.2

### Patch Changes

- [#2559](https://github.com/Frontify/fondue/pull/2559) [`c9e139a`](https://github.com/Frontify/fondue/commit/c9e139a3e374253d6abf73fbed646576d1c3d3c0) Thanks [@syeo66](https://github.com/syeo66)! - fix(Badge): disabled color

- Updated dependencies [[`eb292a2`](https://github.com/Frontify/fondue/commit/eb292a255c4b8459f3ca0e06d5fbfcd3d155ca4b)]:
  - @frontify/fondue-icons@0.23.0-rc.1
  - @frontify/fondue-tokens@5.0.0-rc.2

## 25.0.0-rc.1

### Minor Changes

- [#2550](https://github.com/Frontify/fondue/pull/2550) [`96f6fad`](https://github.com/Frontify/fondue/commit/96f6fad82bc48c0d870aca4657d3f3c6b4232c70) Thanks [@syeo66](https://github.com/syeo66)! - fix(Badge): improve forced-color handling

## 24.2.0

### Minor Changes

- [#2550](https://github.com/Frontify/fondue/pull/2550) [`96f6fad`](https://github.com/Frontify/fondue/commit/96f6fad82bc48c0d870aca4657d3f3c6b4232c70) Thanks [@syeo66](https://github.com/syeo66)! - fix(Badge): improve forced-color handling

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0-rc.2

## 25.0.0-rc.0

### Minor Changes

- [`9033c88`](https://github.com/Frontify/fondue/commit/9033c886f71d43c3a051ef7bccca6e63f5af1e0d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: bump versions after merging main

- [#2541](https://github.com/Frontify/fondue/pull/2541) [`3a4f967`](https://github.com/Frontify/fondue/commit/3a4f967614fb290ea3af0811ff2aa09d30cae226) Thanks [@syeo66](https://github.com/syeo66)! - feat(Textarea): Add slots and deprecate extraActions

### Patch Changes

- Updated dependencies [[`9033c88`](https://github.com/Frontify/fondue/commit/9033c886f71d43c3a051ef7bccca6e63f5af1e0d)]:
  - @frontify/fondue-icons@0.23.0-rc.0
  - @frontify/fondue-tokens@5.0.0-rc.2

## 24.1.0

### Minor Changes

- [#2541](https://github.com/Frontify/fondue/pull/2541) [`3a4f967`](https://github.com/Frontify/fondue/commit/3a4f967614fb290ea3af0811ff2aa09d30cae226) Thanks [@syeo66](https://github.com/syeo66)! - feat(Textarea): Add slots and deprecate extraActions

## 24.0.0

### Minor Changes

- [#2531](https://github.com/Frontify/fondue/pull/2531) [`30dd3ed`](https://github.com/Frontify/fondue/commit/30dd3ed372222da89836e7868a61ad5de9b7005b) Thanks [@syeo66](https://github.com/syeo66)! - feat(SplitButton): initial implementation of SplitButton

- [#2532](https://github.com/Frontify/fondue/pull/2532) [`7e5c213`](https://github.com/Frontify/fondue/commit/7e5c213808909799838721fb7ea25d50467e35ee) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dialog): focus does not switch to footer

- [#2538](https://github.com/Frontify/fondue/pull/2538) [`d2d4ac2`](https://github.com/Frontify/fondue/commit/d2d4ac2d325d7bd693e4b45ba6da4f4ca34b4924) Thanks [@syeo66](https://github.com/syeo66)! - feat(ColorPicker): clean out starting # in color value input

- [#2527](https://github.com/Frontify/fondue/pull/2527) [`c010260`](https://github.com/Frontify/fondue/commit/c010260934a74538e597a7eae8d31c6795481fdc) Thanks [@syeo66](https://github.com/syeo66)! - fix(Accordion): padding gets lost on border=false

- [#2539](https://github.com/Frontify/fondue/pull/2539) [`c649d8a`](https://github.com/Frontify/fondue/commit/c649d8a96be2f0f8a81657e3fec534d258aeadcd) Thanks [@syeo66](https://github.com/syeo66)! - feat(Textarea): expose ref

- [#2530](https://github.com/Frontify/fondue/pull/2530) [`881a660`](https://github.com/Frontify/fondue/commit/881a660350069313cb51bc0274e08777fe4d03f0) Thanks [@syeo66](https://github.com/syeo66)! - fix(useFondueTheme): make sure useFondueTheme always returns a direction

### Patch Changes

- Updated dependencies [[`737f0de`](https://github.com/Frontify/fondue/commit/737f0de29d5b5f2dbca1937c24026137089d3d29), [`38bcce6`](https://github.com/Frontify/fondue/commit/38bcce66a2eb78c98570906a3ef81bd2c4e645a8), [`3613743`](https://github.com/Frontify/fondue/commit/3613743fbc6dbf43c26f49d802389780b0b8d1d5)]:
  - @frontify/fondue-icons@0.22.0

## 24.0.0-rc.3

### Minor Changes

- [#2531](https://github.com/Frontify/fondue/pull/2531) [`30dd3ed`](https://github.com/Frontify/fondue/commit/30dd3ed372222da89836e7868a61ad5de9b7005b) Thanks [@syeo66](https://github.com/syeo66)! - feat(SplitButton): initial implementation of SplitButton

- [#2532](https://github.com/Frontify/fondue/pull/2532) [`7e5c213`](https://github.com/Frontify/fondue/commit/7e5c213808909799838721fb7ea25d50467e35ee) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dialog): focus does not switch to footer

- [#2538](https://github.com/Frontify/fondue/pull/2538) [`d2d4ac2`](https://github.com/Frontify/fondue/commit/d2d4ac2d325d7bd693e4b45ba6da4f4ca34b4924) Thanks [@syeo66](https://github.com/syeo66)! - feat(ColorPicker): clean out starting # in color value input

- [#2527](https://github.com/Frontify/fondue/pull/2527) [`c010260`](https://github.com/Frontify/fondue/commit/c010260934a74538e597a7eae8d31c6795481fdc) Thanks [@syeo66](https://github.com/syeo66)! - fix(Accordion): padding gets lost on border=false

- [#2539](https://github.com/Frontify/fondue/pull/2539) [`c649d8a`](https://github.com/Frontify/fondue/commit/c649d8a96be2f0f8a81657e3fec534d258aeadcd) Thanks [@syeo66](https://github.com/syeo66)! - feat(Textarea): expose ref

- [#2530](https://github.com/Frontify/fondue/pull/2530) [`881a660`](https://github.com/Frontify/fondue/commit/881a660350069313cb51bc0274e08777fe4d03f0) Thanks [@syeo66](https://github.com/syeo66)! - fix(useFondueTheme): make sure useFondueTheme always returns a direction

### Patch Changes

- Updated dependencies [[`737f0de`](https://github.com/Frontify/fondue/commit/737f0de29d5b5f2dbca1937c24026137089d3d29), [`38bcce6`](https://github.com/Frontify/fondue/commit/38bcce66a2eb78c98570906a3ef81bd2c4e645a8), [`3613743`](https://github.com/Frontify/fondue/commit/3613743fbc6dbf43c26f49d802389780b0b8d1d5)]:
  - @frontify/fondue-icons@0.22.0-rc.1
  - @frontify/fondue-tokens@5.0.0-rc.2

## 24.0.0-rc.2

### Major Changes

- [`3dce660`](https://github.com/Frontify/fondue/commit/3dce6601501fb40d3c4d3eaa0cc0c6c2a37c1afa) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update token usage

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0-rc.2

## 24.0.0-rc.1

### Patch Changes

- Updated dependencies [[`9a63275`](https://github.com/Frontify/fondue/commit/9a63275ad8914610f653a8aa7cc9b1cd44987b46), [`a76c463`](https://github.com/Frontify/fondue/commit/a76c4633c16d22d38ee987dc790bec8cfded30b5)]:
  - @frontify/fondue-tokens@5.0.0-rc.2

## 24.0.0-rc.0

### Major Changes

- [`e2e133e`](https://github.com/Frontify/fondue/commit/e2e133e56d7f60866bfd8f0f2d82553325d16599) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: bump versions

### Patch Changes

- Updated dependencies [[`e2e133e`](https://github.com/Frontify/fondue/commit/e2e133e56d7f60866bfd8f0f2d82553325d16599)]:
  - @frontify/fondue-icons@0.22.0-rc.0
  - @frontify/fondue-tokens@5.0.0-rc.1

## 23.0.0

### Minor Changes

- [#2500](https://github.com/Frontify/fondue/pull/2500) [`2ab3038`](https://github.com/Frontify/fondue/commit/2ab3038c837a1dd149764e3191ce1f0ea37f7300) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): add noBorder prop

## 23.0.0-rc.1

### Patch Changes

- [#2492](https://github.com/Frontify/fondue/pull/2492) [`f5785d1`](https://github.com/Frontify/fondue/commit/f5785d1155c4b295573cd8fbdb88114b1ecaef1e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [`06016db`](https://github.com/Frontify/fondue/commit/06016db7131d2611dad9b88115e80c9fe9d2051e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: merge main into v13

- Updated dependencies [[`f5785d1`](https://github.com/Frontify/fondue/commit/f5785d1155c4b295573cd8fbdb88114b1ecaef1e), [`06016db`](https://github.com/Frontify/fondue/commit/06016db7131d2611dad9b88115e80c9fe9d2051e)]:
  - @frontify/fondue-tokens@5.0.0-rc.1
  - @frontify/fondue-icons@0.21.0-rc.1

## 20.0.0-rc.0

### Major Changes

- [#2446](https://github.com/Frontify/fondue/pull/2446) [`4660ad7`](https://github.com/Frontify/fondue/commit/4660ad71917f8d9d27f8e64d4d30a0ffc32813fd) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat: add utility for focus ring

- [#2446](https://github.com/Frontify/fondue/pull/2446) [`0038587`](https://github.com/Frontify/fondue/commit/0038587d4cd59cf13331b750aaaf9ebbe97cc0d2) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat: minor style approvements

### Patch Changes

- [#2443](https://github.com/Frontify/fondue/pull/2443) [`191c62e`](https://github.com/Frontify/fondue/commit/191c62e0c73d3cf90396954df121b46e7f50eb88) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: prevent tooltip focus which would open the tooltip when opening dialogs

- Updated dependencies [[`4660ad7`](https://github.com/Frontify/fondue/commit/4660ad71917f8d9d27f8e64d4d30a0ffc32813fd), [`0038587`](https://github.com/Frontify/fondue/commit/0038587d4cd59cf13331b750aaaf9ebbe97cc0d2)]:
  - @frontify/fondue-tokens@5.0.0-rc.0
  - @frontify/fondue-icons@0.18.0-rc.0

## 20.0.0-beta.8

### Major Changes

- [`18c3e1e`](https://github.com/Frontify/fondue/commit/18c3e1e75d69b7f4fb2ce68f8eb1d9a8fab9a3a7) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: merge main branch into v13
- [#2505](https://github.com/Frontify/fondue/pull/2505) [`02b2cbe`](https://github.com/Frontify/fondue/commit/02b2cbe0ccb0cb75eda04e2669015fea47dfdd69) Thanks [@syeo66](https://github.com/syeo66)! - feat(Accordion): adjust styling

- [#2511](https://github.com/Frontify/fondue/pull/2511) [`8d61009`](https://github.com/Frontify/fondue/commit/8d61009c2b363431d8487b2fe6ec211493006e31) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): only show sticky column line dividers when needed

- [#2502](https://github.com/Frontify/fondue/pull/2502) [`4760653`](https://github.com/Frontify/fondue/commit/47606532901ca12c35196ccd367c7fbb2eee5e1e) Thanks [@syeo66](https://github.com/syeo66)! - feat: add localization

### Patch Changes

- [#2509](https://github.com/Frontify/fondue/pull/2509) [`75b8a7c`](https://github.com/Frontify/fondue/commit/75b8a7c010bf4b5589d192cc8d37b44b3b92e9ce) Thanks [@syeo66](https://github.com/syeo66)! - fix(Divider): dashed line colors

- [#2510](https://github.com/Frontify/fondue/pull/2510) [`ff44723`](https://github.com/Frontify/fondue/commit/ff44723b28c2d5627e8237aa1dd19e0237a62687) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): add gutter prop

- [#2504](https://github.com/Frontify/fondue/pull/2504) [`2664050`](https://github.com/Frontify/fondue/commit/26640502805bf07792475db41d237f1c06603530) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dialog): not centered on mobile

- [#2512](https://github.com/Frontify/fondue/pull/2512) [`bd5c4ee`](https://github.com/Frontify/fondue/commit/bd5c4ee6b2d3a2adcdbcc928208df061031764b4) Thanks [@github-actions](https://github.com/apps/github-actions)! - chore: update icons

- Updated dependencies [[`077b7b7`](https://github.com/Frontify/fondue/commit/077b7b7cd967aaf82000f3c76b6da33926b8163a), [`8cd5c6d`](https://github.com/Frontify/fondue/commit/8cd5c6d8142721293e1708b74ccf5c16b41675ce), [`bd5c4ee`](https://github.com/Frontify/fondue/commit/bd5c4ee6b2d3a2adcdbcc928208df061031764b4), [`bd5c4ee`](https://github.com/Frontify/fondue/commit/bd5c4ee6b2d3a2adcdbcc928208df061031764b4)]:
  - @frontify/fondue-icons@0.21.0

## 22.2.0

### Minor Changes

- [#2493](https://github.com/Frontify/fondue/pull/2493) [`27674b5`](https://github.com/Frontify/fondue/commit/27674b5693be116bfb7cbc350e6eb6740e673ddd) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dialog): Dialog position error

### Patch Changes

- [#2496](https://github.com/Frontify/fondue/pull/2496) [`82c683f`](https://github.com/Frontify/fondue/commit/82c683f8539b3f0a0fceaf2d3a77e614c2f1dc4b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(`Dropdown`): inconsistent forceMount trigger behavior

- [#2494](https://github.com/Frontify/fondue/pull/2494) [`399118a`](https://github.com/Frontify/fondue/commit/399118a64ee4495e4e11b86c7f0f053e9b4c2392) Thanks [@syeo66](https://github.com/syeo66)! - fix(TextInput): adjust placeholder text placement

## 22.1.2

### Patch Changes

- [#2489](https://github.com/Frontify/fondue/pull/2489) [`8e261ee`](https://github.com/Frontify/fondue/commit/8e261ee93694bf5ad67e65775c5a990620c3db42) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`8e261ee`](https://github.com/Frontify/fondue/commit/8e261ee93694bf5ad67e65775c5a990620c3db42)]:
  - @frontify/fondue-tokens@4.2.3
  - @frontify/fondue-icons@0.20.1

## 22.1.1

### Patch Changes

- [#2487](https://github.com/Frontify/fondue/pull/2487) [`3bc298c`](https://github.com/Frontify/fondue/commit/3bc298cd79b13af29329834bfc9ce532cb723bb3) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(`Dropdown`): click away to close not working

## 22.1.0

### Minor Changes

- [#2473](https://github.com/Frontify/fondue/pull/2473) [`a4b9e95`](https://github.com/Frontify/fondue/commit/a4b9e95738e9a2cfa5b0a62dba08b20cfdccc941) Thanks [@syeo66](https://github.com/syeo66)! - feat(TextInput): support RTL

- [#2481](https://github.com/Frontify/fondue/pull/2481) [`50a5ae4`](https://github.com/Frontify/fondue/commit/50a5ae47dc323dc80e1d8637ccb98a337dc8812c) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tabs): support RTL

- [#2462](https://github.com/Frontify/fondue/pull/2462) [`af75e2b`](https://github.com/Frontify/fondue/commit/af75e2bea6bbd1dd937b4f969ad298495e50e6ba) Thanks [@syeo66](https://github.com/syeo66)! - feat(Badge): support RTL

- [#2469](https://github.com/Frontify/fondue/pull/2469) [`98d5b5f`](https://github.com/Frontify/fondue/commit/98d5b5f9b18d5c53b1f3551c6fdf3b1a742513ee) Thanks [@syeo66](https://github.com/syeo66)! - feat(SegmentedControl): support RTL

- [#2484](https://github.com/Frontify/fondue/pull/2484) [`a0be8d3`](https://github.com/Frontify/fondue/commit/a0be8d3db075d9a6c6a9d399a93156f13aacf986) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): add sticky right columns

- [#2480](https://github.com/Frontify/fondue/pull/2480) [`14f8093`](https://github.com/Frontify/fondue/commit/14f809393ad3dd5e7efb28293ff866459de859d3) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select): support RTL

- [#2471](https://github.com/Frontify/fondue/pull/2471) [`ebc26be`](https://github.com/Frontify/fondue/commit/ebc26bedc60a32f7b36ddd24368b40481932661a) Thanks [@syeo66](https://github.com/syeo66)! - feat(Table): add rtl support

- [#2477](https://github.com/Frontify/fondue/pull/2477) [`e707f34`](https://github.com/Frontify/fondue/commit/e707f348ced14ba9ee1db5b00f8d73a3ac1b111f) Thanks [@syeo66](https://github.com/syeo66)! - feat(Flyout): support RTL

- [#2470](https://github.com/Frontify/fondue/pull/2470) [`f9aab01`](https://github.com/Frontify/fondue/commit/f9aab019e1a38bcbe73a1a59ed2fb2cca0841d29) Thanks [@syeo66](https://github.com/syeo66)! - feat(Switch): support RTL

- [#2474](https://github.com/Frontify/fondue/pull/2474) [`71fe962`](https://github.com/Frontify/fondue/commit/71fe9629fa952243df65cf7a449706c33826d5cd) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tooltip): support RTL

- [#2464](https://github.com/Frontify/fondue/pull/2464) [`db9c4a8`](https://github.com/Frontify/fondue/commit/db9c4a8ac8cc16ac6165732e43e2a85044db89f4) Thanks [@syeo66](https://github.com/syeo66)! - feat(Dialog): implement RTL support

- [#2472](https://github.com/Frontify/fondue/pull/2472) [`1d9bad2`](https://github.com/Frontify/fondue/commit/1d9bad2273aa23d8018d08fe60cfe618a0aa1b5e) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tag): support RTL

- [#2479](https://github.com/Frontify/fondue/pull/2479) [`73c40c3`](https://github.com/Frontify/fondue/commit/73c40c398c2b93aab6c6ed2a0123044fdec4ab72) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(`Dropdown`): expose radix's forceMount prop

- [#2461](https://github.com/Frontify/fondue/pull/2461) [`3c0467d`](https://github.com/Frontify/fondue/commit/3c0467dda572b8bb768606bc900b04c6a1cfc2db) Thanks [@syeo66](https://github.com/syeo66)! - feat(Accordion): add RTL support

- [#2466](https://github.com/Frontify/fondue/pull/2466) [`ac40f75`](https://github.com/Frontify/fondue/commit/ac40f754e4cd7476267e83db972aadd6e075ceca) Thanks [@syeo66](https://github.com/syeo66)! - feat(Label): support RTL

- [#2476](https://github.com/Frontify/fondue/pull/2476) [`038b04e`](https://github.com/Frontify/fondue/commit/038b04e374d23a52f3af933d9f7a92f2ec24feba) Thanks [@syeo66](https://github.com/syeo66)! - feat(Dropdown): support RTL

- [#2475](https://github.com/Frontify/fondue/pull/2475) [`1788696`](https://github.com/Frontify/fondue/commit/17886966e51619bd1de920b29c0bcf0bb1d37520) Thanks [@syeo66](https://github.com/syeo66)! - feat(Layout): Adjust layout to RTL

- [#2463](https://github.com/Frontify/fondue/pull/2463) [`2b1d7f6`](https://github.com/Frontify/fondue/commit/2b1d7f698a020abaf8d3354a3e76bc353fad4caa) Thanks [@syeo66](https://github.com/syeo66)! - feat(ColorPicker): Add RTL support. Also include Select cause it's used.

- [#2467](https://github.com/Frontify/fondue/pull/2467) [`027b331`](https://github.com/Frontify/fondue/commit/027b33163e233ff2d37689bb1fa57b3ed1be41f9) Thanks [@syeo66](https://github.com/syeo66)! - feat(RadioList): support RTL

- [#2478](https://github.com/Frontify/fondue/pull/2478) [`b5d9e3a`](https://github.com/Frontify/fondue/commit/b5d9e3a9f6e203cf54aed378593e817ec85f9634) Thanks [@syeo66](https://github.com/syeo66)! - feat(ScrollArea): support RTL

### Patch Changes

- [#2460](https://github.com/Frontify/fondue/pull/2460) [`c0a59e6`](https://github.com/Frontify/fondue/commit/c0a59e690bb8f4c96cdf2e8ebef83422b4240a37) Thanks [@syeo66](https://github.com/syeo66)! - feat(TextInput): add ellipsis to input placeholder

- [#2457](https://github.com/Frontify/fondue/pull/2457) [`41bc9d5`](https://github.com/Frontify/fondue/commit/41bc9d5e68b81e92eb11732c171c500c7ca7c63a) Thanks [@syeo66](https://github.com/syeo66)! - feat: add ltr-rtl switch to storybook

- [#2465](https://github.com/Frontify/fondue/pull/2465) [`e131669`](https://github.com/Frontify/fondue/commit/e13166949922fc8461c6f8d87a0905863f4c9592) Thanks [@syeo66](https://github.com/syeo66)! - feat(Divider): support RTL

- [#2483](https://github.com/Frontify/fondue/pull/2483) [`03e6bb5`](https://github.com/Frontify/fondue/commit/03e6bb5fa308e7d158668a0c8952b5e8bd6db616) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix(Badge): add missing default value for `variant` prop

## 22.0.0

### Patch Changes

- Updated dependencies [[`f4cb7aa`](https://github.com/Frontify/fondue/commit/f4cb7aa5c98a134187452fe9cef327c69c5b57a5)]:
  - @frontify/fondue-icons@0.20.0

## 21.0.1

### Patch Changes

- [#2454](https://github.com/Frontify/fondue/pull/2454) [`cf378e5`](https://github.com/Frontify/fondue/commit/cf378e5cb60c3631987d98099de0b549a24ccc37) Thanks [@syeo66](https://github.com/syeo66)! - fix(SegmentedControl): make max size react to the containers max width

## 21.0.0

### Patch Changes

- [#2453](https://github.com/Frontify/fondue/pull/2453) [`e275b57`](https://github.com/Frontify/fondue/commit/e275b576e30b9b4e502d8036a702c43b3696c5a5) Thanks [@syeo66](https://github.com/syeo66)! - chore(Tag): fix focus ring visibility

- Updated dependencies [[`d04e30d`](https://github.com/Frontify/fondue/commit/d04e30d490c859aa52ba29a4c5fc5745e2d9e85b)]:
  - @frontify/fondue-icons@0.19.0

## 20.0.0

### Patch Changes

- [#2444](https://github.com/Frontify/fondue/pull/2444) [`301b90e`](https://github.com/Frontify/fondue/commit/301b90e5b9f04523b2a7f926e654655f42e5ddaf) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add button styles for clear actions + fix switch handle positioning

- Updated dependencies [[`18c3e1e`](https://github.com/Frontify/fondue/commit/18c3e1e75d69b7f4fb2ce68f8eb1d9a8fab9a3a7), [`d868114`](https://github.com/Frontify/fondue/commit/d86811431bb12264faf431cf1a38a1f22b75c6d9)]:
  - @frontify/fondue-tokens@5.0.0-beta.5
  - @frontify/fondue-icons@0.18.0-beta.2

## 20.0.0-beta.7

### Minor Changes

- [#2420](https://github.com/Frontify/fondue/pull/2420) [`319ecd3`](https://github.com/Frontify/fondue/commit/319ecd314d2095ac13e3f23b77f90dc2091bf541) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tag): Implement Tags similar to Badge implementation

- [#2407](https://github.com/Frontify/fondue/pull/2407) [`b484cd3`](https://github.com/Frontify/fondue/commit/b484cd3b6d853b83585183793906b8313b205aa4) Thanks [@syeo66](https://github.com/syeo66)! - feat(ColorPicker): output alpha percentage in ColorPickerInput

### Patch Changes

- [#2421](https://github.com/Frontify/fondue/pull/2421) [`a2b361c`](https://github.com/Frontify/fondue/commit/a2b361cae3ed7f4836aa7eb77166a34766bf28d1) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Label): move away from Tailwind

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0-beta.4

## 20.0.0-beta.6

### Major Changes

- [#2375](https://github.com/Frontify/fondue/pull/2375) [`c386194`](https://github.com/Frontify/fondue/commit/c38619436f41dd9f66182748ac6269a6e62d2378) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat: adjust components with the new token styles

### Patch Changes

- [#2344](https://github.com/Frontify/fondue/pull/2344) [`2a57092`](https://github.com/Frontify/fondue/commit/2a5709213b22e54917feaee8de4a4092ee672617) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add basic `RouterProvider` and `Link`

- [#2394](https://github.com/Frontify/fondue/pull/2394) [`6e7dd18`](https://github.com/Frontify/fondue/commit/6e7dd18ce96b8680409f9099e7dc57e1dea9ae8e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`6e7dd18`](https://github.com/Frontify/fondue/commit/6e7dd18ce96b8680409f9099e7dc57e1dea9ae8e)]:
  - @frontify/fondue-tokens@5.0.0-beta.4
  - @frontify/fondue-icons@0.18.0-beta.1

## 20.0.0-beta.5

### Major Changes

- [`efbfe58`](https://github.com/Frontify/fondue/commit/efbfe581fb15512c827b766beea0cb8f8f989b5b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: update components with new tokens

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0-beta.3

## 20.0.0-beta.4

### Patch Changes

- [#2356](https://github.com/Frontify/fondue/pull/2356) [`bea74b3`](https://github.com/Frontify/fondue/commit/bea74b38a57ce8db3468e17babfc3b66280a5d75) Thanks [@mbgspcii](https://github.com/mbgspcii)! - fix: prevent clicks inside a <Dialog> opened from a <Table.Row> from triggering the row click event.

- Updated dependencies []:
  - @frontify/fondue-tokens@5.0.0-beta.3

## 20.0.0-beta.3

### Major Changes

- [#2351](https://github.com/Frontify/fondue/pull/2351) [`52b9562`](https://github.com/Frontify/fondue/commit/52b956216715ba7a78c7c434f7e7344a314d2e0c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improve token preview in storybook

- [#2355](https://github.com/Frontify/fondue/pull/2355) [`dc1dbff`](https://github.com/Frontify/fondue/commit/dc1dbffd7e38672935d996565500db2770f63a40) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add deprecation notices to legacy components

### Patch Changes

- Updated dependencies [[`52b9562`](https://github.com/Frontify/fondue/commit/52b956216715ba7a78c7c434f7e7344a314d2e0c)]:
  - @frontify/fondue-tokens@5.0.0-beta.3
  - @frontify/fondue-icons@0.18.0-beta.0

## 20.0.0-beta.2

### Major Changes

- [#2349](https://github.com/Frontify/fondue/pull/2349) [`4dbed1d`](https://github.com/Frontify/fondue/commit/4dbed1d68a1fbd19a368cc81713ecf893ec635a3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improved story preview and typing

### Patch Changes

- Updated dependencies [[`4dbed1d`](https://github.com/Frontify/fondue/commit/4dbed1d68a1fbd19a368cc81713ecf893ec635a3)]:
  - @frontify/fondue-tokens@5.0.0-beta.2
  - @frontify/fondue-icons@0.18.0-beta.0

## 20.0.0-beta.1

### Patch Changes

- Updated dependencies [[`56ebddd`](https://github.com/Frontify/fondue/commit/56ebddd2e0851ffdd539137c949e82384e752ae2)]:
  - @frontify/fondue-tokens@5.0.0-beta.1
  - @frontify/fondue-icons@0.18.0-beta.0

## 20.0.0-beta.0

### Major Changes

- [#2302](https://github.com/Frontify/fondue/pull/2302) [`d010cb5`](https://github.com/Frontify/fondue/commit/d010cb53242c9d9e9112bb369a9af975189ba36a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

### Patch Changes

- [#2340](https://github.com/Frontify/fondue/pull/2340) [`d64d03b`](https://github.com/Frontify/fondue/commit/d64d03b0c8428502a7098418ba2ab1e3c7edccfd) Thanks [@syeo66](https://github.com/syeo66)! - fix: the loading circle is skewed in some contexts

- Updated dependencies [[`d010cb5`](https://github.com/Frontify/fondue/commit/d010cb53242c9d9e9112bb369a9af975189ba36a)]:
  - @frontify/fondue-tokens@5.0.0-beta.0
  - @frontify/fondue-icons@0.18.0-beta.0
- [#2383](https://github.com/Frontify/fondue/pull/2383) [`f75e618`](https://github.com/Frontify/fondue/commit/f75e61872e14490f95c8f80aa164c1590d3d88b6) Thanks [@syeo66](https://github.com/syeo66)! - feat(Checkbox): enable readOnly flag

- [#2377](https://github.com/Frontify/fondue/pull/2377) [`b8331f6`](https://github.com/Frontify/fondue/commit/b8331f6c0ef3bedd7e2d4ac0575ca069d75734d0) Thanks [@jcosta33](https://github.com/jcosta33)! - chore: dep updates and linting

- [#2393](https://github.com/Frontify/fondue/pull/2393) [`ac3f322`](https://github.com/Frontify/fondue/commit/ac3f322dc5490b98c4785720e879a5bef434467f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- # Updated dependencies [[`b8331f6`](https://github.com/Frontify/fondue/commit/b8331f6c0ef3bedd7e2d4ac0575ca069d75734d0), [`ac3f322`](https://github.com/Frontify/fondue/commit/ac3f322dc5490b98c4785720e879a5bef434467f)]: - @frontify/fondue-tokens@4.2.1 - @frontify/fondue-icons@0.17.1
  > > > > > > > main
- [#2443](https://github.com/Frontify/fondue/pull/2443) [`191c62e`](https://github.com/Frontify/fondue/commit/191c62e0c73d3cf90396954df121b46e7f50eb88) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: prevent tooltip focus which would open the tooltip when opening dialogs

- [#2447](https://github.com/Frontify/fondue/pull/2447) [`41f6423`](https://github.com/Frontify/fondue/commit/41f642365afe3b8805beef45007dddf4a0f73b6a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add missing props

- Updated dependencies [[`d868114`](https://github.com/Frontify/fondue/commit/d86811431bb12264faf431cf1a38a1f22b75c6d9)]:
  - @frontify/fondue-icons@0.18.0

## 19.7.0

### Minor Changes

- [#2435](https://github.com/Frontify/fondue/pull/2435) [`eb5fa31`](https://github.com/Frontify/fondue/commit/eb5fa3186bc928ab9dfbdf063b392cd7cf3c675a) Thanks [@syeo66](https://github.com/syeo66)! - feat(Label): add strong variant

- [#2431](https://github.com/Frontify/fondue/pull/2431) [`81e0e4c`](https://github.com/Frontify/fondue/commit/81e0e4c7cdd2d16ae58d961a5e8ace969d8d6330) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Tag): remove positive, negative and warning variants

### Patch Changes

- [#2424](https://github.com/Frontify/fondue/pull/2424) [`f9d9641`](https://github.com/Frontify/fondue/commit/f9d9641c5e57a1152734dca156e1f2e48e59f4fc) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Label): some small adjustments

- [#2430](https://github.com/Frontify/fondue/pull/2430) [`a4d875b`](https://github.com/Frontify/fondue/commit/a4d875be4f4669c29debce291962e30516bcbcf5) Thanks [@syeo66](https://github.com/syeo66)! - feat(Flyout): expose onOpenAutoFocus

- [#2433](https://github.com/Frontify/fondue/pull/2433) [`4a50637`](https://github.com/Frontify/fondue/commit/4a50637f1fa21a30b45e54445ae53b23d53dc1fb) Thanks [@syeo66](https://github.com/syeo66)! - refactor(CSS): fix mixins creating global classes

- [#2439](https://github.com/Frontify/fondue/pull/2439) [`853bd52`](https://github.com/Frontify/fondue/commit/853bd52f7dacb9c7ba8124c2600f334c7c7a86b5) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: fix accordion padding inheritance

## 19.6.1

### Patch Changes

- [#2427](https://github.com/Frontify/fondue/pull/2427) [`44798f9`](https://github.com/Frontify/fondue/commit/44798f912100902cd4008a8333d78116d2354548) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add missing props to textarea

## 19.6.0

- [#2425](https://github.com/Frontify/fondue/pull/2425) [`2dcde14`](https://github.com/Frontify/fondue/commit/2dcde14bb9319f9e717c405ea4c421e009dfa974) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress issue with accordion caret width

## 19.5.0

### Minor Changes

- [#2398](https://github.com/Frontify/fondue/pull/2398) [`5bf25c5`](https://github.com/Frontify/fondue/commit/5bf25c52afd36caea220c4776e54016dbcb9ded8) Thanks [@syeo66](https://github.com/syeo66)! - feat: implement new RadioList component

### Patch Changes

- [#2417](https://github.com/Frontify/fondue/pull/2417) [`d21c257`](https://github.com/Frontify/fondue/commit/d21c257ea04643f288745a239b5c0591f20af588) Thanks [@syeo66](https://github.com/syeo66)! - fix(Select): add aria-selected correctly

- [#2415](https://github.com/Frontify/fondue/pull/2415) [`cea1188`](https://github.com/Frontify/fondue/commit/cea1188b46464ca58aa665fba25a6f78559eb3b1) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(`Table`): remove grid role

- [#2399](https://github.com/Frontify/fondue/pull/2399) [`093ab9c`](https://github.com/Frontify/fondue/commit/093ab9ce244c98a6b8dcf6309f57ec6ba06db26b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(`Table`): a11y error `role="grid"` wrapping invalid element `table` & `aria-selected` on `tr` and `role="button"` invalid

- [#2406](https://github.com/Frontify/fondue/pull/2406) [`90d8c14`](https://github.com/Frontify/fondue/commit/90d8c1406205cd47097a7a205ed0869542a2d4fc) Thanks [@syeo66](https://github.com/syeo66)! - feat(Dropdown): remove hover transition in Select and Dropdown

## 19.4.0

### Minor Changes

- [#2401](https://github.com/Frontify/fondue/pull/2401) [`1e6f9f1`](https://github.com/Frontify/fondue/commit/1e6f9f186e2adf7cb50f3dd36ee639e3085b5975) Thanks [@syeo66](https://github.com/syeo66)! - fix(Checkbox): adjust readOnly prop handling

### Patch Changes

- Updated dependencies [[`8264bdf`](https://github.com/Frontify/fondue/commit/8264bdf1a3321bb941e4704155600905347c36a5)]:
  - @frontify/fondue-tokens@4.2.2

## 19.3.0

### Minor Changes

- [#2391](https://github.com/Frontify/fondue/pull/2391) [`26f3d8b`](https://github.com/Frontify/fondue/commit/26f3d8bd3757f9ef057b89c3048d490571d63b65) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow global padding customization for `Accordion`

- [#2381](https://github.com/Frontify/fondue/pull/2381) [`6817eaa`](https://github.com/Frontify/fondue/commit/6817eaa98471194128c29bd80d7c42a509055ee6) Thanks [@syeo66](https://github.com/syeo66)! - feat(Textarea): Implement 'new' Textarea component

- [#2379](https://github.com/Frontify/fondue/pull/2379) [`3de6d1c`](https://github.com/Frontify/fondue/commit/3de6d1ca95d0cf34ee455427e51db34c6b7d6a47) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tabs): expose asChild in Tabs.Content

- [#2391](https://github.com/Frontify/fondue/pull/2391) [`26f3d8b`](https://github.com/Frontify/fondue/commit/26f3d8bd3757f9ef057b89c3048d490571d63b65) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow passing a action into `Accordion.Header` with `Accordion.Slot`

## 19.2.0

### Minor Changes

- [#2343](https://github.com/Frontify/fondue/pull/2343) [`b75273d`](https://github.com/Frontify/fondue/commit/b75273d33ea945ad2662f02d71118d94a5d26a78) Thanks [@syeo66](https://github.com/syeo66)! - chore(Switch): add flex-shrink 0

- [#2352](https://github.com/Frontify/fondue/pull/2352) [`1118f2a`](https://github.com/Frontify/fondue/commit/1118f2a0939a8617d06d85e8588ac084cafc90be) Thanks [@Kenny806](https://github.com/Kenny806)! - feat: add async loading for combobox options

- [#2345](https://github.com/Frontify/fondue/pull/2345) [`1d8b80c`](https://github.com/Frontify/fondue/commit/1d8b80ca85143a5303f6fb8cff7cc193252c9cb5) Thanks [@syeo66](https://github.com/syeo66)! - feat(Flyout): add close props to Dialog and Flyout

### Patch Changes

- [#2360](https://github.com/Frontify/fondue/pull/2360) [`a799319`](https://github.com/Frontify/fondue/commit/a799319c827b7591391874af22afa186cb10dd0a) Thanks [@syeo66](https://github.com/syeo66)! - feat(TextInput): add add-errormessage prop

- [#2348](https://github.com/Frontify/fondue/pull/2348) [`9d05d85`](https://github.com/Frontify/fondue/commit/9d05d8512a0023fc8516839d43facdd3b61986ed) Thanks [@syeo66](https://github.com/syeo66)! - chore(Divider): update dashed line style

- [#2340](https://github.com/Frontify/fondue/pull/2340) [`d64d03b`](https://github.com/Frontify/fondue/commit/d64d03b0c8428502a7098418ba2ab1e3c7edccfd) Thanks [@syeo66](https://github.com/syeo66)! - fix: the loading circle is skewed in some contexts

## 19.1.0

### Minor Changes

- [#2334](https://github.com/Frontify/fondue/pull/2334) [`657b90b`](https://github.com/Frontify/fondue/commit/657b90b7e95d3df663d09408a75711bf5359a4ca) Thanks [@mbgspcii](https://github.com/mbgspcii)! - fix: prevent button and link clicks inside <Table.Row> from triggering row click

- [#2335](https://github.com/Frontify/fondue/pull/2335) [`f74b79d`](https://github.com/Frontify/fondue/commit/f74b79d07e0c53acba000c72f050c6bf23486680) Thanks [@syeo66](https://github.com/syeo66)! - chore(Divider): Add decorative flag

## 19.0.0

### Minor Changes

- [#2328](https://github.com/Frontify/fondue/pull/2328) [`d25cfdb`](https://github.com/Frontify/fondue/commit/d25cfdb88260aaf4a6a7ae606825a4181fadcb24) Thanks [@syeo66](https://github.com/syeo66)! - feat(Divider): add as prop to new Divider (as it is in the legacy one now)

- [#2331](https://github.com/Frontify/fondue/pull/2331) [`9f096bd`](https://github.com/Frontify/fondue/commit/9f096bd05fef48de5577547a31b4a5980bd1d2cd) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select): add heading to select groups

### Patch Changes

- Updated dependencies [[`4d45cf0`](https://github.com/Frontify/fondue/commit/4d45cf0656a9409cf3adb69be71427748d88dbdb)]:
  - @frontify/fondue-icons@0.17.0

## 18.2.0

### Minor Changes

- [#2327](https://github.com/Frontify/fondue/pull/2327) [`2ddca7c`](https://github.com/Frontify/fondue/commit/2ddca7cd1bfc23ef3e2d66c134ee3de8bd1a1fa1) Thanks [@joelharkes](https://github.com/joelharkes)! - fix(Flyout): revert making overlay clickable

## 18.1.0

### Minor Changes

- [#2323](https://github.com/Frontify/fondue/pull/2323) [`d2f4b3e`](https://github.com/Frontify/fondue/commit/d2f4b3eb66d5ca1230b2eb4cdfca343e48d36595) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tabs): changing trigger content did not rerender

### Patch Changes

- [#2320](https://github.com/Frontify/fondue/pull/2320) [`5bff71b`](https://github.com/Frontify/fondue/commit/5bff71b1950c80c981f7ec4c9a84f469d634a3f5) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tabs): update trigger click indicator background

- [#2322](https://github.com/Frontify/fondue/pull/2322) [`d3bf086`](https://github.com/Frontify/fondue/commit/d3bf086336b976a6c623d6058f75d5ce91eda0a7) Thanks [@syeo66](https://github.com/syeo66)! - chore(Tabs): change active tab indicators color

- [#2324](https://github.com/Frontify/fondue/pull/2324) [`fab2547`](https://github.com/Frontify/fondue/commit/fab25476652ce84a756a120577e298baebf8d033) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: export Badge as it was forgotten

## 18.0.0

### Minor Changes

- [#2313](https://github.com/Frontify/fondue/pull/2313) [`640e418`](https://github.com/Frontify/fondue/commit/640e41856356faedb9084994a997055f4d3c9228) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tabs): Add badges to tabs

- [#2318](https://github.com/Frontify/fondue/pull/2318) [`84a71fc`](https://github.com/Frontify/fondue/commit/84a71fc3af996178167ad7850da8afc1307eee6a) Thanks [@joelharkes](https://github.com/joelharkes)! - fix(color picker): click Outside Flyout no longer propogated when closing Flyout

- [#2312](https://github.com/Frontify/fondue/pull/2312) [`c3734b4`](https://github.com/Frontify/fondue/commit/c3734b44f581f66cc2735a20aa8bb11f4f72f0a8) Thanks [@syeo66](https://github.com/syeo66)! - fix(ColorPickerInput): fix disabled style

### Patch Changes

- [#2316](https://github.com/Frontify/fondue/pull/2316) [`966346e`](https://github.com/Frontify/fondue/commit/966346e60c12238475b677b3c04e3452c8b7161f) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dropdown): add focus ring on keyboard navigation

- Updated dependencies [[`5e7ec6c`](https://github.com/Frontify/fondue/commit/5e7ec6c997fe023ee425b51e6d1a4011bedb40af)]:
  - @frontify/fondue-icons@0.16.0

## 17.1.0

### Minor Changes

- [#2310](https://github.com/Frontify/fondue/pull/2310) [`5a51c2b`](https://github.com/Frontify/fondue/commit/5a51c2b9cdc3ba89fde1e1e1d6ddd0237e105fa2) Thanks [@syeo66](https://github.com/syeo66)! - feat(Badge): implement new component

- [#2304](https://github.com/Frontify/fondue/pull/2304) [`6508be9`](https://github.com/Frontify/fondue/commit/6508be914ee3d6ef737a17f9fc216572374fc06d) Thanks [@syeo66](https://github.com/syeo66)! - feat(Tabs): add 'navigation' variant

- [#2309](https://github.com/Frontify/fondue/pull/2309) [`bd15f73`](https://github.com/Frontify/fondue/commit/bd15f73181b9e10e669244f30de7e8af77bffb10) Thanks [@jprats89](https://github.com/jprats89)! - Add `disabled` property to `ColorPicker.Input`

### Patch Changes

- [#2311](https://github.com/Frontify/fondue/pull/2311) [`070c711`](https://github.com/Frontify/fondue/commit/070c7116c3015b43a0579f4214dba38e73a069e1) Thanks [@syeo66](https://github.com/syeo66)! - fix(Tabs): styles not showing

- [#2306](https://github.com/Frontify/fondue/pull/2306) [`cc96757`](https://github.com/Frontify/fondue/commit/cc9675712f08476ae70dbdb3db5d07e1029324b4) Thanks [@syeo66](https://github.com/syeo66)! - fix(ColorPicker): retain alpha value when changing hex value

- [#2305](https://github.com/Frontify/fondue/pull/2305) [`d5e69a3`](https://github.com/Frontify/fondue/commit/d5e69a36561e79fe516f3ebcd02e4dede930f965) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(Button): add animations

## 17.0.0

### Patch Changes

- [#2303](https://github.com/Frontify/fondue/pull/2303) [`a930cbb`](https://github.com/Frontify/fondue/commit/a930cbb93e99a3acd8c97fc3f2a92718f9efee86) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: enforce the `box-sizing: border-box`

- [#2294](https://github.com/Frontify/fondue/pull/2294) [`96cbb78`](https://github.com/Frontify/fondue/commit/96cbb7802b85fde0f9edf054b542c4470bb954ae) Thanks [@danialdezfouli](https://github.com/danialdezfouli)! - feat: add generic type support to SegmentedControl component

- Updated dependencies [[`ca6ce9c`](https://github.com/Frontify/fondue/commit/ca6ce9cc96d683816c8229c03cc8cd270b216d52)]:
  - @frontify/fondue-tokens@4.2.0
  - @frontify/fondue-icons@0.15.2

## 16.0.5

### Patch Changes

- [#2292](https://github.com/Frontify/fondue/pull/2292) [`9c6a25c`](https://github.com/Frontify/fondue/commit/9c6a25c0d9f4a4fd3eef60ebd7f044fbf6ad2907) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Select`): combobox considers search term when it should not

## 16.0.4

### Patch Changes

- [#2291](https://github.com/Frontify/fondue/pull/2291) [`b21baa6`](https://github.com/Frontify/fondue/commit/b21baa6d88440cff88458aa3f5dfcbdf49a9827c) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: adding missing border box on switch

## 16.0.3

### Patch Changes

- [#2289](https://github.com/Frontify/fondue/pull/2289) [`055ef67`](https://github.com/Frontify/fondue/commit/055ef676bd3a5d01f3243f732b4f80e18bd9085f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies and revert `vite`

- Updated dependencies [[`055ef67`](https://github.com/Frontify/fondue/commit/055ef676bd3a5d01f3243f732b4f80e18bd9085f)]:
  - @frontify/fondue-tokens@4.1.3
  - @frontify/fondue-icons@0.15.2

## 16.0.2

### Patch Changes

- [#2281](https://github.com/Frontify/fondue/pull/2281) [`3333a1d`](https://github.com/Frontify/fondue/commit/3333a1d78f5f70f285f4b717dc594b92c2a86eb1) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix glitch when loading a switch

## 16.0.1

### Patch Changes

- [#2278](https://github.com/Frontify/fondue/pull/2278) [`a2d5f2f`](https://github.com/Frontify/fondue/commit/a2d5f2fb5488e82ea60d5d3a2aadc25401f60ab0) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update deps

- [#2282](https://github.com/Frontify/fondue/pull/2282) [`651052c`](https://github.com/Frontify/fondue/commit/651052c1b3d98737c9d8604577641e511115f399) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Accordion`): incorrect onclick handler element

- [#2280](https://github.com/Frontify/fondue/pull/2280) [`e09266b`](https://github.com/Frontify/fondue/commit/e09266b6a7917372ce8d6e118a549402f0877bfa) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress a11y issues and improve handing of transparency in the ColorPicker Input

- Updated dependencies [[`a2d5f2f`](https://github.com/Frontify/fondue/commit/a2d5f2fb5488e82ea60d5d3a2aadc25401f60ab0)]:
  - @frontify/fondue-tokens@4.1.2
  - @frontify/fondue-icons@0.15.1

## 16.0.0

### Patch Changes

- [#2261](https://github.com/Frontify/fondue/pull/2261) [`b2c5ca7`](https://github.com/Frontify/fondue/commit/b2c5ca7cb78387d47a740675839c8f9b6145ab1e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add customizable viewport collision padding for `Flyout`, `Dropdown`and `Select`

- [#2265](https://github.com/Frontify/fondue/pull/2265) [`79f8e41`](https://github.com/Frontify/fondue/commit/79f8e41807b02d5ff8c4c9e4d3a88ab4a68a0967) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: hide empty dropdown groups

- Updated dependencies [[`1508973`](https://github.com/Frontify/fondue/commit/1508973f3732c60d14b862c391bfdf3f05e71f36)]:
  - @frontify/fondue-icons@0.15.0

## 15.0.1

### Patch Changes

- [#2258](https://github.com/Frontify/fondue/pull/2258) [`56df2b9`](https://github.com/Frontify/fondue/commit/56df2b910ca27e7c895540d340b6e2b51821df1e) Thanks [@syeo66](https://github.com/syeo66)! - fix(Table): make sure focus ring on table is always on top

- [#2260](https://github.com/Frontify/fondue/pull/2260) [`892622f`](https://github.com/Frontify/fondue/commit/892622f39a62523a288ca3d1106a110fed67bdf6) Thanks [@syeo66](https://github.com/syeo66)! - fix(Table): button focus is truncated in header with 'truncate'

- Updated dependencies [[`af436e4`](https://github.com/Frontify/fondue/commit/af436e4404d21ec60c0555addff3bbfc466d484f)]:
  - @frontify/fondue-tokens@4.1.1
  - @frontify/fondue-icons@0.14.0

## 15.0.0

### Patch Changes

- [#2257](https://github.com/Frontify/fondue/pull/2257) [`94ee51c`](https://github.com/Frontify/fondue/commit/94ee51cf1d52e038f5e2b43a68eeaf863f135185) Thanks [@syeo66](https://github.com/syeo66)! - fix(ColorPickerInput): align style with select for consistency

- Updated dependencies [[`666e107`](https://github.com/Frontify/fondue/commit/666e107602211594e4e9c923ffd440e840eefeff), [`b99c161`](https://github.com/Frontify/fondue/commit/b99c16153c21ccba30cc55baca3e1da77e200bd1)]:
  - @frontify/fondue-tokens@4.1.0
  - @frontify/fondue-icons@0.14.0

## 14.3.0

### Minor Changes

- [#2252](https://github.com/Frontify/fondue/pull/2252) [`39c5d20`](https://github.com/Frontify/fondue/commit/39c5d208015ae980531696d3c8c9333fd07f0ee0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow scrolling in `Flyout.Body`

- [#2249](https://github.com/Frontify/fondue/pull/2249) [`492cade`](https://github.com/Frontify/fondue/commit/492cadec3ba144188e8065117235f7d1f20c287b) Thanks [@syeo66](https://github.com/syeo66)! - feat(SegmentedControl): add tooltip capability

### Patch Changes

- [#2251](https://github.com/Frontify/fondue/pull/2251) [`82fbed6`](https://github.com/Frontify/fondue/commit/82fbed6f90fd8a07870472276e7db119c8d78391) Thanks [@syeo66](https://github.com/syeo66)! - fix(Select): adjacent groups are missing a divider line

## 14.2.0

### Minor Changes

- [#2245](https://github.com/Frontify/fondue/pull/2245) [`27b23ee`](https://github.com/Frontify/fondue/commit/27b23ee6efd56eeb38aa38694976b0aa590b37fb) Thanks [@syeo66](https://github.com/syeo66)! - fix(Accordion): add box-sizing border-box

- [#2238](https://github.com/Frontify/fondue/pull/2238) [`24648c8`](https://github.com/Frontify/fondue/commit/24648c8417ddb36f419bc540e01e857a79a091c9) Thanks [@syeo66](https://github.com/syeo66)! - fix(Dialog): dialog height grows too much on safari

## 14.1.0

### Minor Changes

- [#2235](https://github.com/Frontify/fondue/pull/2235) [`a2370c3`](https://github.com/Frontify/fondue/commit/a2370c38f62a7e81ab9e16230768861a97c24f19) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select): Allow Select to display custom items in selection field

- [#2237](https://github.com/Frontify/fondue/pull/2237) [`cb7e784`](https://github.com/Frontify/fondue/commit/cb7e784627cf29a3b395381ac6c8df0e409b0c66) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow for specifying the scrollbarGutter in `ScrollArea`

## 14.0.0

### Minor Changes

- [#2228](https://github.com/Frontify/fondue/pull/2228) [`aad54f2`](https://github.com/Frontify/fondue/commit/aad54f2e88893ed9413cee38edbf795e052b0cac) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add hug-width prop to segmented control

- [#2230](https://github.com/Frontify/fondue/pull/2230) [`4b14436`](https://github.com/Frontify/fondue/commit/4b14436ce69f8ce1a2e9b124107a4940653fbb5d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add customizable triggerOffset to `Flyout`

- [#2231](https://github.com/Frontify/fondue/pull/2231) [`52bc253`](https://github.com/Frontify/fondue/commit/52bc2533d226de278ee9dcbffd586841dffe9cff) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow asChild for ThemeProvider

- [#2219](https://github.com/Frontify/fondue/pull/2219) [`90b6551`](https://github.com/Frontify/fondue/commit/90b655175c2232fda5b87ae31b2bb17f582e99d1) Thanks [@syeo66](https://github.com/syeo66)! - feat(Accordion): add new `Accordion` component

### Patch Changes

- [#2223](https://github.com/Frontify/fondue/pull/2223) [`f88df50`](https://github.com/Frontify/fondue/commit/f88df50506925b4efc7595112e22bb004d0be2b0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: use diatype as primary font

- [#2220](https://github.com/Frontify/fondue/pull/2220) [`68e5995`](https://github.com/Frontify/fondue/commit/68e5995f5e9c994ee0b043584a5fe3319a1d8f10) Thanks [@syeo66](https://github.com/syeo66)! - feat: add border around ColorPickers color swatch

- [#2222](https://github.com/Frontify/fondue/pull/2222) [`40637d8`](https://github.com/Frontify/fondue/commit/40637d85738684a35b8f42cc61f920dcf652974b) Thanks [@syeo66](https://github.com/syeo66)! - feat(Select): add id prop to Select

- [#2230](https://github.com/Frontify/fondue/pull/2230) [`4b14436`](https://github.com/Frontify/fondue/commit/4b14436ce69f8ce1a2e9b124107a4940653fbb5d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improve accordion deprecation comments

- Updated dependencies [[`f88df50`](https://github.com/Frontify/fondue/commit/f88df50506925b4efc7595112e22bb004d0be2b0)]:
  - @frontify/fondue-tokens@4.0.0
  - @frontify/fondue-icons@0.13.1

## 13.0.2

### Patch Changes

- [#2217](https://github.com/Frontify/fondue/pull/2217) [`73cedc9`](https://github.com/Frontify/fondue/commit/73cedc97bb057bcdf12182f5ce7ab104d2992444) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: prevent button text from wrapping

- [#2213](https://github.com/Frontify/fondue/pull/2213) [`a09e65d`](https://github.com/Frontify/fondue/commit/a09e65d7ad3437ea52cfefd3a9ee5902926b366a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: align dropdown and select styles to fondue designs

- [#2211](https://github.com/Frontify/fondue/pull/2211) [`eac1127`](https://github.com/Frontify/fondue/commit/eac1127f08a7de3350e4af39eb66e82ebc6a6c76) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: prevent `LoadingCircle`from being squished

- [#2218](https://github.com/Frontify/fondue/pull/2218) [`42cadc6`](https://github.com/Frontify/fondue/commit/42cadc619b1671739da49e3ea97cda42a6f46f2f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix broken flyout width on mobile

- [#2210](https://github.com/Frontify/fondue/pull/2210) [`cf9524e`](https://github.com/Frontify/fondue/commit/cf9524eb50c72c639d287b9f1efd77a1c927f56c) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`ScrollArea`): missing box-sizing definition

- [#2211](https://github.com/Frontify/fondue/pull/2211) [`eac1127`](https://github.com/Frontify/fondue/commit/eac1127f08a7de3350e4af39eb66e82ebc6a6c76) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress issue with alignement of sorting icons in `Table.HeaderCell`

## 13.0.1

### Patch Changes

- [#2208](https://github.com/Frontify/fondue/pull/2208) [`4057513`](https://github.com/Frontify/fondue/commit/405751323ebb350ef5c7cc05e229ca926de803cb) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`ScrollArea`): add padding options

- [#2207](https://github.com/Frontify/fondue/pull/2207) [`d9cae9c`](https://github.com/Frontify/fondue/commit/d9cae9c1d2540a0572d5fdd20320840a043e43fc) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Dialog`): first input not focused when header contains close button

## 13.0.0

### Minor Changes

- [#2202](https://github.com/Frontify/fondue/pull/2202) [`6dbb300`](https://github.com/Frontify/fondue/commit/6dbb3009e2b1b0b274d19249714e4c5b3ac97fc8) Thanks [@syeo66](https://github.com/syeo66)! - feat(Text): migrate text component

- [#2204](https://github.com/Frontify/fondue/pull/2204) [`752f03b`](https://github.com/Frontify/fondue/commit/752f03bc353aee969d56e6346fbd08372e831b53) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add heading to Dropdown Group

- [#2197](https://github.com/Frontify/fondue/pull/2197) [`969523a`](https://github.com/Frontify/fondue/commit/969523acf6c0823556a160dd4795602de7f9e456) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: Add `LoadingCircle` component

- [#2194](https://github.com/Frontify/fondue/pull/2194) [`7ea17ba`](https://github.com/Frontify/fondue/commit/7ea17ba1a0087a7e18e733e65509bb03d2d1079d) Thanks [@syeo66](https://github.com/syeo66)! - feat(Heading): migrate heading component

- [#2203](https://github.com/Frontify/fondue/pull/2203) [`200384e`](https://github.com/Frontify/fondue/commit/200384e1237e84d33da9fe15a7ab98ac4fe7f855) Thanks [@syeo66](https://github.com/syeo66)! - refactor(Text): remove tag specific props since neither has necessary ones

### Patch Changes

- [#2206](https://github.com/Frontify/fondue/pull/2206) [`cee4391`](https://github.com/Frontify/fondue/commit/cee439106a56089dda74b52e2fa7ef0f354f492a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: define box-sizing for Table Header Cell to avoid overflow

- [#2205](https://github.com/Frontify/fondue/pull/2205) [`8825fcc`](https://github.com/Frontify/fondue/commit/8825fccb2a23bcdd95a426878fd0b924cb881542) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add missing export of `LoadingCircle` component

- [#2197](https://github.com/Frontify/fondue/pull/2197) [`969523a`](https://github.com/Frontify/fondue/commit/969523acf6c0823556a160dd4795602de7f9e456) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: Add loading state for Table Header Cell

- Updated dependencies [[`dec28ee`](https://github.com/Frontify/fondue/commit/dec28eeb5d2a0510bfd0dfa8a513e7e058213728)]:
  - @frontify/fondue-icons@0.13.0

## 12.0.1

### Patch Changes

- [#2193](https://github.com/Frontify/fondue/pull/2193) [`424f46c`](https://github.com/Frontify/fondue/commit/424f46c01f37c17f380c4e39c55d8cd3509267cb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add customizable distance to trigger for `Dropdown`

## 12.0.0

### Minor Changes

- [#2187](https://github.com/Frontify/fondue/pull/2187) [`0901044`](https://github.com/Frontify/fondue/commit/0901044f3a7f655f658cbac63772798b4e8a9df6) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: move ThemeProvider into the components package

### Patch Changes

- Updated dependencies [[`0901044`](https://github.com/Frontify/fondue/commit/0901044f3a7f655f658cbac63772798b4e8a9df6), [`a19a7c6`](https://github.com/Frontify/fondue/commit/a19a7c67a32bf057852ad2779f3543564678b140)]:
  - @frontify/fondue-tokens@3.7.0
  - @frontify/fondue-icons@0.12.0

## 11.0.0

### Minor Changes

- [#2182](https://github.com/Frontify/fondue/pull/2182) [`101b4cd`](https://github.com/Frontify/fondue/commit/101b4cd8b467d9fb731f83698751af6b862e7cb3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add `ThemeProvider` to allow controlling the token theme used

### Patch Changes

- [#2170](https://github.com/Frontify/fondue/pull/2170) [`74cf1f6`](https://github.com/Frontify/fondue/commit/74cf1f63901737bd80694d85cfda02750247c249) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: send `null` in `onSelect` instead of `undefined` (Select) and fix Combobox throwing as well

- [#2179](https://github.com/Frontify/fondue/pull/2179) [`20dabaa`](https://github.com/Frontify/fondue/commit/20dabaa4435326a15382fc8f6e104cf77629c9d0) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Dropdown`): add missing modal prop (and set to false by default)

- [#2172](https://github.com/Frontify/fondue/pull/2172) [`75be3e2`](https://github.com/Frontify/fondue/commit/75be3e2014bae4f4c6eafde608ecf322ce5fc576) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `side` to Select component

- [#2174](https://github.com/Frontify/fondue/pull/2174) [`a1eb58f`](https://github.com/Frontify/fondue/commit/a1eb58f3c064df8ce4a80c214573a588961826b5) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: pass `ref` everywhere we use `forwardRef` to avoid warnings

- [#2178](https://github.com/Frontify/fondue/pull/2178) [`425d2f1`](https://github.com/Frontify/fondue/commit/425d2f1ca418a0b7a1e3206e35ee8b176fd7144e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update Sass notation for breaking changes in next version

- [#2173](https://github.com/Frontify/fondue/pull/2173) [`964730a`](https://github.com/Frontify/fondue/commit/964730a56068d04dadc237a619070d9584a4b94b) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: prevent `hugWidth` from being spread on the `button`

- [#2177](https://github.com/Frontify/fondue/pull/2177) [`1a34562`](https://github.com/Frontify/fondue/commit/1a34562cd30c6c317d147c29ef52d90094d19f12) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [#2183](https://github.com/Frontify/fondue/pull/2183) [`8064e0b`](https://github.com/Frontify/fondue/commit/8064e0bc2c39602b76c318b6018232c34491d23e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Dialog`): dialog content not expanding to max width value

- Updated dependencies [[`101b4cd`](https://github.com/Frontify/fondue/commit/101b4cd8b467d9fb731f83698751af6b862e7cb3), [`1a34562`](https://github.com/Frontify/fondue/commit/1a34562cd30c6c317d147c29ef52d90094d19f12), [`a9cf31d`](https://github.com/Frontify/fondue/commit/a9cf31da8d374525e69f01eec5340d8114669795)]:
  - @frontify/fondue-tokens@3.6.0
  - @frontify/fondue-icons@0.12.0

## 10.0.1

### Patch Changes

- [#2166](https://github.com/Frontify/fondue/pull/2166) [`8616752`](https://github.com/Frontify/fondue/commit/86167527bdb24aed9751f05bc156d23bef350896) Thanks [@danialdezfouli](https://github.com/danialdezfouli)! - feat(`Tooltip`): add button type property to prevent form submission

- [#2164](https://github.com/Frontify/fondue/pull/2164) [`52d65e4`](https://github.com/Frontify/fondue/commit/52d65e45833216fd2bcca1a5645dd2c2427f7f2e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - refactor(`Dropdown`): update shadow

- [#2169](https://github.com/Frontify/fondue/pull/2169) [`8dafc15`](https://github.com/Frontify/fondue/commit/8dafc150b9ca1c8ec50f1cbdd5ed7398bfb1a01d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: catch null value in the `onSelect` callback for the Select component

- [#2168](https://github.com/Frontify/fondue/pull/2168) [`57d7a63`](https://github.com/Frontify/fondue/commit/57d7a632472ba2afe937a643cac5181788523640) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(Dropdown): enforce compact paddings

## 10.0.0

### Patch Changes

- [#2162](https://github.com/Frontify/fondue/pull/2162) [`010074e`](https://github.com/Frontify/fondue/commit/010074e061936bcf0f37d4c7eefa1bdedf6492a5) Thanks [@syeo66](https://github.com/syeo66)! - fix(ColorPicker): allow empty alpha field

- [#2156](https://github.com/Frontify/fondue/pull/2156) [`76b51be`](https://github.com/Frontify/fondue/commit/76b51bec899b28104fc632f2b8bc9f5448e0ed23) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Table`): add font size options

- [#2159](https://github.com/Frontify/fondue/pull/2159) [`f7b8b6b`](https://github.com/Frontify/fondue/commit/f7b8b6b5f9db37952c3740be0f37e0343441888b) Thanks [@syeo66](https://github.com/syeo66)! - fix: make ColorPicker inputs responsive based on container size

- [#2161](https://github.com/Frontify/fondue/pull/2161) [`2736fe4`](https://github.com/Frontify/fondue/commit/2736fe4a39a2c96eb25b62f5122f522ce77599e8) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Dropdown`): add shadow and rounded option

- Updated dependencies [[`596c352`](https://github.com/Frontify/fondue/commit/596c352705547e0fe27c2b9e1b2f5079305eb776)]:
  - @frontify/fondue-icons@0.11.0

## 9.0.0

### Patch Changes

- [#2145](https://github.com/Frontify/fondue/pull/2145) [`85c0267`](https://github.com/Frontify/fondue/commit/85c0267c36f3aa27d35a5a0ada69c455b1e3e786) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Dialog`): missing granular padding control

- [#2150](https://github.com/Frontify/fondue/pull/2150) [`06e1fc6`](https://github.com/Frontify/fondue/commit/06e1fc61792e2de22299a276124be1987c10d026) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: adding margin to TextInput's success/error icon if no decorator on the right

- [#2146](https://github.com/Frontify/fondue/pull/2146) [`4b98a55`](https://github.com/Frontify/fondue/commit/4b98a5568c9e1ce4b962dd91d8646f71124603ed) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Tabs`): add padding control

- [#2151](https://github.com/Frontify/fondue/pull/2151) [`f2188a0`](https://github.com/Frontify/fondue/commit/f2188a0a248edb08a1e0420eeebc09817dc6a594) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: remove hover state when switch is disabled and toggled

- Updated dependencies [[`ead020f`](https://github.com/Frontify/fondue/commit/ead020fcf3e7762f4b654230389961844f685da1)]:
  - @frontify/fondue-icons@0.10.0

## 8.0.2

### Patch Changes

- [#2141](https://github.com/Frontify/fondue/pull/2141) [`f51cfdb`](https://github.com/Frontify/fondue/commit/f51cfdb1ef521f01c59b562b72bec81e314a9034) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Button`): add form prop

- [#2140](https://github.com/Frontify/fondue/pull/2140) [`0a9f684`](https://github.com/Frontify/fondue/commit/0a9f6841238fc56450ad33e0fa04e4a0b0f68f61) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: explicitly specify button type

- [#2144](https://github.com/Frontify/fondue/pull/2144) [`dd3305a`](https://github.com/Frontify/fondue/commit/dd3305a3f7d2b61cd1d4f96a437f71c13cf78637) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: align dropdown colors with design

- [#2139](https://github.com/Frontify/fondue/pull/2139) [`474bd89`](https://github.com/Frontify/fondue/commit/474bd89402cfb8a0fb57c0997f3035d86114f723) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: improve focus outline for flyout

- [#2143](https://github.com/Frontify/fondue/pull/2143) [`0068c39`](https://github.com/Frontify/fondue/commit/0068c39c30dcd9eef9e9f0f30f21c4428cbc8a53) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Button`): buttons within table cells are overflowing container

## 8.0.1

### Patch Changes

- [#2138](https://github.com/Frontify/fondue/pull/2138) [`bddcdab`](https://github.com/Frontify/fondue/commit/bddcdabe534b2dad963471ab1383200dac0ce900) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: simplify height calculation for `Dropdown`, `Flyout` and `Select`

- [#2134](https://github.com/Frontify/fondue/pull/2134) [`82fa1b4`](https://github.com/Frontify/fondue/commit/82fa1b437a3d81c9fb55f926bc759c5f63905ccb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix issue aligning content in table cells when sorting was available

- [#2134](https://github.com/Frontify/fondue/pull/2134) [`82fa1b4`](https://github.com/Frontify/fondue/commit/82fa1b437a3d81c9fb55f926bc759c5f63905ccb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix issue where a second focus outline appeared on firefox

## 8.0.0

### Patch Changes

- [#2130](https://github.com/Frontify/fondue/pull/2130) [`9e12e3f`](https://github.com/Frontify/fondue/commit/9e12e3f55c4076de574e0ad27dc1f7fa84c46655) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Flyout`): overlay does not cover page content (mobile)

- [#2132](https://github.com/Frontify/fondue/pull/2132) [`25211f7`](https://github.com/Frontify/fondue/commit/25211f7554b09e63cd9f2818169483671e257b00) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: support size tokens in layout components

- Updated dependencies [[`17c9f47`](https://github.com/Frontify/fondue/commit/17c9f47e02782391bb29efb870dc1c21ad4b0af0)]:
  - @frontify/fondue-icons@0.9.0

## 7.0.1

### Patch Changes

- [#2125](https://github.com/Frontify/fondue/pull/2125) [`c67fbf6`](https://github.com/Frontify/fondue/commit/c67fbf6bd2f87376b89fa26ebcdca7d46601e2ad) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: allow for passing a link as the dropdown item

- [#2126](https://github.com/Frontify/fondue/pull/2126) [`004d08d`](https://github.com/Frontify/fondue/commit/004d08d56ea875033d0285f9ad8bf97888c7942d) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`LayoutComponents`): add forwardRef

- [#2128](https://github.com/Frontify/fondue/pull/2128) [`194ec41`](https://github.com/Frontify/fondue/commit/194ec41101afa4099a212251973b595d88c72df9) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Flyout`): enable trigger positioning for mobile viewports

- [#2125](https://github.com/Frontify/fondue/pull/2125) [`c67fbf6`](https://github.com/Frontify/fondue/commit/c67fbf6bd2f87376b89fa26ebcdca7d46601e2ad) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add option to prevent focusing the trigger on close

- [#2124](https://github.com/Frontify/fondue/pull/2124) [`6f04830`](https://github.com/Frontify/fondue/commit/6f0483024ed41b6745beeb82ee00039c2ba947cb) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - refactor: add tests to useTextTruncation hook

## 7.0.0

### Patch Changes

- [#2121](https://github.com/Frontify/fondue/pull/2121) [`7a0994a`](https://github.com/Frontify/fondue/commit/7a0994a0168c848d02cd40ca8fb85df5ff88c4bb) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Navigation`): header cell not hoverable unless interactible

- Updated dependencies [[`871ced0`](https://github.com/Frontify/fondue/commit/871ced040402f79db43cd72b948e4acb85be8aa3)]:
  - @frontify/fondue-icons@0.8.0

## 6.0.0

### Patch Changes

- Updated dependencies [[`a60445e`](https://github.com/Frontify/fondue/commit/a60445e3cfc5fa8d2a9bd9bb13435e4b9295b624)]:
  - @frontify/fondue-icons@0.7.0

## 5.1.3

### Patch Changes

- [#2116](https://github.com/Frontify/fondue/pull/2116) [`8889a65`](https://github.com/Frontify/fondue/commit/8889a65decd61fc58bca78f0b89cc5b7da353a2d) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Table`): missing export

## 5.1.2

### Patch Changes

- [#2113](https://github.com/Frontify/fondue/pull/2113) [`6bb8d86`](https://github.com/Frontify/fondue/commit/6bb8d8601c6e43d76d90d1d136d3f4d30eb0e889) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: a11y fixes for color picker input

- [#2112](https://github.com/Frontify/fondue/pull/2112) [`013f14e`](https://github.com/Frontify/fondue/commit/013f14e6da0493c10b0e82abe2741b9d921a8b73) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Triggers`): nesting triggers causes one of them to not work

## 5.1.1

### Patch Changes

- [#2109](https://github.com/Frontify/fondue/pull/2109) [`21f2d80`](https://github.com/Frontify/fondue/commit/21f2d807de4512f70c9a0b7e41b906e9fc5505c5) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: don't spread customization props alongside aria in layout components

- [#2110](https://github.com/Frontify/fondue/pull/2110) [`a8fd119`](https://github.com/Frontify/fondue/commit/a8fd119ab90dba998aeef62f51fed855448529b8) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Tabs`): web app overriding triggerListWrapper box sizing

## 5.1.0

### Minor Changes

- [#2104](https://github.com/Frontify/fondue/pull/2104) [`153fa39`](https://github.com/Frontify/fondue/commit/153fa396837f3f83f88d2b77494682b29e02049f) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Table`): refactor table component

### Patch Changes

- [#2101](https://github.com/Frontify/fondue/pull/2101) [`83aaade`](https://github.com/Frontify/fondue/commit/83aaade99bb6f8e32377322d5515e71933446c4f) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - refactor(`Button`): remove borders

- [#2107](https://github.com/Frontify/fondue/pull/2107) [`16311cf`](https://github.com/Frontify/fondue/commit/16311cf29228cfedeb2fe978bcc5d9a5992fded5) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add missing box sizing css rule for `Tabs` Component

- [#2108](https://github.com/Frontify/fondue/pull/2108) [`5b7d662`](https://github.com/Frontify/fondue/commit/5b7d66283360517446f121bcc735da7cd3ebd0b4) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: align dropdown styles with figma design

- [#2102](https://github.com/Frontify/fondue/pull/2102) [`d89a825`](https://github.com/Frontify/fondue/commit/d89a825b82343908f2c9b8829bffb1e23359d9ce) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`TextInput`): update focus and blur callback event types

## 5.0.0

### Minor Changes

- [#2090](https://github.com/Frontify/fondue/pull/2090) [`23b2020`](https://github.com/Frontify/fondue/commit/23b20208773dfe813711ddeed7c84ee91f7bb813) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: deprcated old components

### Patch Changes

- Updated dependencies [[`f4be8c1`](https://github.com/Frontify/fondue/commit/f4be8c152f50063e0bb8eaf9e4efc4b47acb05af)]:
  - @frontify/fondue-icons@0.6.0

## 4.0.2

### Patch Changes

- [#2085](https://github.com/Frontify/fondue/pull/2085) [`7c39542`](https://github.com/Frontify/fondue/commit/7c39542df14f8c3cb3db82197f1405504caf9dfa) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

- [#2087](https://github.com/Frontify/fondue/pull/2087) [`bdfc6cc`](https://github.com/Frontify/fondue/commit/bdfc6cc3908bcff2f9bbf891c1b60965d11183cd) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Dropdown`): missing styling for sub items and padding on submenu

- [#2082](https://github.com/Frontify/fondue/pull/2082) [`138ef87`](https://github.com/Frontify/fondue/commit/138ef871198dc6ab936c638d764dbc378fb7bacc) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Flyout`): add width prop

- [#2089](https://github.com/Frontify/fondue/pull/2089) [`064db3d`](https://github.com/Frontify/fondue/commit/064db3d1e4bdb9a2df2516bd618c2488eb554223) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update more deps

- [#2088](https://github.com/Frontify/fondue/pull/2088) [`a7784ec`](https://github.com/Frontify/fondue/commit/a7784ec8427810c76bf23756b6f759785e88b9e8) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`Tooltip`): text without spaces overflowing tooltip

- [#2084](https://github.com/Frontify/fondue/pull/2084) [`cae3bdd`](https://github.com/Frontify/fondue/commit/cae3bdd838a63e487e44c3b9fef2df2a9bfd19c8) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix(`ScrollArea`): content overflowing container

- [#2081](https://github.com/Frontify/fondue/pull/2081) [`4da753b`](https://github.com/Frontify/fondue/commit/4da753bd86eeaac876c5687dd8b68e6608410a9a) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`Flyout`): add rounded and shadow options

- [#2086](https://github.com/Frontify/fondue/pull/2086) [`003691f`](https://github.com/Frontify/fondue/commit/003691fee37e370de9ef71b95e4f0ffc66001e2b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress height issue and remove log

- Updated dependencies [[`7c39542`](https://github.com/Frontify/fondue/commit/7c39542df14f8c3cb3db82197f1405504caf9dfa), [`064db3d`](https://github.com/Frontify/fondue/commit/064db3d1e4bdb9a2df2516bd618c2488eb554223)]:
  - @frontify/fondue-tokens@3.5.8
  - @frontify/fondue-icons@0.5.1

## 4.0.1

### Patch Changes

- [#2077](https://github.com/Frontify/fondue/pull/2077) [`bcb3602`](https://github.com/Frontify/fondue/commit/bcb3602f3603c16e7d78e570e7e441ed56d8bc0c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: refactor Tabs Component

- [#2078](https://github.com/Frontify/fondue/pull/2078) [`755dc52`](https://github.com/Frontify/fondue/commit/755dc5221af955425e288fc7588da2494d40f75c) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat(`DropdownItem´): add ability to control item height and padding:

## 4.0.0

### Patch Changes

- [#2073](https://github.com/Frontify/fondue/pull/2073) [`48425da`](https://github.com/Frontify/fondue/commit/48425da83b0f66ac664de50952fd7beacbaf78b1) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: expose ColorPicker.Input id

- [#2065](https://github.com/Frontify/fondue/pull/2065) [`c0c4b59`](https://github.com/Frontify/fondue/commit/c0c4b59649762678ee4fdc6841c28eee3a2f93cb) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: expose asChild prop on trigger components

- [#2070](https://github.com/Frontify/fondue/pull/2070) [`a5fb47a`](https://github.com/Frontify/fondue/commit/a5fb47a3120c464bf5c342bd2dfd0449ff057033) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adressed overflow issues on `Select` and `Dropdown`

- [#2074](https://github.com/Frontify/fondue/pull/2074) [`df31cd3`](https://github.com/Frontify/fondue/commit/df31cd3cb9cefc8c2a4c17df622dc6fd00093630) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: add specific box sizing definition

- [#2075](https://github.com/Frontify/fondue/pull/2075) [`619b67e`](https://github.com/Frontify/fondue/commit/619b67e4f94eb1eac43d5d6dfb52861e9644631a) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add ability to hide borders on `Dialog` component

- [#2069](https://github.com/Frontify/fondue/pull/2069) [`3152ee5`](https://github.com/Frontify/fondue/commit/3152ee575b3286b43d64c9541660ded3f8efc083) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix missing group dividers when dropdown only contains groups

- Updated dependencies [[`24d6c3e`](https://github.com/Frontify/fondue/commit/24d6c3e4b2cc04f25d20f579e5e69140d9523e7c), [`a76912c`](https://github.com/Frontify/fondue/commit/a76912c7568408643f92cb8d36dc00a8e8629062)]:
  - @frontify/fondue-icons@0.5.0

## 3.3.6

### Patch Changes

- Updated dependencies [[`31e06eb`](https://github.com/Frontify/fondue/commit/31e06ebf538762c66507ffe1b3daf9da5388a360)]:
  - @frontify/fondue-icons@0.4.3

## 3.3.5

### Patch Changes

- [#2063](https://github.com/Frontify/fondue/pull/2063) [`4359fc8`](https://github.com/Frontify/fondue/commit/4359fc8756527db48dc88ff6d690ac3c24d842f5) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - Revert "fix: tooltip data-state conflicts with other components"

## 3.3.4

### Patch Changes

- [#2052](https://github.com/Frontify/fondue/pull/2052) [`6f7840d`](https://github.com/Frontify/fondue/commit/6f7840db1e2ac779c8e5eb4b72edbdf0c30811b1) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: dialog overflowing bottom of viewport in mobile

- [#2056](https://github.com/Frontify/fondue/pull/2056) [`b13ee96`](https://github.com/Frontify/fondue/commit/b13ee96a5e734ad99ab59114ba16ceec4e28fb6e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: tooltip data-state conflicts with other components

- [#2053](https://github.com/Frontify/fondue/pull/2053) [`7593ce4`](https://github.com/Frontify/fondue/commit/7593ce48adeaf903dec853ef3ceeb31f8bd3e203) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: add full width wrapper in the header to allow more content like a `Button` in the header.

## 3.3.3

### Patch Changes

- [#2049](https://github.com/Frontify/fondue/pull/2049) [`28390ac`](https://github.com/Frontify/fondue/commit/28390ac22ffea343b28becab23cc36aeda3099fb) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: align select and dropdown styles with design

- [#2051](https://github.com/Frontify/fondue/pull/2051) [`105ba35`](https://github.com/Frontify/fondue/commit/105ba353ecda5dfb9766f52ecce19536f4fc023c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix non modal dialog not visible

## 3.3.2

### Patch Changes

- [#2048](https://github.com/Frontify/fondue/pull/2048) [`ce81add`](https://github.com/Frontify/fondue/commit/ce81adde64525df6bb74cdb04e5e6f58087f414e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: prevent global box sizing normalization from overriding fondue spacings

## 3.3.1

### Patch Changes

- [#2038](https://github.com/Frontify/fondue/pull/2038) [`fa32794`](https://github.com/Frontify/fondue/commit/fa32794bb0c11466a4b3195c88d1722685b54bc6) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: dialog missing spacing when shrunk by viewport

## 3.3.0

### Minor Changes

- [#2034](https://github.com/Frontify/fondue/pull/2034) [`29739b5`](https://github.com/Frontify/fondue/commit/29739b560ad615f04e0a89a13bdeebe9f6af3339) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add scroll area component

### Patch Changes

- [#2016](https://github.com/Frontify/fondue/pull/2016) [`4084841`](https://github.com/Frontify/fondue/commit/4084841b90d79973f11c6a040d5e1379ec64450a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add handling for autofocus in flyout

- [#2035](https://github.com/Frontify/fondue/pull/2035) [`f303003`](https://github.com/Frontify/fondue/commit/f303003b9335a1f09483c41b7bfe629d76c91725) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: prevent dialog autofocus on click

- [#2031](https://github.com/Frontify/fondue/pull/2031) [`57e6ffb`](https://github.com/Frontify/fondue/commit/57e6ffb96e1dc9532dbf04f7853ea28ac74cb92b) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: tooltip/flyout appearance in dialog

- [#2033](https://github.com/Frontify/fondue/pull/2033) [`48a6604`](https://github.com/Frontify/fondue/commit/48a660495177a065126c7ab1d700175cc7104961) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [#2030](https://github.com/Frontify/fondue/pull/2030) [`42970a7`](https://github.com/Frontify/fondue/commit/42970a78e60aff2b934c0011032ec29a38284584) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add tests for layout components inheritance prevention

- [#2036](https://github.com/Frontify/fondue/pull/2036) [`93a3d5d`](https://github.com/Frontify/fondue/commit/93a3d5db60be4804586aeb40559f249ec5a5a613) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add no padding option to flyout

- [#2037](https://github.com/Frontify/fondue/pull/2037) [`d5d9779`](https://github.com/Frontify/fondue/commit/d5d9779a436b6be1a2b75f31fdf015f03f201947) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add spacing options to dialog

- Updated dependencies [[`48a6604`](https://github.com/Frontify/fondue/commit/48a660495177a065126c7ab1d700175cc7104961)]:
  - @frontify/fondue-tokens@3.5.7
  - @frontify/fondue-icons@0.4.2

## 3.2.1

### Patch Changes

- [#2028](https://github.com/Frontify/fondue/pull/2028) [`b773556`](https://github.com/Frontify/fondue/commit/b77355620a964b95e9d101a7950483e062f7cef0) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: layout components css variable unwanted inheritance

- [#2022](https://github.com/Frontify/fondue/pull/2022) [`3db4385`](https://github.com/Frontify/fondue/commit/3db4385c2e3f92f2cd4cce12d3d6c8abaad4b326) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

- [#2029](https://github.com/Frontify/fondue/pull/2029) [`5d09e39`](https://github.com/Frontify/fondue/commit/5d09e391e0a942a7911bfe836800d82fdcd600db) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: prevent box-sizing override from normalization scripts in web app

- Updated dependencies [[`3db4385`](https://github.com/Frontify/fondue/commit/3db4385c2e3f92f2cd4cce12d3d6c8abaad4b326)]:
  - @frontify/fondue-tokens@3.5.6
  - @frontify/fondue-icons@0.4.1

## 3.2.0

### Minor Changes

- [#2011](https://github.com/Frontify/fondue/pull/2011) [`00ff0b8`](https://github.com/Frontify/fondue/commit/00ff0b8e33664642a3bf0a0ffdde0c78d1af6e79) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - refactor: styles of segmented controls to SCSS

- [#2017](https://github.com/Frontify/fondue/pull/2017) [`aa60625`](https://github.com/Frontify/fondue/commit/aa606256df39fc33be775bf23082bcc943642b97) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - refactor: tooltip styles from Tailwind to SCSS

- [#2000](https://github.com/Frontify/fondue/pull/2000) [`2c023f2`](https://github.com/Frontify/fondue/commit/2c023f2d17c2340985c07ea13f2256bd38c6727c) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add error status, success status and focus border to select/combobox input and margins to content. Remove border from input on keyboard navigation (outline only)

- [#2021](https://github.com/Frontify/fondue/pull/2021) [`3968380`](https://github.com/Frontify/fondue/commit/39683801b626306b5001503a8625f2861362cf63) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add flyout spacing option "tight"

- [#2015](https://github.com/Frontify/fondue/pull/2015) [`3db8329`](https://github.com/Frontify/fondue/commit/3db8329558944fcc1363995ad8d35f4ba437409d) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - refactor: flyout styles from Tailwind to SCSS

### Patch Changes

- [#2006](https://github.com/Frontify/fondue/pull/2006) [`38c5911`](https://github.com/Frontify/fondue/commit/38c5911b8030333f9c5eb6ed96280cebb91c415d) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: reset combobox if no option selected (onblur)

- [#2018](https://github.com/Frontify/fondue/pull/2018) [`f775988`](https://github.com/Frontify/fondue/commit/f775988d17d59ecad92ffaf876e45650d62ea50e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: outline styles not displaying properly

- [#2003](https://github.com/Frontify/fondue/pull/2003) [`526da81`](https://github.com/Frontify/fondue/commit/526da81ba53f6fcf3bd853f46938abb4973561b6) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add migration guide for select component

- [#2012](https://github.com/Frontify/fondue/pull/2012) [`af112ab`](https://github.com/Frontify/fondue/commit/af112abea2f44dc946fc9cbe96d7b08f1da7a469) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - refactor: normalize root styling names

- [#2020](https://github.com/Frontify/fondue/pull/2020) [`bd6a3df`](https://github.com/Frontify/fondue/commit/bd6a3df99dab5391cb5ec7ff9e5f9fbba5a3a462) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: add missing exports

- [#2014](https://github.com/Frontify/fondue/pull/2014) [`3aa54a6`](https://github.com/Frontify/fondue/commit/3aa54a63279509d8432e95c8b319ef77ea919917) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add missing color picker export

- [#2009](https://github.com/Frontify/fondue/pull/2009) [`c8fee79`](https://github.com/Frontify/fondue/commit/c8fee79a0ad9602cf0cb2e97002f6b44359e4a15) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: prevent outline style duplication (input and select)

- [#2010](https://github.com/Frontify/fondue/pull/2010) [`8172ebf`](https://github.com/Frontify/fondue/commit/8172ebfee0299a91b85cc8ee8b396c6d2d3c3f2c) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: add flyout max height to prevent viewport overflows

## 3.1.0

### Minor Changes

- [#1995](https://github.com/Frontify/fondue/pull/1995) [`58981d6`](https://github.com/Frontify/fondue/commit/58981d66a23f4fe584daf2e9ddf3762e7dab610e) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: improve outline styles

### Patch Changes

- [#1988](https://github.com/Frontify/fondue/pull/1988) [`5afbdb9`](https://github.com/Frontify/fondue/commit/5afbdb97d5c601663bf338cd6ea09e367a41ec4f) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: select not scrollable when overflowing viewport height

- [#1996](https://github.com/Frontify/fondue/pull/1996) [`5be7b57`](https://github.com/Frontify/fondue/commit/5be7b573c8d36167deacc3d2aa6695363fc13dfd) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: select & dropdown item flicker

- [#1998](https://github.com/Frontify/fondue/pull/1998) [`285115d`](https://github.com/Frontify/fondue/commit/285115d42a388117edfa10c809d97e4336c83aa6) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add migration guide to `Dropdown` component

- [#2004](https://github.com/Frontify/fondue/pull/2004) [`ff226c3`](https://github.com/Frontify/fondue/commit/ff226c3960111629afa0ad3f5c446d1673958ebd) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: add missing `side` property to `Dropdown`

- [#1956](https://github.com/Frontify/fondue/pull/1956) [`d5998fe`](https://github.com/Frontify/fondue/commit/d5998fe72001114a1a412d3cf660cc514e944908) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add `slider` component

- Updated dependencies [[`0c43841`](https://github.com/Frontify/fondue/commit/0c43841f4d3244fccdf4beb5cd5daa16841f61a8)]:
  - @frontify/fondue-tokens@3.5.5
  - @frontify/fondue-icons@0.4.0

## 3.0.3

### Patch Changes

- [#1983](https://github.com/Frontify/fondue/pull/1983) [`254915c`](https://github.com/Frontify/fondue/commit/254915cf9713f2df5f006276c74d2e4af9305e2b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove focus outline on hover inside dropdown

- [#1973](https://github.com/Frontify/fondue/pull/1973) [`caf74c2`](https://github.com/Frontify/fondue/commit/caf74c2b441d72a2132af490e7c2044d089467c1) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: refactored color picker

- [#1990](https://github.com/Frontify/fondue/pull/1990) [`4ee57a9`](https://github.com/Frontify/fondue/commit/4ee57a97a0dc571f100709d11ce1ba2662a4d42b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: combobox options filtering

## 3.0.2

### Patch Changes

- [#1986](https://github.com/Frontify/fondue/pull/1986) [`03e2544`](https://github.com/Frontify/fondue/commit/03e25441fcdbf1d828376ff64297bea867dfc1ad) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: replace missing style prop

## 3.0.1

### Patch Changes

- [#1984](https://github.com/Frontify/fondue/pull/1984) [`f3f3578`](https://github.com/Frontify/fondue/commit/f3f3578982377d73090e9bdfd86a3b49b0d80c86) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: button styles not applying properly

## 3.0.0

### Minor Changes

- [#1962](https://github.com/Frontify/fondue/pull/1962) [`14c9529`](https://github.com/Frontify/fondue/commit/14c95291b80e9e9cf0b47e924a726684cdf258e1) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - feat: add `Switch` component

### Patch Changes

- [#1964](https://github.com/Frontify/fondue/pull/1964) [`4be6013`](https://github.com/Frontify/fondue/commit/4be60139c9b896246801e272ce9369f4e8513ce2) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: change prop name "style" to "variant"

- [#1981](https://github.com/Frontify/fondue/pull/1981) [`4ee538e`](https://github.com/Frontify/fondue/commit/4ee538eda3cce00b1cff4a9dc75f82a2a4762a89) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: sass deprecation warning

- Updated dependencies [[`4fee458`](https://github.com/Frontify/fondue/commit/4fee458a540102197f7cc5bc9079198b8ac656e2)]:
  - @frontify/fondue-icons@0.4.0

## 2.0.0

### Minor Changes

- [#1966](https://github.com/Frontify/fondue/pull/1966) [`74b5db0`](https://github.com/Frontify/fondue/commit/74b5db0bcf372eda40c0bc6cfa543c1f647cd35a) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update blue color

- [#1970](https://github.com/Frontify/fondue/pull/1970) [`c502760`](https://github.com/Frontify/fondue/commit/c5027602c21c0c5a0861879b9d0896e7f5627a5f) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - fix: remove empty aria-labelledby from `accordion`, add aria-hidden to `icons`

### Patch Changes

- [#1968](https://github.com/Frontify/fondue/pull/1968) [`032dfff`](https://github.com/Frontify/fondue/commit/032dfffb1b7eed0dafbb6e12f7aa16a74f34b2a6) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`c502760`](https://github.com/Frontify/fondue/commit/c5027602c21c0c5a0861879b9d0896e7f5627a5f), [`032dfff`](https://github.com/Frontify/fondue/commit/032dfffb1b7eed0dafbb6e12f7aa16a74f34b2a6)]:
  - @frontify/fondue-icons@0.3.0
  - @frontify/fondue-tokens@3.5.4

## 1.5.4

### Patch Changes

- [#1953](https://github.com/Frontify/fondue/pull/1953) [`a0114a3`](https://github.com/Frontify/fondue/commit/a0114a3c215b8ebfcc36320ebd1921c2f5994a7a) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - bugfix: prevent firefox from overriding outline class with global pseudo class def

- [#1957](https://github.com/Frontify/fondue/pull/1957) [`6e96909`](https://github.com/Frontify/fondue/commit/6e96909c6dd8626b567372da6b0051f1b17e736a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [#1945](https://github.com/Frontify/fondue/pull/1945) [`b740c19`](https://github.com/Frontify/fondue/commit/b740c19143bca8e5e7e2b8e7b490f2094fab50ba) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: reorder props to allow `onPress` when used as tooltip trigger

- Updated dependencies [[`6e96909`](https://github.com/Frontify/fondue/commit/6e96909c6dd8626b567372da6b0051f1b17e736a)]:
  - @frontify/fondue-tokens@3.5.3
  - @frontify/fondue-icons@0.2.5

## 1.5.3

### Patch Changes

- Updated dependencies [[`077dfdc`](https://github.com/Frontify/fondue/commit/077dfdcb08e3efaa281d80df8e1e7005b2051384)]:
  - @frontify/fondue-icons@0.2.4

## 1.5.2

### Patch Changes

- Updated dependencies [[`8e9e866`](https://github.com/Frontify/fondue/commit/8e9e866a908f3ee8996c985b8a20ed4a77d31cf4)]:
  - @frontify/fondue-icons@0.2.3

## 1.5.1

### Patch Changes

- [#1931](https://github.com/Frontify/fondue/pull/1931) [`25cad76`](https://github.com/Frontify/fondue/commit/25cad76fd22a0e716842c4abfdcaf62ffab6502b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add missing prop `showCloseButton`

## 1.5.0

### Minor Changes

- [#1900](https://github.com/Frontify/fondue/pull/1900) [`7c1effa`](https://github.com/Frontify/fondue/commit/7c1effacc785c0473cb3c54c1f8ee5315be418e3) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Box` component

- [#1900](https://github.com/Frontify/fondue/pull/1900) [`7c1effa`](https://github.com/Frontify/fondue/commit/7c1effacc785c0473cb3c54c1f8ee5315be418e3) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Section` component

- [#1900](https://github.com/Frontify/fondue/pull/1900) [`7c1effa`](https://github.com/Frontify/fondue/commit/7c1effacc785c0473cb3c54c1f8ee5315be418e3) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Flex` component

- [#1900](https://github.com/Frontify/fondue/pull/1900) [`7c1effa`](https://github.com/Frontify/fondue/commit/7c1effacc785c0473cb3c54c1f8ee5315be418e3) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Grid` component

### Patch Changes

- [#1922](https://github.com/Frontify/fondue/pull/1922) [`3690a68`](https://github.com/Frontify/fondue/commit/3690a6830f220aeb0216c3aa3c5ab6ddfb4520cf) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: bump dependencies

- Updated dependencies [[`3690a68`](https://github.com/Frontify/fondue/commit/3690a6830f220aeb0216c3aa3c5ab6ddfb4520cf)]:
  - @frontify/fondue-tokens@3.5.2
  - @frontify/fondue-icons@0.2.2

## 1.4.0

### Minor Changes

- [#1915](https://github.com/Frontify/fondue/pull/1915) [`2289e2d`](https://github.com/Frontify/fondue/commit/2289e2dbd9019412bdbd2ce50a4fc96d14fa3a1c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add new dropdown component

- [#1920](https://github.com/Frontify/fondue/pull/1920) [`8ff132f`](https://github.com/Frontify/fondue/commit/8ff132fd1bb3f89a1919d609bf4d44b1fde7026d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add ability to control the `Tooltip` externally

- [#1919](https://github.com/Frontify/fondue/pull/1919) [`639a96b`](https://github.com/Frontify/fondue/commit/639a96bbde41fb52d847ca5eecf117d2186c5a75) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add option to position dialog at the top of the screen

### Patch Changes

- [#1904](https://github.com/Frontify/fondue/pull/1904) [`60a86e8`](https://github.com/Frontify/fondue/commit/60a86e8d097ed12b1e93f07278b54c36488a8ee8) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add select component

- [#1906](https://github.com/Frontify/fondue/pull/1906) [`958b5ad`](https://github.com/Frontify/fondue/commit/958b5adb7b11dbde85d09fdd7a0c12c61beb60a7) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: migrate dialog to use scss

## 1.3.5

### Patch Changes

- [#1901](https://github.com/Frontify/fondue/pull/1901) [`7eb073a`](https://github.com/Frontify/fondue/commit/7eb073ad066132b7dd76ec64dd182b46b4ca7580) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: prevent Button from submitting by default

## 1.3.4

### Patch Changes

- [#1897](https://github.com/Frontify/fondue/pull/1897) [`84623eb`](https://github.com/Frontify/fondue/commit/84623eb4e89bbd2781e1cf7df857aafdd9bb3003) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: remove double quote breaking tests

## 1.3.3

### Patch Changes

- [#1894](https://github.com/Frontify/fondue/pull/1894) [`d37842c`](https://github.com/Frontify/fondue/commit/d37842c1cc4689265588c5612261f2447f63535b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fixes styling issues on the dialog component

- [#1888](https://github.com/Frontify/fondue/pull/1888) [`9bb310e`](https://github.com/Frontify/fondue/commit/9bb310e1753516e797f687e2f181b86d6f2c9754) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add focus outline for all components

## 1.3.2

### Patch Changes

- [#1884](https://github.com/Frontify/fondue/pull/1884) [`462ac41`](https://github.com/Frontify/fondue/commit/462ac41c8265f43d932b91a5cb6cb2978bc4f1a0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: expose `Dialog.Title` and `Dialog.Description` on the `Dialog` component

- [#1884](https://github.com/Frontify/fondue/pull/1884) [`462ac41`](https://github.com/Frontify/fondue/commit/462ac41c8265f43d932b91a5cb6cb2978bc4f1a0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: expose `onSelect` on `TextInput`

- [#1884](https://github.com/Frontify/fondue/pull/1884) [`462ac41`](https://github.com/Frontify/fondue/commit/462ac41c8265f43d932b91a5cb6cb2978bc4f1a0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: text input text color

- [#1884](https://github.com/Frontify/fondue/pull/1884) [`462ac41`](https://github.com/Frontify/fondue/commit/462ac41c8265f43d932b91a5cb6cb2978bc4f1a0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: delete unused padding class in Flyout and Dialog

- [#1886](https://github.com/Frontify/fondue/pull/1886) [`a8d7f4e`](https://github.com/Frontify/fondue/commit/a8d7f4ebaac78f70495a99cd51f26036f5fec38b) Thanks [@bojangles-m](https://github.com/bojangles-m)! - fix: make the `xs:` breakpoint work correctly

## 1.3.1

### Patch Changes

- [#1882](https://github.com/Frontify/fondue/pull/1882) [`56b089b`](https://github.com/Frontify/fondue/commit/56b089b16cfa3a88ef2aacfa71f63221a8b5921e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add export for dialog component

## 1.3.0

### Minor Changes

- [#1827](https://github.com/Frontify/fondue/pull/1827) [`0c37185`](https://github.com/Frontify/fondue/commit/0c371857c3f7e897cb9f9699668ba1304cfaac69) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `SegmentedControl`

- [#1858](https://github.com/Frontify/fondue/pull/1858) [`245de33`](https://github.com/Frontify/fondue/commit/245de33309c86b3bb2004da77f205273ab78c6b0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Checkbox` component

- [#1849](https://github.com/Frontify/fondue/pull/1849) [`1d756dc`](https://github.com/Frontify/fondue/commit/1d756dc56231048ffa488d8fa6a3294f763e80f2) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `TextInput`

- [#1873](https://github.com/Frontify/fondue/pull/1873) [`cd7133f`](https://github.com/Frontify/fondue/commit/cd7133fd54c97c54c640204d5a2285670242c5ab) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add `Flyout` component

- [#1859](https://github.com/Frontify/fondue/pull/1859) [`4a0371e`](https://github.com/Frontify/fondue/commit/4a0371ed7c79ff1f24651e3e3008a7e861511a9b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add tooltip component

- [#1858](https://github.com/Frontify/fondue/pull/1858) [`245de33`](https://github.com/Frontify/fondue/commit/245de33309c86b3bb2004da77f205273ab78c6b0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: add `Label` component

### Patch Changes

- [#1874](https://github.com/Frontify/fondue/pull/1874) [`9b3fa60`](https://github.com/Frontify/fondue/commit/9b3fa60646748725b6cc26f0e6a27cc0522978a4) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add `Dialog` component

- [#1879](https://github.com/Frontify/fondue/pull/1879) [`a206176`](https://github.com/Frontify/fondue/commit/a206176b32188914c271834e02ec620d1cde2ab3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: align styles of `Flyout` footer with `Dialog` component

- [`aa1117a`](https://github.com/Frontify/fondue/commit/aa1117ae8cfc61cce76e9a20ab6a42cf04b47a41) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: use correct background color on the Segmented Control

- [#1850](https://github.com/Frontify/fondue/pull/1850) [`81b5345`](https://github.com/Frontify/fondue/commit/81b5345fdcbab47d1226a0558bc2c22b0f307cb7) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: use the CSS variable for the width of border

- [`aa1117a`](https://github.com/Frontify/fondue/commit/aa1117ae8cfc61cce76e9a20ab6a42cf04b47a41) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: use correct gap between items in Label and Checkbox

- [#1867](https://github.com/Frontify/fondue/pull/1867) [`de38155`](https://github.com/Frontify/fondue/commit/de381556856a799cc50a411998c498b566ea79b1) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: loading bar rendering a full loading bar when value was 0%

- [#1879](https://github.com/Frontify/fondue/pull/1879) [`a206176`](https://github.com/Frontify/fondue/commit/a206176b32188914c271834e02ec620d1cde2ab3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: add deprecation notices

- [`aa1117a`](https://github.com/Frontify/fondue/commit/aa1117ae8cfc61cce76e9a20ab6a42cf04b47a41) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: use the correct icon for Text Input error status

- [#1846](https://github.com/Frontify/fondue/pull/1846) [`b79f4b6`](https://github.com/Frontify/fondue/commit/b79f4b66c607500375aca1ca941436cc315c5cbe) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor divider component

- [#1872](https://github.com/Frontify/fondue/pull/1872) [`5dae04a`](https://github.com/Frontify/fondue/commit/5dae04aed41d41e26a7a2b3076bad017b806e98f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: design review on `TextInput`, `Checkbox` and `Label`

- [`c1a3812`](https://github.com/Frontify/fondue/commit/c1a38125122ef0b0511514ecf30a74fff33a9726) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: make separator of Segmented Control full height

- [#1868](https://github.com/Frontify/fondue/pull/1868) [`f481b66`](https://github.com/Frontify/fondue/commit/f481b669bf8ffe3b0234f81aeb2a08bee60c671d) Thanks [@thomas-tosch](https://github.com/thomas-tosch)! - refactor: update the outline color for better contrast ratio (3:1)

- [#1869](https://github.com/Frontify/fondue/pull/1869) [`fba5494`](https://github.com/Frontify/fondue/commit/fba5494311528ad54d88dd2f50a06c015b765876) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: fix types to support proper docgen

- Updated dependencies [[`0c37185`](https://github.com/Frontify/fondue/commit/0c371857c3f7e897cb9f9699668ba1304cfaac69)]:
  - @frontify/fondue-tokens@3.5.1
  - @frontify/fondue-icons@0.2.1

## 1.2.3

### Patch Changes

- [#1832](https://github.com/Frontify/fondue/pull/1832) [`d9007fc`](https://github.com/Frontify/fondue/commit/d9007fcd392b5dc3c4b47416e196470672c4cd81) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add missing key handler

- [#1837](https://github.com/Frontify/fondue/pull/1837) [`fe48b6c`](https://github.com/Frontify/fondue/commit/fe48b6c7d7f1200a5a0792afff85d635b6992eef) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove unneccessary key listener

## 1.2.2

### Patch Changes

- [#1833](https://github.com/Frontify/fondue/pull/1833) [`10987c3`](https://github.com/Frontify/fondue/commit/10987c384e275dcba4dc59b3ffb1daa8dc5270f9) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: add default value for `disabled`

## 1.2.1

### Patch Changes

- [#1830](https://github.com/Frontify/fondue/pull/1830) [`d6fd8db`](https://github.com/Frontify/fondue/commit/d6fd8db3c185084b52649d964a70de4965324948) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: button disable style fix

## 1.2.0

### Minor Changes

- [#1825](https://github.com/Frontify/fondue/pull/1825) [`005adfa`](https://github.com/Frontify/fondue/commit/005adfa769764d741bac932cf153e70c5e54c04a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix padding for button with icon only

### Patch Changes

- [#1825](https://github.com/Frontify/fondue/pull/1825) [`005adfa`](https://github.com/Frontify/fondue/commit/005adfa769764d741bac932cf153e70c5e54c04a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: handle icon in new button component

## 1.1.1

### Patch Changes

- [#1822](https://github.com/Frontify/fondue/pull/1822) [`3470a6a`](https://github.com/Frontify/fondue/commit/3470a6a9671d39fc40c0939bc48df0e8f49bdeeb) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: add missing dependencies to `external`

- Updated dependencies [[`3470a6a`](https://github.com/Frontify/fondue/commit/3470a6a9671d39fc40c0939bc48df0e8f49bdeeb), [`3470a6a`](https://github.com/Frontify/fondue/commit/3470a6a9671d39fc40c0939bc48df0e8f49bdeeb)]:
  - @frontify/fondue-icons@0.2.1

## 1.1.0

### Minor Changes

- [#1818](https://github.com/Frontify/fondue/pull/1818) [`158973e`](https://github.com/Frontify/fondue/commit/158973e0ce2ae63f074db85b798942a953ecb38e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: fix padding for button with icon only

## 1.0.1

### Patch Changes

- [#1812](https://github.com/Frontify/fondue/pull/1812) [`27eac5a`](https://github.com/Frontify/fondue/commit/27eac5a989fe81a6464d16a10c50160036301c9d) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: add missing `dist` folder in built package

## 1.0.0

### Minor Changes

- [#1807](https://github.com/Frontify/fondue/pull/1807) [`fc35a50`](https://github.com/Frontify/fondue/commit/fc35a509e641604eaf2a4b644c573929c3440be3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: Finalized Monorepo transition, added subexport for new components, added contribution guidelines and readme

### Patch Changes

- [#1798](https://github.com/Frontify/fondue/pull/1798) [`99c8cea`](https://github.com/Frontify/fondue/commit/99c8cea49a6148206c127ebde6f559e17f5980bf) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: refactored button approach to size/variants

- [#1811](https://github.com/Frontify/fondue/pull/1811) [`4fa8007`](https://github.com/Frontify/fondue/commit/4fa8007bf973494ff4621f526d8f2919115f95ff) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: housekeeping for v12 release

- [#1806](https://github.com/Frontify/fondue/pull/1806) [`246dfb8`](https://github.com/Frontify/fondue/commit/246dfb8112b68341de8cfd25a71cf3729848395d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add packages sub-export to `@frontify/fondue`

- Updated dependencies [[`fc35a50`](https://github.com/Frontify/fondue/commit/fc35a509e641604eaf2a4b644c573929c3440be3), [`99c8cea`](https://github.com/Frontify/fondue/commit/99c8cea49a6148206c127ebde6f559e17f5980bf), [`246dfb8`](https://github.com/Frontify/fondue/commit/246dfb8112b68341de8cfd25a71cf3729848395d)]:
  - @frontify/fondue-icons@0.2.0

## 0.1.0

### Minor Changes

- [#1731](https://github.com/Frontify/fondue/pull/1731) [`ef0519d`](https://github.com/Frontify/fondue/commit/ef0519d8021204b280b65812c98686b4ce3b909e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - added export for the new components in fondue
