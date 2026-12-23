# @frontify/fondue-rte

## 0.2.0-rc.3

### Minor Changes

- [#3246](https://github.com/Frontify/fondue/pull/3246) [`d2cb1ed`](https://github.com/Frontify/fondue/commit/d2cb1ed3a4db1500a94dbd7ab8486739ed8f7c0c) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - feat(RichTextEditor): accept `aria-label`, `aria-labelledby` and `aria-describedby` for the editable area

- [#3245](https://github.com/Frontify/fondue/pull/3245) [`4fd385d`](https://github.com/Frontify/fondue/commit/4fd385d1e8120c103c7e8661d6f1d8cce09f53d1) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - fix(RichTextEditor): expose toolbar buttons as toggle buttons with `aria-pressed` instead of single radio buttons, name the toolbar, and give it one Tab stop with arrow-key navigation. Tab from the editor now reaches the floating toolbar and skips checkboxes in the content. The text style dropdown is a menu the keyboard can open, move through and pick from.

  Upgrading: toolbar buttons no longer render `data-state="on|off"` or `data-disabled`; select on `[aria-pressed="true"]` and `:disabled` instead. Text style options now apply on click rather than on mouse down.

### Patch Changes

- Updated dependencies [[`72587a4`](https://github.com/Frontify/fondue/commit/72587a445a4691070adb44cc1d4e2146af7c5f0c)]:
  - @frontify/fondue-components@37.0.0-rc.12

## 0.2.0-rc.2

### Patch Changes

- [#3226](https://github.com/Frontify/fondue/pull/3226) [`e757f2e`](https://github.com/Frontify/fondue/commit/e757f2e5c08cef9f1455ffb5c303eaaa06a5bbb0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: use numeric icon sizes instead of the removed `IconSize` enum, and keep the legacy Tailwind preset inside the package. The editor looks and behaves the same.

- Updated dependencies [[`a9d45c6`](https://github.com/Frontify/fondue/commit/a9d45c6018ca8a10b4dabccf6dda91053a6f53da), [`75ff68c`](https://github.com/Frontify/fondue/commit/75ff68c6c35c7a2f7edab74381d3ba301121d4e8), [`e757f2e`](https://github.com/Frontify/fondue/commit/e757f2e5c08cef9f1455ffb5c303eaaa06a5bbb0), [`aa0b940`](https://github.com/Frontify/fondue/commit/aa0b9404e08b67604a0c1e8c0e4717e805d4026c), [`d21c8dd`](https://github.com/Frontify/fondue/commit/d21c8ddfb93e492edcb80feb640a0b346efef56b), [`34a9059`](https://github.com/Frontify/fondue/commit/34a9059c5613b17aed10beb5cd81d4b2238a7034), [`e757f2e`](https://github.com/Frontify/fondue/commit/e757f2e5c08cef9f1455ffb5c303eaaa06a5bbb0)]:
  - @frontify/fondue-components@37.0.0-rc.9
  - @frontify/fondue-icons@1.0.0-rc.1
  - @frontify/fondue-charts@10.0.0-rc.3
  - @frontify/fondue-tokens@6.0.0-rc.2

## 0.2.0-rc.1

### Patch Changes

- [#3113](https://github.com/Frontify/fondue/pull/3113) [`d9a247d`](https://github.com/Frontify/fondue/commit/d9a247dded33222334b9da1122f0f3e019bb7053) Thanks [@jcosta33](https://github.com/jcosta33)! - Update dependencies to the latest patch and minor versions the current ranges already allow. Scroll area moves to 1.4.0, which includes the thumb-tracking fix, and the local patch is removed.

- Updated dependencies [[`d9a247d`](https://github.com/Frontify/fondue/commit/d9a247dded33222334b9da1122f0f3e019bb7053), [`cbfc73b`](https://github.com/Frontify/fondue/commit/cbfc73b12bc77365068edfcc48d091e96edee426), [`df8823a`](https://github.com/Frontify/fondue/commit/df8823afc8a089da447858554c102489e11e0bed), [`160c66e`](https://github.com/Frontify/fondue/commit/160c66e77df456627a0f2a9fac13c5847b1ad427), [`63ff159`](https://github.com/Frontify/fondue/commit/63ff15972b4fd4cb671811bbfc12837066606917), [`854df6f`](https://github.com/Frontify/fondue/commit/854df6f8ee2febc5ac1d68aeca956146be287a48), [`a5a5a2c`](https://github.com/Frontify/fondue/commit/a5a5a2cacb8c2ffd2a1756485b58d38d05bce09d)]:
  - @frontify/fondue-components@37.0.0-rc.4

## 0.2.0-rc.0

### Patch Changes

- [#3035](https://github.com/Frontify/fondue/pull/3035) [`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581) Thanks [@noahwaldner](https://github.com/noahwaldner)! - First release candidate for Fondue v14.

- Updated dependencies [[`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581)]:
  - @frontify/fondue-charts@10.0.0-rc.0
  - @frontify/fondue-components@37.0.0-rc.0
  - @frontify/fondue-icons@1.0.0-rc.0
  - @frontify/fondue-tokens@6.0.0-rc.0

## 0.2.0-beta.0

### Minor Changes

- [`23ccc7e`](https://github.com/Frontify/fondue/commit/23ccc7eb80a62ad7d1113b489a4de8ad4bea8478) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Release the legacy rich text editor on the fondue v14 line, continuing from 0.1.15. It stays on 0.x; the v14 changes are breaking, so this is a minor bump.

### Patch Changes

- Updated dependencies [[`40df7a2`](https://github.com/Frontify/fondue/commit/40df7a2c25b4d2ec66e4bc2017c966fa277fda03), [`40df7a2`](https://github.com/Frontify/fondue/commit/40df7a2c25b4d2ec66e4bc2017c966fa277fda03), [`a59db73`](https://github.com/Frontify/fondue/commit/a59db7301cbb6d4dd9d62dcdad5bbd63542bc49b), [`d5df360`](https://github.com/Frontify/fondue/commit/d5df3600960affc56fbf662d807ef3a31578ce20), [`e610067`](https://github.com/Frontify/fondue/commit/e610067b4878e90f675aabb4a61333002bd99105), [`66a5800`](https://github.com/Frontify/fondue/commit/66a5800ac077b4bf23f943e845b68cec8b7a7c3a), [`a711a4d`](https://github.com/Frontify/fondue/commit/a711a4d48ceda578e757296dfbef6f0baea2ad40)]:
  - @frontify/fondue-charts@10.0.0-beta.0
  - @frontify/fondue-components@37.0.0-beta.0
  - @frontify/fondue-icons@1.0.0-beta.1

## 1.0.0-beta.0

### Major Changes

- [#2877](https://github.com/Frontify/fondue/pull/2877) [`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - bump packages for fondue v14

### Patch Changes

- Updated dependencies [[`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7)]:
  - @frontify/fondue-charts@9.0.0-beta.0
  - @frontify/fondue-components@34.0.0-beta.0
  - @frontify/fondue-icons@1.0.0-beta.0
  - @frontify/fondue-tokens@6.0.0-beta.0

## 0.1.15

### Patch Changes

- [#2781](https://github.com/Frontify/fondue/pull/2781) [`7311deb`](https://github.com/Frontify/fondue/commit/7311deb88a2dfdc4f5820b89883c574ecb4d4bee) Thanks [@sgruetter](https://github.com/sgruetter)! - fix(RichTextEditor): wrap long words and URLs instead of scrolling horizontally

  Long unbreakable strings (URLs, long words) wrap inside shrink-wrapping containers, such as a `ScrollArea` viewport, while editing and in serialized HTML. Serialized HTML carries the class `[overflow-wrap:anywhere]` where it carried `tw-break-words`.

- [#2923](https://github.com/Frontify/fondue/pull/2923) [`ed52d6e`](https://github.com/Frontify/fondue/commit/ed52d6e458a8c03be92559fc00fc43d648106608) Thanks [@jcosta33](https://github.com/jcosta33)! - Update runtime dependencies to the latest versions already allowed by the current majors. Radix primitives move to their current 1.x minors, except `@radix-ui/react-scroll-area`, which stays on the patched 1.2.18. `@headless-tree/*` moves to 1.8, `@react-types/shared` to 3.37, and `@ctrl/tinycolor`, `react-colorful`, and `unist-util-visit` move to their latest patches.

- Updated dependencies [[`ed52d6e`](https://github.com/Frontify/fondue/commit/ed52d6e458a8c03be92559fc00fc43d648106608), [`cbec3e4`](https://github.com/Frontify/fondue/commit/cbec3e41f01ac497b59816bae2b771c3f10e7315), [`90552fe`](https://github.com/Frontify/fondue/commit/90552fe1a71ccf86b58d87b792dd711794965608), [`35390a0`](https://github.com/Frontify/fondue/commit/35390a03b88f30045d5b8b738564fb33e43031ad), [`2c9db91`](https://github.com/Frontify/fondue/commit/2c9db91df4d604b5c1ee6518b64f2f8368b4753b)]:
  - @frontify/fondue-components@36.0.1

## 0.1.14

### Patch Changes

- [#2921](https://github.com/Frontify/fondue/pull/2921) [`1bf4b45`](https://github.com/Frontify/fondue/commit/1bf4b455a9d0d55b8dd8829eab7338b48fcd67e6) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add explicit box sizing

- Updated dependencies [[`a6eec2b`](https://github.com/Frontify/fondue/commit/a6eec2b98efd41dada738fcbe9aec1a67f090a60), [`d0d8cba`](https://github.com/Frontify/fondue/commit/d0d8cba2e2ddf05c7d3d5149a23e750cbf45756d), [`5c9ad21`](https://github.com/Frontify/fondue/commit/5c9ad2104dfb30cbac659e7fe72b57dd17a89771), [`5a7b8cb`](https://github.com/Frontify/fondue/commit/5a7b8cbbce4a53eeb0a55f386dd55ce5ba802ef4), [`d55e0e0`](https://github.com/Frontify/fondue/commit/d55e0e0f297a416193f3142ec04f82cf6b00933c), [`381b6dd`](https://github.com/Frontify/fondue/commit/381b6dd482a79e3092e179f5fbae180eb903db73)]:
  - @frontify/fondue-components@36.0.0
  - @frontify/fondue-icons@0.32.0

## 0.1.13

### Patch Changes

- [#2911](https://github.com/Frontify/fondue/pull/2911) [`877bd76`](https://github.com/Frontify/fondue/commit/877bd763297a281f6df8b5c01b60b3318c69d8b0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update storybook and vitest to resolve dependabot vulnerabilities

- [#2905](https://github.com/Frontify/fondue/pull/2905) [`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update dependencies to resolve dependabot vulnerabilities

- Updated dependencies [[`9945481`](https://github.com/Frontify/fondue/commit/9945481e717e55afb7bfb014c676ecc1fd5fce20), [`696aae0`](https://github.com/Frontify/fondue/commit/696aae089d9734ee119febcc80eb5b21f1caeb62), [`877bd76`](https://github.com/Frontify/fondue/commit/877bd763297a281f6df8b5c01b60b3318c69d8b0), [`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e), [`4ebcdf2`](https://github.com/Frontify/fondue/commit/4ebcdf243182aa7af5a525632a7b72c68f3198a8), [`f36fd76`](https://github.com/Frontify/fondue/commit/f36fd76971a3f8b1c4d787bb9f0147b2778a3c6c), [`a92f2c2`](https://github.com/Frontify/fondue/commit/a92f2c21c2507569fa7b3f0ef01fcfc430b3ddaf), [`a92f2c2`](https://github.com/Frontify/fondue/commit/a92f2c21c2507569fa7b3f0ef01fcfc430b3ddaf), [`3b8590b`](https://github.com/Frontify/fondue/commit/3b8590bc6767ba3aad5b3284fb0b811c797cd95a), [`dc39f6e`](https://github.com/Frontify/fondue/commit/dc39f6e1f9435968afa41db4d3f1e70dd34e5fc5), [`24ca3f7`](https://github.com/Frontify/fondue/commit/24ca3f7c5c136ad843114031f41ee7ededc5b908), [`1756b4f`](https://github.com/Frontify/fondue/commit/1756b4f053643139f6ab622a7df52c70ce7677c2), [`4a5ce84`](https://github.com/Frontify/fondue/commit/4a5ce8431289b1886757454db0e10ed9d9b4891e)]:
  - @frontify/fondue-components@35.0.0
  - @frontify/fondue-charts@9.0.0
  - @frontify/fondue-icons@0.31.0
  - @frontify/fondue-tokens@5.2.0

## 0.1.12

### Patch Changes

- Updated dependencies [[`99d46d8`](https://github.com/Frontify/fondue/commit/99d46d8bb3a64d7989b4d2af8fe7343ee9fff89c), [`56f03e4`](https://github.com/Frontify/fondue/commit/56f03e4a733e88e21f0b5c9a367b1d7176148355), [`e384f9b`](https://github.com/Frontify/fondue/commit/e384f9ba46ee3269e10757c5fb787535d9667a70), [`cd3ff93`](https://github.com/Frontify/fondue/commit/cd3ff9384b7160ec3ece9b4169026e9a7daf91e5)]:
  - @frontify/fondue-components@34.0.0
  - @frontify/fondue-icons@0.30.0

## 0.1.11

### Patch Changes

- [#2864](https://github.com/Frontify/fondue/pull/2864) [`60980ec`](https://github.com/Frontify/fondue/commit/60980ec64eeee58b45e0a82f65d088faca2683a9) Thanks [@syeo66](https://github.com/syeo66)! - refactor(useEditorResize): stop forcing layout re-evaluations

- Updated dependencies [[`1ba4166`](https://github.com/Frontify/fondue/commit/1ba4166cafcf628a32b412be17c2d568cfa93570), [`b3f18e2`](https://github.com/Frontify/fondue/commit/b3f18e25aed00ee5b27fc348ac8256abacc04a25), [`4fda25c`](https://github.com/Frontify/fondue/commit/4fda25c441c8d123fff4022f8ecfc15cfef931e6), [`0b47424`](https://github.com/Frontify/fondue/commit/0b47424d1102807a48f22333e37b5cb6449de87d)]:
  - @frontify/fondue-components@33.0.0
  - @frontify/fondue-icons@0.29.0

## 0.1.10

### Patch Changes

- [#2831](https://github.com/Frontify/fondue/pull/2831) [`9fd6a43`](https://github.com/Frontify/fondue/commit/9fd6a436b253530d1b7782a358ccccfaad1ecc05) Thanks [@noahwaldner](https://github.com/noahwaldner)! - pathc: update vite version to 6.x to patch cve

- Updated dependencies [[`507b2ca`](https://github.com/Frontify/fondue/commit/507b2ca71658aa4b03d7f8fb8e74e8c71c554772), [`c75ce34`](https://github.com/Frontify/fondue/commit/c75ce342ae4bbdb3ba6f390c1f7bb09ac99809de), [`9fd6a43`](https://github.com/Frontify/fondue/commit/9fd6a436b253530d1b7782a358ccccfaad1ecc05)]:
  - @frontify/fondue-tokens@5.1.2
  - @frontify/fondue-icons@0.28.1
  - @frontify/fondue-components@32.0.2
  - @frontify/fondue-charts@8.0.2

## 0.1.9

### Patch Changes

- Updated dependencies [[`39ea4e6`](https://github.com/Frontify/fondue/commit/39ea4e61b222c1522571724ab5c555b87fffa202), [`d558c6b`](https://github.com/Frontify/fondue/commit/d558c6bb8df7aa81212be84cf0ad063baa4c2dce), [`4c5229a`](https://github.com/Frontify/fondue/commit/4c5229aeb9eb0b101ad2cdac2d9fcefdeaeda706), [`113d84b`](https://github.com/Frontify/fondue/commit/113d84b4f9fc160faebe0f0f488e11cf6712665a)]:
  - @frontify/fondue-components@32.0.0
  - @frontify/fondue-icons@0.28.0

## 0.1.8

### Patch Changes

- [#2817](https://github.com/Frontify/fondue/pull/2817) [`e762315`](https://github.com/Frontify/fondue/commit/e76231585ea57f564cccc3f1c8cc31974c11a7fd) Thanks [@jcosta33](https://github.com/jcosta33)! - Update runtime dependencies to their latest patch and minor versions. Radix primitives pick up fixes for broken Dialog ARIA references when no title or description is rendered, Tooltip children mounting twice, `Slider.onValueCommit` not firing when thumbs cross, and value updates on form reset for RadioGroup, Slider, Select and Switch. `@react-aria/*` and `@react-stately/*` move to their latest patches, `downshift` gains a React Compiler compatibility fix, and `react-day-picker`, `react-colorful`, `@headless-tree/*` and `motion` move to their latest minors.

- Updated dependencies [[`8d06f91`](https://github.com/Frontify/fondue/commit/8d06f91aa7ab63edd2bff2a2c8dcd98dded4213d), [`cacf33d`](https://github.com/Frontify/fondue/commit/cacf33d1a1f12b735f055377175adae2b74cb813), [`e0d89ff`](https://github.com/Frontify/fondue/commit/e0d89ff68f4f7cf88ab54904e23c207cd83a6de1), [`82e01df`](https://github.com/Frontify/fondue/commit/82e01df7936e9b12e52f52e9b5304f17b252e3c0), [`e762315`](https://github.com/Frontify/fondue/commit/e76231585ea57f564cccc3f1c8cc31974c11a7fd), [`84272da`](https://github.com/Frontify/fondue/commit/84272dab09bc8d13941c81d073145b81dcb871ea), [`72028b1`](https://github.com/Frontify/fondue/commit/72028b1545b9f9810f48b025033152ceaca55fac)]:
  - @frontify/fondue-charts@8.0.1
  - @frontify/fondue-components@31.2.0
  - @frontify/fondue-tokens@5.1.1
  - @frontify/fondue-icons@0.27.1

## 0.1.7

### Patch Changes

- Updated dependencies [[`a9efb33`](https://github.com/Frontify/fondue/commit/a9efb338b6c90e45bd091833e8c018c80fcf9f23), [`08f8b59`](https://github.com/Frontify/fondue/commit/08f8b593c631d6ea851269fc91665b327bbaa2ee), [`f11475e`](https://github.com/Frontify/fondue/commit/f11475ede100f764b527cca4db9ea3b65f6fd100), [`4532ec4`](https://github.com/Frontify/fondue/commit/4532ec49cbf613d63a3313a1e82031ab782900e2)]:
  - @frontify/fondue-tokens@5.1.0
  - @frontify/fondue-components@31.0.0
  - @frontify/fondue-icons@0.27.0
  - @frontify/fondue-charts@8.0.0

## 0.1.6

### Patch Changes

- [#2778](https://github.com/Frontify/fondue/pull/2778) [`ee7a008`](https://github.com/Frontify/fondue/commit/ee7a008b3a99b3970905fd45e7058cb9d36670fa) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(rte): prevent list numbers from being clipped in Safari

- Updated dependencies [[`97fd796`](https://github.com/Frontify/fondue/commit/97fd796443b8b91d5579c4c4e8081273b1d05b82), [`1a5388e`](https://github.com/Frontify/fondue/commit/1a5388ec424cd7b6e647979de11cd01cdceaa67f), [`cd2aaab`](https://github.com/Frontify/fondue/commit/cd2aaab95bad74dae36fddccbd5012ab1fe4c5b7), [`7588386`](https://github.com/Frontify/fondue/commit/7588386aa01bc5cb81e57c162dca22c85601f9b2)]:
  - @frontify/fondue-components@30.9.0

## 0.1.5

### Patch Changes

- [#2760](https://github.com/Frontify/fondue/pull/2760) [`1823f82`](https://github.com/Frontify/fondue/commit/1823f82cd6d227fbb6ff5eed3f31892260d16bc8) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(RTE): mentions are not working in the start position

- [#2751](https://github.com/Frontify/fondue/pull/2751) [`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: swicth to oxc and tsgo

- Updated dependencies [[`c4c3b2a`](https://github.com/Frontify/fondue/commit/c4c3b2a96af2c7f83a26464ebd2627d1439e0ab6), [`a63a9b4`](https://github.com/Frontify/fondue/commit/a63a9b47df35f38055f126b3d580bbdc35bf81a8), [`3637ecf`](https://github.com/Frontify/fondue/commit/3637ecf2b9d43f3b2d3785ff3c111c8128c181d7), [`a6c5285`](https://github.com/Frontify/fondue/commit/a6c528586441ef0b2b81e283d843665853d02276), [`46b8a6f`](https://github.com/Frontify/fondue/commit/46b8a6fdd3fac00a468ed55dc7e92667bb308bb9), [`bdac90c`](https://github.com/Frontify/fondue/commit/bdac90c87cd57e62820a3f993a1441549382f10d), [`89f1e9d`](https://github.com/Frontify/fondue/commit/89f1e9d34a902db7a4fe437c3513f514bca7f022), [`ca073ca`](https://github.com/Frontify/fondue/commit/ca073cac14dd0e9e3d32ea29fa43f39f451b1036), [`af9549b`](https://github.com/Frontify/fondue/commit/af9549b4ef93a7b50292c57832a242468608bc4e), [`88d9459`](https://github.com/Frontify/fondue/commit/88d9459ebc31404ab07c798c55640b00130dba27), [`94f889a`](https://github.com/Frontify/fondue/commit/94f889aee29c21b86cb9b9fb419bed8ba51696ff), [`46b8a6f`](https://github.com/Frontify/fondue/commit/46b8a6fdd3fac00a468ed55dc7e92667bb308bb9), [`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b)]:
  - @frontify/fondue-components@30.7.0
  - @frontify/fondue-charts@7.1.1
  - @frontify/fondue-tokens@5.0.3
  - @frontify/fondue-icons@0.26.3

## 0.1.4

### Patch Changes

- [#2725](https://github.com/Frontify/fondue/pull/2725) [`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f), [`aee34c3`](https://github.com/Frontify/fondue/commit/aee34c36cea553f8220810c584d4c1c948525b3f), [`7f34ed7`](https://github.com/Frontify/fondue/commit/7f34ed7e227edc01056acaaf548c47a39898d5ca), [`976e5c8`](https://github.com/Frontify/fondue/commit/976e5c845b955324ec41ace74a2cd52e22678c91), [`c9534a1`](https://github.com/Frontify/fondue/commit/c9534a11a5e42aab2fb4efae1b8d9bced1bd6a90)]:
  - @frontify/fondue-components@30.4.0
  - @frontify/fondue-charts@7.0.1
  - @frontify/fondue-tokens@5.0.1
  - @frontify/fondue-icons@0.26.1

## 0.1.3

### Patch Changes

- Updated dependencies [[`3f56c07`](https://github.com/Frontify/fondue/commit/3f56c07edf7576961b8003ee1abf72ec16e6e2a9), [`93f063d`](https://github.com/Frontify/fondue/commit/93f063ddc6aa7558424d846cbd18a0312dac7ae9), [`2c85a6a`](https://github.com/Frontify/fondue/commit/2c85a6a3a1ec36336bfe3e91c10b9ef49ea5da36), [`653ee58`](https://github.com/Frontify/fondue/commit/653ee58dcb5d29f256c893b75fedc2b9cc432aec), [`c867d36`](https://github.com/Frontify/fondue/commit/c867d360aa1056a9fc30b9ffeb3553fa535b5875), [`bd66533`](https://github.com/Frontify/fondue/commit/bd665332fbae1bcd77aad9d885525dea3b3d75ee)]:
  - @frontify/fondue-components@30.0.0
  - @frontify/fondue-icons@0.26.0
  - @frontify/fondue-tokens@5.0.0

## 0.1.2

### Patch Changes

- [#2673](https://github.com/Frontify/fondue/pull/2673) [`4e620ee`](https://github.com/Frontify/fondue/commit/4e620ee93572f1fc47859008a21a50bd96a53fe8) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - feat(RTE): replace pseudo list elements

- Updated dependencies [[`b8744a7`](https://github.com/Frontify/fondue/commit/b8744a79da349bf9c34f25f826546bddc7678207), [`d9c4843`](https://github.com/Frontify/fondue/commit/d9c4843c9eae13e54a78654c8ce714f8d030c52d), [`253d60e`](https://github.com/Frontify/fondue/commit/253d60e13fc9f34d089b199ceeb06dea42e47453)]:
  - @frontify/fondue-components@29.1.0
  - @frontify/fondue-tokens@5.0.0

## 0.1.1

### Patch Changes

- [#2660](https://github.com/Frontify/fondue/pull/2660) [`4804668`](https://github.com/Frontify/fondue/commit/48046687aa920257eca5f0c363ec5b5c1b9e2d40) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(RTE): close text style dropdown on click

- [#2663](https://github.com/Frontify/fondue/pull/2663) [`957c716`](https://github.com/Frontify/fondue/commit/957c7166bc7e8d19e07e069a38e21c0fe7a3984a) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(RTE): toolbar position is not calculated properly

- Updated dependencies [[`3ed56a6`](https://github.com/Frontify/fondue/commit/3ed56a6185d9f96959d8e38d34b34bbb6d526fde), [`2e5534d`](https://github.com/Frontify/fondue/commit/2e5534d53a8587786311f011b32f1bf9c4e55454), [`16899f6`](https://github.com/Frontify/fondue/commit/16899f6005f9ec2bf63f6ebe5ed7467b53c27a98), [`4794c76`](https://github.com/Frontify/fondue/commit/4794c762088e99a3a8da5160c4a9cb21e32019f4), [`dab4cef`](https://github.com/Frontify/fondue/commit/dab4cef3c76d71b115142fc465b3259ce5e3e97b), [`500b8de`](https://github.com/Frontify/fondue/commit/500b8de27ce5d50e8b37929e32dd61cfd348ce6b)]:
  - @frontify/fondue-components@29.0.0
  - @frontify/fondue-icons@0.25.0
  - @frontify/fondue-tokens@5.0.0

## 0.1.0

### Minor Changes

- [#2637](https://github.com/Frontify/fondue/pull/2637) [`701d6ee`](https://github.com/Frontify/fondue/commit/701d6ee6d1ffad292cbfd5d880aa8b821559029e) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - feat(\*): add custom list styles

  Adds support for configurable list styles in the `UnorderedListPlugin` and `OrderedListPlugin`.
  The styles can be customized per nesting level.

  ```ts
  new UnorderedListPlugin({
      listStyles: [
          { color: 'var(--f-theme-settings-list-bullet-1-color)', shape: 'var(--f-theme-settings-list-bullet-1-shape)', size: 'var(--f-theme-settings-list-bullet-1-size)' },
          { color: 'var(--f-theme-settings-list-bullet-2-color)', shape: 'var(--f-theme-settings-list-bullet-2-shape)', size: 'var(--f-theme-settings-list-bullet-2-size)' },
          { color: 'var(--f-theme-settings-list-bullet-3-color)', shape: 'var(--f-theme-settings-list-bullet-3-shape)', size: 'var(--f-theme-settings-list-bullet-3-size)' },
      ],
  }),

  new OrderedListPlugin({
      listStyles: [
          { counterType: 'var(--f-theme-settings-list-numbered-1-counterType)', color: 'var(--f-theme-settings-list-numbered-1-color)' },
          { counterType: 'var(--f-theme-settings-list-numbered-2-counterType)', color: 'var(--f-theme-settings-list-numbered-2-color)' },
          { counterType: 'var(--f-theme-settings-list-numbered-3-counterType)', color: 'var(--f-theme-settings-list-numbered-3-color)' },
      ],
  }),
  ```

### Patch Changes

- [#2648](https://github.com/Frontify/fondue/pull/2648) [`b093e77`](https://github.com/Frontify/fondue/commit/b093e77996ea99fa32b17a71b78de37b51398904) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(MentionPlugin): adjust serialized rendering

- Updated dependencies [[`f9216f3`](https://github.com/Frontify/fondue/commit/f9216f33c2f37dc65531717f0aefe1ac8654cdfe)]:
  - @frontify/fondue-components@28.0.0
  - @frontify/fondue-tokens@5.0.0

## 0.0.4

### Patch Changes

- [#2626](https://github.com/Frontify/fondue/pull/2626) [`5f743cc`](https://github.com/Frontify/fondue/commit/5f743cc194d034bfb5b2a06af090458d08b7d2f7) Thanks [@joelharkes](https://github.com/joelharkes)! - Fix building FontColorPlugin, module name could not be resolved.

- [#2635](https://github.com/Frontify/fondue/pull/2635) [`70300ec`](https://github.com/Frontify/fondue/commit/70300ec66f3de0351bb68bc5588cf3c669eb9706) Thanks [@fulopdaniel](https://github.com/fulopdaniel)! - fix(MentionPlugin): mentions are not properly serialized

- Updated dependencies [[`e8cf780`](https://github.com/Frontify/fondue/commit/e8cf7807a7856c8535b40e75682054eb2749ccb8), [`39a18ec`](https://github.com/Frontify/fondue/commit/39a18ec58cb6d3b4bfffd3cc48b311b59e91bda2), [`49665d9`](https://github.com/Frontify/fondue/commit/49665d9d3e14c956e0da9089b12af01a5dce7ecc)]:
  - @frontify/fondue-components@27.0.0
  - @frontify/fondue-tokens@5.0.0

## 0.0.3

### Patch Changes

- [`80d58b0`](https://github.com/Frontify/fondue/commit/80d58b07a7026cda8b47299558e07ada953afdb9) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update fondue export json

- Updated dependencies [[`80d58b0`](https://github.com/Frontify/fondue/commit/80d58b07a7026cda8b47299558e07ada953afdb9)]:
  - @frontify/fondue-components@26.0.1
  - @frontify/fondue-icons@0.24.1
  - @frontify/fondue-tokens@5.0.0

## 0.0.2

### Patch Changes

- [#2617](https://github.com/Frontify/fondue/pull/2617) [`0f59d44`](https://github.com/Frontify/fondue/commit/0f59d4448399c396e691ee46150f7f2786f3d325) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - Add selector for the new dialogs for RTE click outside logic

- Updated dependencies [[`31f7341`](https://github.com/Frontify/fondue/commit/31f7341a466649fac3363d4a753fd8101d4fb4cb), [`0509788`](https://github.com/Frontify/fondue/commit/050978884da4e1c654f1a2d8cbb36f49950bcaa3)]:
  - @frontify/fondue-components@26.0.0
  - @frontify/fondue-icons@0.24.0
  - @frontify/fondue-tokens@5.0.0

## 0.0.1

### Patch Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust rte toolbar

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: update link color and keyboard shortcut

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: release all packages

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: fix tests and linting

- Updated dependencies [[`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`bfa2903`](https://github.com/Frontify/fondue/commit/bfa29038ada10805ccf4d52e4f4034aea4c7163a), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`eb292a2`](https://github.com/Frontify/fondue/commit/eb292a255c4b8459f3ca0e06d5fbfcd3d155ca4b), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669)]:
  - @frontify/fondue-components@25.0.0
  - @frontify/fondue-icons@0.23.0
  - @frontify/fondue-tokens@5.0.0
  - @frontify/fondue-charts@7.0.0

## 0.0.1-rc.12

### Patch Changes

- [#2608](https://github.com/Frontify/fondue/pull/2608) [`682c415`](https://github.com/Frontify/fondue/commit/682c4156d1458302a36a71a17f91efc72dd3b667) Thanks [@peter-tudosa](https://github.com/peter-tudosa)! - refactor: update link color and keyboard shortcut

- [#2609](https://github.com/Frontify/fondue/pull/2609) [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`0bf06d0`](https://github.com/Frontify/fondue/commit/0bf06d03217ff2b8c3ccaa3c4e9e573981e520e2), [`19f55b5`](https://github.com/Frontify/fondue/commit/19f55b50fa30f51e21305ec58653b78545a5d1aa), [`64de9ad`](https://github.com/Frontify/fondue/commit/64de9adab9080e5414ed95d5d97f10dedb3cb7e2), [`7d0e2bf`](https://github.com/Frontify/fondue/commit/7d0e2bf98768f1b131e12526e6f1f067e35dd345), [`7952ccf`](https://github.com/Frontify/fondue/commit/7952ccf0083efddcbf3ff453430981d18da2fb3b), [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a), [`e888ea6`](https://github.com/Frontify/fondue/commit/e888ea616ddc4f8e7abd54572796fc0022c77fa5), [`98dbeb6`](https://github.com/Frontify/fondue/commit/98dbeb6794a5960685db5520267a0f5a2a736fe8)]:
  - @frontify/fondue-components@25.0.0-rc.6
  - @frontify/fondue-tokens@5.0.0-rc.6
  - @frontify/fondue-charts@7.0.0-rc.7
  - @frontify/fondue-icons@0.23.0-rc.5

## 0.0.1-rc.11

### Patch Changes

- [#2596](https://github.com/Frontify/fondue/pull/2596) [`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

- Updated dependencies [[`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354)]:
  - @frontify/fondue-components@25.0.0-rc.5
  - @frontify/fondue-charts@7.0.0-rc.6
  - @frontify/fondue-tokens@5.0.0-rc.5
  - @frontify/fondue-icons@0.23.0-rc.4

## 0.0.1-rc.10

### Patch Changes

- [#2594](https://github.com/Frontify/fondue/pull/2594) [`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874) Thanks [@github-actions](https://github.com/apps/github-actions)! - chore: release all packages

- Updated dependencies [[`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874), [`4e21dbc`](https://github.com/Frontify/fondue/commit/4e21dbcf8b9058d720c0ca704b1153717222fd3d)]:
  - @frontify/fondue-components@25.0.0-rc.4
  - @frontify/fondue-charts@7.0.0-rc.5
  - @frontify/fondue-tokens@5.0.0-rc.4
  - @frontify/fondue-icons@0.23.0-rc.3

## 0.0.1-rc.9

### Patch Changes

- [#2583](https://github.com/Frontify/fondue/pull/2583) [`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

- Updated dependencies [[`8a33af1`](https://github.com/Frontify/fondue/commit/8a33af120b8379fdd5ee3164af9e8901ecf4f7cb), [`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c), [`1ff2cab`](https://github.com/Frontify/fondue/commit/1ff2cab1dd80d104b762a78b978cfdc06b70da3b), [`888ae9b`](https://github.com/Frontify/fondue/commit/888ae9b0056762c802a9c60626b44cb71d7e925c), [`46016ad`](https://github.com/Frontify/fondue/commit/46016ad4ce7f7a05c5fc666311e5815eec791514), [`2f33abe`](https://github.com/Frontify/fondue/commit/2f33abe5b6b8a1c4719b5dca01519ac980292044), [`77e5ab9`](https://github.com/Frontify/fondue/commit/77e5ab9d24477a94865497f544d1ac06d221d4a1), [`e9f4ebd`](https://github.com/Frontify/fondue/commit/e9f4ebd640f775c5813bf77d4fe038bd18dd674f), [`cfc1142`](https://github.com/Frontify/fondue/commit/cfc11424a43ecb18547f4c6035c4dd56cc351799), [`493b333`](https://github.com/Frontify/fondue/commit/493b33342f695f43c3371a9d5ab852babb5ffca6)]:
  - @frontify/fondue-components@25.0.0-rc.3
  - @frontify/fondue-charts@7.0.0-rc.4
  - @frontify/fondue-tokens@5.0.0-rc.3
  - @frontify/fondue-icons@0.23.0-rc.2

## 0.0.1-rc.8

### Patch Changes

- [#2555](https://github.com/Frontify/fondue/pull/2555) [`1a4c800`](https://github.com/Frontify/fondue/commit/1a4c800a2f992e6bb3c3590737abce0448110a0f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust rte toolbar

## 0.0.1-rc.7

### Patch Changes

- Updated dependencies [[`9033c88`](https://github.com/Frontify/fondue/commit/9033c886f71d43c3a051ef7bccca6e63f5af1e0d), [`3a4f967`](https://github.com/Frontify/fondue/commit/3a4f967614fb290ea3af0811ff2aa09d30cae226)]:
  - @frontify/fondue-components@25.0.0-rc.0
  - @frontify/fondue-icons@0.23.0-rc.0
  - @frontify/fondue-tokens@5.0.0-rc.2

## 0.0.1-rc.6

### Patch Changes

- [`a4df74d`](https://github.com/Frontify/fondue/commit/a4df74dab2328a2afe0505a1afd34b57d233106c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: fix tests and linting
