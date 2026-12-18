# @frontify/fondue-tokens

## 6.0.0-rc.2

### Major Changes

- [#3226](https://github.com/Frontify/fondue/pull/3226) [`e757f2e`](https://github.com/Frontify/fondue/commit/e757f2e5c08cef9f1455ffb5c303eaaa06a5bbb0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(tokens)!: remove the legacy token exports `@frontify/fondue-tokens/legacy/tokens` and `@frontify/fondue-tokens/legacy/tailwind`, and the same files under `@frontify/fondue/dist/packages/tokens/legacy/`. Replace the legacy CSS variables and Tailwind classes with the token system: `@frontify/fondue/tokens/base` and `@frontify/fondue/tokens/tailwind`.

## 6.0.0-rc.1

### Patch Changes

- [#3049](https://github.com/Frontify/fondue/pull/3049) [`697f5ad`](https://github.com/Frontify/fondue/commit/697f5ad3ed29ebd9e8338039707a4de9888f7ac0) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - Updated Tokens from Figma

## 6.0.0-rc.0

### Patch Changes

- [#3035](https://github.com/Frontify/fondue/pull/3035) [`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581) Thanks [@noahwaldner](https://github.com/noahwaldner)! - First release candidate for Fondue v14.

## 6.0.0-beta.1

### Major Changes

- [#3011](https://github.com/Frontify/fondue/pull/3011) [`876e823`](https://github.com/Frontify/fondue/commit/876e8239702086c9acc2139fa7f5037a984de05b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat!: remove the legacy token codemod. The `@frontify/fondue-tokens/legacy/tools/replaceLegacyTokens` export is gone (it pointed at a file that was never published). Use a version below 6 if you still need to migrate legacy CSS variables or Tailwind classes.

## 6.0.0-beta.0

### Major Changes

- [#2877](https://github.com/Frontify/fondue/pull/2877) [`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - bump packages for fondue v14

## 5.2.0

### Minor Changes

- [#2909](https://github.com/Frontify/fondue/pull/2909) [`3b8590b`](https://github.com/Frontify/fondue/commit/3b8590bc6767ba3aad5b3284fb0b811c797cd95a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add `border-0`, `rounded-none`, `leading-none` and `outline-0` to the Tailwind theme

### Patch Changes

- [#2905](https://github.com/Frontify/fondue/pull/2905) [`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update dependencies to resolve dependabot vulnerabilities

## 5.1.2

### Patch Changes

- [#2832](https://github.com/Frontify/fondue/pull/2832) [`507b2ca`](https://github.com/Frontify/fondue/commit/507b2ca71658aa4b03d7f8fb8e74e8c71c554772) Thanks [@noahwaldner](https://github.com/noahwaldner)! - pathc: upgrade style-dictionary to patch cve

## 5.1.1

### Patch Changes

- [#2810](https://github.com/Frontify/fondue/pull/2810) [`84272da`](https://github.com/Frontify/fondue/commit/84272dab09bc8d13941c81d073145b81dcb871ea) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: prepare for react 19 compatibility

## 5.1.0

### Minor Changes

- [#2789](https://github.com/Frontify/fondue/pull/2789) [`a9efb33`](https://github.com/Frontify/fondue/commit/a9efb338b6c90e45bd091833e8c018c80fcf9f23) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Handle value-output tokens (breakpoints) as a first-class concept instead of one-off exceptions:
  - Breakpoint keys are renamed from Figma names to Tailwind-conventional names: `x-small`/`small`/`medium`/`large`/`x-large`/`xx-large` → `xs`/`sm`/`md`/`lg`/`xl`/`2xl`. This affects Tailwind `screens` variants (`sm:` instead of `small:`), keys in `semantic.json`, and ids in `manifest.json`.
  - `--breakpoint-*` CSS variables are no longer emitted into `themes.module.css` (they were never valid to consume — CSS variables cannot be used in media queries).
  - In `manifest.json`, every token now carries an `output` field (`'variable' | 'value'`). Value-output tokens have `cssVariable: null` (previously a non-existent variable reference) and their `value` holds the literal to use (e.g. `768px`); breakpoints report their Tailwind screen variant (e.g. `md:`) instead of a non-existent utility class.
  - Unit conversion (`px`/`rem`) is now declared per token group in `config.json` instead of hardcoded token-name lists.

## 5.0.5

### Patch Changes

- [#2783](https://github.com/Frontify/fondue/pull/2783) [`6631e8a`](https://github.com/Frontify/fondue/commit/6631e8ab1b639fcd60de23760a6437c1086baa2c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add new font family tokens

- [#2785](https://github.com/Frontify/fondue/pull/2785) [`ee0a8f2`](https://github.com/Frontify/fondue/commit/ee0a8f240ed9ce0c48f9f2e79418c3c1155d453f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add breakpoints as tokens

- [#2788](https://github.com/Frontify/fondue/pull/2788) [`1bd2892`](https://github.com/Frontify/fondue/commit/1bd28924f96325435924dd461057bbf5c6caa8f7) Thanks [@syeo66](https://github.com/syeo66)! - chore: fix type misalignment

## 5.0.4

### Patch Changes

- [#2768](https://github.com/Frontify/fondue/pull/2768) [`cf5c6df`](https://github.com/Frontify/fondue/commit/cf5c6df9b95a4b106c91b2259ac205c996a1314c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add new border-radius token

## 5.0.3

### Patch Changes

- [#2751](https://github.com/Frontify/fondue/pull/2751) [`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: swicth to oxc and tsgo

## 5.0.2

### Patch Changes

- [#2735](https://github.com/Frontify/fondue/pull/2735) [`ec9720e`](https://github.com/Frontify/fondue/commit/ec9720e81bf8dcbae59b98a02e5eb463936e2923) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add fondue sdk package

## 5.0.1

### Patch Changes

- [#2725](https://github.com/Frontify/fondue/pull/2725) [`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 5.0.0

### Major Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improve token preview in storybook

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: merge main branch into v13

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add utility for focus ring

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: release all packages

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: fix RTE color mapping

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add new token

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improved story preview and typing

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove deprecated tailwind colors

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: minor style approvements

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

### Patch Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: merge main into v13

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add module types to tailwind configs

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

## 5.0.0-rc.6

### Major Changes

- [#2606](https://github.com/Frontify/fondue/pull/2606) [`7952ccf`](https://github.com/Frontify/fondue/commit/7952ccf0083efddcbf3ff453430981d18da2fb3b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add new token

### Patch Changes

- [#2609](https://github.com/Frontify/fondue/pull/2609) [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 5.0.0-rc.5

### Major Changes

- [#2596](https://github.com/Frontify/fondue/pull/2596) [`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

## 5.0.0-rc.4

### Major Changes

- [#2594](https://github.com/Frontify/fondue/pull/2594) [`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874) Thanks [@github-actions](https://github.com/apps/github-actions)! - chore: release all packages

## 5.0.0-rc.3

### Major Changes

- [#2583](https://github.com/Frontify/fondue/pull/2583) [`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

## 5.0.0-rc.2

### Major Changes

- [`9a63275`](https://github.com/Frontify/fondue/commit/9a63275ad8914610f653a8aa7cc9b1cd44987b46) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: fix RTE color mapping

- [`a76c463`](https://github.com/Frontify/fondue/commit/a76c4633c16d22d38ee987dc790bec8cfded30b5) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove deprecated tailwind colors

## 5.0.0-rc.1

### Patch Changes

- [#2492](https://github.com/Frontify/fondue/pull/2492) [`f5785d1`](https://github.com/Frontify/fondue/commit/f5785d1155c4b295573cd8fbdb88114b1ecaef1e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [`06016db`](https://github.com/Frontify/fondue/commit/06016db7131d2611dad9b88115e80c9fe9d2051e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: merge main into v13

## 5.0.0-rc.0

### Major Changes

- [#2446](https://github.com/Frontify/fondue/pull/2446) [`4660ad7`](https://github.com/Frontify/fondue/commit/4660ad71917f8d9d27f8e64d4d30a0ffc32813fd) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat: add utility for focus ring

- [#2446](https://github.com/Frontify/fondue/pull/2446) [`0038587`](https://github.com/Frontify/fondue/commit/0038587d4cd59cf13331b750aaaf9ebbe97cc0d2) Thanks [@github-actions](https://github.com/apps/github-actions)! - feat: minor style approvements

## 5.0.0-beta.5

### Major Changes

- [`18c3e1e`](https://github.com/Frontify/fondue/commit/18c3e1e75d69b7f4fb2ce68f8eb1d9a8fab9a3a7) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: merge main branch into v13

## 5.0.0-beta.4

### Patch Changes

- [#2394](https://github.com/Frontify/fondue/pull/2394) [`6e7dd18`](https://github.com/Frontify/fondue/commit/6e7dd18ce96b8680409f9099e7dc57e1dea9ae8e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 5.0.0-beta.3

### Major Changes

- [#2351](https://github.com/Frontify/fondue/pull/2351) [`52b9562`](https://github.com/Frontify/fondue/commit/52b956216715ba7a78c7c434f7e7344a314d2e0c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improve token preview in storybook

## 5.0.0-beta.2

### Major Changes

- [#2349](https://github.com/Frontify/fondue/pull/2349) [`4dbed1d`](https://github.com/Frontify/fondue/commit/4dbed1d68a1fbd19a368cc81713ecf893ec635a3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: improved story preview and typing

## 5.0.0-beta.1

### Patch Changes

- [`56ebddd`](https://github.com/Frontify/fondue/commit/56ebddd2e0851ffdd539137c949e82384e752ae2) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add module types to tailwind configs

## 5.0.0-beta.0

### Major Changes

- [#2302](https://github.com/Frontify/fondue/pull/2302) [`d010cb5`](https://github.com/Frontify/fondue/commit/d010cb53242c9d9e9112bb369a9af975189ba36a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

## 4.2.3

### Patch Changes

- [#2489](https://github.com/Frontify/fondue/pull/2489) [`8e261ee`](https://github.com/Frontify/fondue/commit/8e261ee93694bf5ad67e65775c5a990620c3db42) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 4.2.2

### Patch Changes

- [#2400](https://github.com/Frontify/fondue/pull/2400) [`8264bdf`](https://github.com/Frontify/fondue/commit/8264bdf1a3321bb941e4704155600905347c36a5) Thanks [@syeo66](https://github.com/syeo66)! - fix(tailwind-token): add tailwind token types

## 4.2.1

### Patch Changes

- [#2377](https://github.com/Frontify/fondue/pull/2377) [`b8331f6`](https://github.com/Frontify/fondue/commit/b8331f6c0ef3bedd7e2d4ac0575ca069d75734d0) Thanks [@jcosta33](https://github.com/jcosta33)! - chore: dep updates and linting

- [#2393](https://github.com/Frontify/fondue/pull/2393) [`ac3f322`](https://github.com/Frontify/fondue/commit/ac3f322dc5490b98c4785720e879a5bef434467f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 4.2.0

### Minor Changes

- [#2279](https://github.com/Frontify/fondue/pull/2279) [`ca6ce9c`](https://github.com/Frontify/fondue/commit/ca6ce9cc96d683816c8229c03cc8cd270b216d52) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add utility to utilize variable font features for italic text

## 4.1.3

### Patch Changes

- [#2289](https://github.com/Frontify/fondue/pull/2289) [`055ef67`](https://github.com/Frontify/fondue/commit/055ef676bd3a5d01f3243f732b4f80e18bd9085f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies and revert `vite`

## 4.1.2

### Patch Changes

- [#2278](https://github.com/Frontify/fondue/pull/2278) [`a2d5f2f`](https://github.com/Frontify/fondue/commit/a2d5f2fb5488e82ea60d5d3a2aadc25401f60ab0) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update deps

## 4.1.1

### Patch Changes

- [#2262](https://github.com/Frontify/fondue/pull/2262) [`af436e4`](https://github.com/Frontify/fondue/commit/af436e4404d21ec60c0555addff3bbfc466d484f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: revert unintended change of heading token

## 4.1.0

### Minor Changes

- [#2255](https://github.com/Frontify/fondue/pull/2255) [`666e107`](https://github.com/Frontify/fondue/commit/666e107602211594e4e9c923ffd440e840eefeff) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: adjust body-medium line height

## 4.0.0

### Major Changes

- [#2223](https://github.com/Frontify/fondue/pull/2223) [`f88df50`](https://github.com/Frontify/fondue/commit/f88df50506925b4efc7595112e22bb004d0be2b0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: use diatype as primary font

## 3.7.0

### Minor Changes

- [#2187](https://github.com/Frontify/fondue/pull/2187) [`0901044`](https://github.com/Frontify/fondue/commit/0901044f3a7f655f658cbac63772798b4e8a9df6) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: move ThemeProvider into the components package

### Patch Changes

- [#2191](https://github.com/Frontify/fondue/pull/2191) [`a19a7c6`](https://github.com/Frontify/fondue/commit/a19a7c67a32bf057852ad2779f3543564678b140) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: remove leftover index file

## 3.6.0

### Minor Changes

- [#2182](https://github.com/Frontify/fondue/pull/2182) [`101b4cd`](https://github.com/Frontify/fondue/commit/101b4cd8b467d9fb731f83698751af6b862e7cb3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add `ThemeProvider` to allow controlling the token theme used

### Patch Changes

- [#2177](https://github.com/Frontify/fondue/pull/2177) [`1a34562`](https://github.com/Frontify/fondue/commit/1a34562cd30c6c317d147c29ef52d90094d19f12) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 3.5.8

### Patch Changes

- [#2085](https://github.com/Frontify/fondue/pull/2085) [`7c39542`](https://github.com/Frontify/fondue/commit/7c39542df14f8c3cb3db82197f1405504caf9dfa) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

- [#2089](https://github.com/Frontify/fondue/pull/2089) [`064db3d`](https://github.com/Frontify/fondue/commit/064db3d1e4bdb9a2df2516bd618c2488eb554223) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update more deps

## 3.5.7

### Patch Changes

- [#2033](https://github.com/Frontify/fondue/pull/2033) [`48a6604`](https://github.com/Frontify/fondue/commit/48a660495177a065126c7ab1d700175cc7104961) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 3.5.6

### Patch Changes

- [#2022](https://github.com/Frontify/fondue/pull/2022) [`3db4385`](https://github.com/Frontify/fondue/commit/3db4385c2e3f92f2cd4cce12d3d6c8abaad4b326) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

## 3.5.5

### Patch Changes

- [#1992](https://github.com/Frontify/fondue/pull/1992) [`0c43841`](https://github.com/Frontify/fondue/commit/0c43841f4d3244fccdf4beb5cd5daa16841f61a8) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: modify focus-ring color token

## 3.5.4

### Patch Changes

- [#1968](https://github.com/Frontify/fondue/pull/1968) [`032dfff`](https://github.com/Frontify/fondue/commit/032dfffb1b7eed0dafbb6e12f7aa16a74f34b2a6) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 3.5.3

### Patch Changes

- [#1957](https://github.com/Frontify/fondue/pull/1957) [`6e96909`](https://github.com/Frontify/fondue/commit/6e96909c6dd8626b567372da6b0051f1b17e736a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

## 3.5.2

### Patch Changes

- [#1922](https://github.com/Frontify/fondue/pull/1922) [`3690a68`](https://github.com/Frontify/fondue/commit/3690a6830f220aeb0216c3aa3c5ab6ddfb4520cf) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: bump dependencies

## 3.5.1

### Patch Changes

- [#1827](https://github.com/Frontify/fondue/pull/1827) [`0c37185`](https://github.com/Frontify/fondue/commit/0c371857c3f7e897cb9f9699668ba1304cfaac69) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: make tokens ESM else intellisense is not working

## 3.5.0

### Minor Changes

- [#1807](https://github.com/Frontify/fondue/pull/1807) [`fc35a50`](https://github.com/Frontify/fondue/commit/fc35a509e641604eaf2a4b644c573929c3440be3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: Finalized Monorepo transition, added subexport for new components, added contribution guidelines and readme

### Patch Changes

- [#1811](https://github.com/Frontify/fondue/pull/1811) [`4fa8007`](https://github.com/Frontify/fondue/commit/4fa8007bf973494ff4621f526d8f2919115f95ff) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: housekeeping for v12 release
