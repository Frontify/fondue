# @frontify/fondue-charts

## 10.0.0-rc.3

### Minor Changes

- [#3218](https://github.com/Frontify/fondue/pull/3218) [`d21c8dd`](https://github.com/Frontify/fondue/commit/d21c8ddfb93e492edcb80feb640a0b346efef56b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: make the package compatible with React 19, `@frontify/fondue` itself still requires React 18

### Patch Changes

- [#3223](https://github.com/Frontify/fondue/pull/3223) [`aa0b940`](https://github.com/Frontify/fondue/commit/aa0b9404e08b67604a0c1e8c0e4717e805d4026c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(Charts): use nullish fallbacks and `Number` parsing methods where the result is the same

## 10.0.0-rc.2

### Minor Changes

- [#3138](https://github.com/Frontify/fondue/pull/3138) [`c0a5d94`](https://github.com/Frontify/fondue/commit/c0a5d949d34bed9da8f0f72861f8bf20fb9dd809) Thanks [@joewoodson](https://github.com/joewoodson)! - feat(AreaStackChart, BarChart, LineChart, LinearGauge, PieChart, Treemap): add `aria-label` to name the chart for screen readers, the area stack, bar and line charts were announced as "XYChart" before

- [#3138](https://github.com/Frontify/fondue/pull/3138) [`c0a5d94`](https://github.com/Frontify/fondue/commit/c0a5d949d34bed9da8f0f72861f8bf20fb9dd809) Thanks [@joewoodson](https://github.com/joewoodson)! - feat(AreaStackChart, BarChart, LineChart): add `tooltipValueFormatter` to format the tooltip values differently from the axis ticks, it falls back to `valueFormatter`

## 10.0.0-rc.1

### Minor Changes

- [#3087](https://github.com/Frontify/fondue/pull/3087) [`b3ee8c8`](https://github.com/Frontify/fondue/commit/b3ee8c8b495023a9219a764194f213acfb00fd92) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - feat(LinearGauge): add `tooltipMode="hovered"` to show only the section under the pointer or keyboard focus with its new `description`, `legendPosition="bottom"`, and keyboard access to the sections in both modes
  feat(AreaStackChart, LineChart): add `dateGranularity="month"` to show months on the axis and in the tooltip
  fix(LinearGauge): reduce the gap between the bar and the legend to 16px
  fix(AreaStackChart): keep five grid lines for all-zero or small values, and draw a circle per series for a single date
  fix(AreaStackChart, LineChart): make room for the first date label, so it is not clipped
  fix(AreaStackChart, BarChart, LineChart): measure the axis labels again once the web font has loaded, so they are not clipped

### Patch Changes

- [#3086](https://github.com/Frontify/fondue/pull/3086) [`65e0562`](https://github.com/Frontify/fondue/commit/65e0562e44a65caa35a31fcdc4be5e0111d126d6) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - fix(PieChart): use the v14 font size token for the labels, so the chart gets a valid height again

## 10.0.0-rc.0

### Patch Changes

- [#3035](https://github.com/Frontify/fondue/pull/3035) [`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581) Thanks [@noahwaldner](https://github.com/noahwaldner)! - First release candidate for Fondue v14.

## 10.0.0-beta.0

### Major Changes

- [#3008](https://github.com/Frontify/fondue/pull/3008) [`40df7a2`](https://github.com/Frontify/fondue/commit/40df7a2c25b4d2ec66e4bc2017c966fa277fda03) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - Release charts on the fondue v14 line. The code is the same as 9.1.0; the peer dependency now requires `@frontify/fondue-tokens` 6.

## 9.0.0-beta.0

### Major Changes

- [#2877](https://github.com/Frontify/fondue/pull/2877) [`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - bump packages for fondue v14

### Patch Changes

- Updated dependencies [[`f59824e`](https://github.com/Frontify/fondue/commit/f59824e0f9b33a4ee6b8f1f290cbfed5b67374c7)]:
  - @frontify/fondue-tokens@6.0.0-beta.0

## 9.1.0

### Minor Changes

- [#2960](https://github.com/Frontify/fondue/pull/2960) [`1fc4e6e`](https://github.com/Frontify/fondue/commit/1fc4e6e5859082edc24fc3bde97491fccae907e0) Thanks [@joewoodson](https://github.com/joewoodson)! - feat(BarChart): add `maxLabelLength` prop to configure or disable (`Infinity`) axis label truncation

### Patch Changes

- Updated dependencies []:
  - @frontify/fondue-tokens@5.2.0

## 9.0.0

### Patch Changes

- [#2912](https://github.com/Frontify/fondue/pull/2912) [`696aae0`](https://github.com/Frontify/fondue/commit/696aae089d9734ee119febcc80eb5b21f1caeb62) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update happy-dom, zod and fast-uri to resolve dependabot vulnerabilities

- [#2911](https://github.com/Frontify/fondue/pull/2911) [`877bd76`](https://github.com/Frontify/fondue/commit/877bd763297a281f6df8b5c01b60b3318c69d8b0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update storybook and vitest to resolve dependabot vulnerabilities

- [#2905](https://github.com/Frontify/fondue/pull/2905) [`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: update dependencies to resolve dependabot vulnerabilities

- Updated dependencies [[`2605f03`](https://github.com/Frontify/fondue/commit/2605f031b7ce305eda04ed3318c7936f83b5ef3e), [`3b8590b`](https://github.com/Frontify/fondue/commit/3b8590bc6767ba3aad5b3284fb0b811c797cd95a)]:
  - @frontify/fondue-tokens@5.2.0

## 8.0.2

### Patch Changes

- [#2831](https://github.com/Frontify/fondue/pull/2831) [`9fd6a43`](https://github.com/Frontify/fondue/commit/9fd6a436b253530d1b7782a358ccccfaad1ecc05) Thanks [@noahwaldner](https://github.com/noahwaldner)! - pathc: update vite version to 6.x to patch cve

- Updated dependencies [[`507b2ca`](https://github.com/Frontify/fondue/commit/507b2ca71658aa4b03d7f8fb8e74e8c71c554772)]:
  - @frontify/fondue-tokens@5.1.2

## 8.0.1

### Patch Changes

- [#2812](https://github.com/Frontify/fondue/pull/2812) [`8d06f91`](https://github.com/Frontify/fondue/commit/8d06f91aa7ab63edd2bff2a2c8dcd98dded4213d) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Bump `@visx/*` dependencies to v4 and add an explicit `@react-spring/web` v10 dependency, making the chart internals compatible with React 19 (the package's own peer range is unchanged). Also fixes a transient invalid negative-height clip-path rect on LineChart's first render (console error on mount), and PieChart arcs no longer show a focus ring on mouse click (keyboard focus still does).

- Updated dependencies [[`84272da`](https://github.com/Frontify/fondue/commit/84272dab09bc8d13941c81d073145b81dcb871ea)]:
  - @frontify/fondue-tokens@5.1.1

## 8.0.0

### Patch Changes

- Updated dependencies [[`a9efb33`](https://github.com/Frontify/fondue/commit/a9efb338b6c90e45bd091833e8c018c80fcf9f23)]:
  - @frontify/fondue-tokens@5.1.0

## 7.1.1

### Patch Changes

- [#2751](https://github.com/Frontify/fondue/pull/2751) [`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: swicth to oxc and tsgo

- Updated dependencies [[`8956674`](https://github.com/Frontify/fondue/commit/895667407fef3342faba25780ba96967b0bde73b)]:
  - @frontify/fondue-tokens@5.0.3

## 7.1.0

### Minor Changes

- [#2734](https://github.com/Frontify/fondue/pull/2734) [`694887d`](https://github.com/Frontify/fondue/commit/694887dd63c319434d76cbdc3333d86b0be0e7aa) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: migrate the charts package to use scss instead of tailwind

### Patch Changes

- Updated dependencies [[`ec9720e`](https://github.com/Frontify/fondue/commit/ec9720e81bf8dcbae59b98a02e5eb463936e2923)]:
  - @frontify/fondue-tokens@5.0.2

## 7.0.1

### Patch Changes

- [#2725](https://github.com/Frontify/fondue/pull/2725) [`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`b3e7022`](https://github.com/Frontify/fondue/commit/b3e70226b652adea0881099e19dae320e33e7e4f)]:
  - @frontify/fondue-tokens@5.0.1

## 7.0.0

### Major Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: release all packages

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adjust chart crosshair color token

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

### Patch Changes

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - update chart tokens

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: merge main into v13

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Update charts with new tokens

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- [#2610](https://github.com/Frontify/fondue/pull/2610) [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669) Thanks [@noahwaldner](https://github.com/noahwaldner)! - chore: update dependencies

- Updated dependencies [[`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669), [`b4e77b9`](https://github.com/Frontify/fondue/commit/b4e77b9aed5c78aecdeb2de98e9634dc9951f669)]:
  - @frontify/fondue-tokens@5.0.0

## 7.0.0-rc.7

### Patch Changes

- [#2609](https://github.com/Frontify/fondue/pull/2609) [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`7952ccf`](https://github.com/Frontify/fondue/commit/7952ccf0083efddcbf3ff453430981d18da2fb3b), [`0ab6e64`](https://github.com/Frontify/fondue/commit/0ab6e64e3bdf1198f89f7d946c44cad003185d2a)]:
  - @frontify/fondue-tokens@5.0.0-rc.6

## 7.0.0-rc.6

### Major Changes

- [#2596](https://github.com/Frontify/fondue/pull/2596) [`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: downgrade immer to fix issue with hotkeys

### Patch Changes

- Updated dependencies [[`f62de74`](https://github.com/Frontify/fondue/commit/f62de743188570ce7fe3cb1b9e3a00f2823e7354)]:
  - @frontify/fondue-tokens@5.0.0-rc.5

## 7.0.0-rc.5

### Major Changes

- [#2594](https://github.com/Frontify/fondue/pull/2594) [`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874) Thanks [@github-actions](https://github.com/apps/github-actions)! - chore: release all packages

### Patch Changes

- Updated dependencies [[`049e77d`](https://github.com/Frontify/fondue/commit/049e77df0875a20fd00ec4c570a9f02b0252d874)]:
  - @frontify/fondue-tokens@5.0.0-rc.4

## 7.0.0-rc.4

### Major Changes

- [#2583](https://github.com/Frontify/fondue/pull/2583) [`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: upgrade `@types/react`and adjust legacy `TooltipIcon` to work with new icons

### Patch Changes

- Updated dependencies [[`0b953d7`](https://github.com/Frontify/fondue/commit/0b953d7e0098cefc60a845fd67e0b8d46fb5098c)]:
  - @frontify/fondue-tokens@5.0.0-rc.3

## 7.0.0-rc.3

### Major Changes

- [#2525](https://github.com/Frontify/fondue/pull/2525) [`810a2ba`](https://github.com/Frontify/fondue/commit/810a2baf8808d08b6d06fa223134834f9f07f33e) Thanks [@github-actions](https://github.com/apps/github-actions)! - fix: adjust chart crosshair color token

## 7.0.0-rc.2

### Patch Changes

- Updated dependencies [[`9a63275`](https://github.com/Frontify/fondue/commit/9a63275ad8914610f653a8aa7cc9b1cd44987b46), [`a76c463`](https://github.com/Frontify/fondue/commit/a76c4633c16d22d38ee987dc790bec8cfded30b5)]:
  - @frontify/fondue-tokens@5.0.0-rc.2

## 7.0.0-rc.1

### Patch Changes

- [#2492](https://github.com/Frontify/fondue/pull/2492) [`f5785d1`](https://github.com/Frontify/fondue/commit/f5785d1155c4b295573cd8fbdb88114b1ecaef1e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- [`06016db`](https://github.com/Frontify/fondue/commit/06016db7131d2611dad9b88115e80c9fe9d2051e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: merge main into v13

- Updated dependencies [[`f5785d1`](https://github.com/Frontify/fondue/commit/f5785d1155c4b295573cd8fbdb88114b1ecaef1e), [`06016db`](https://github.com/Frontify/fondue/commit/06016db7131d2611dad9b88115e80c9fe9d2051e)]:
  - @frontify/fondue-tokens@5.0.0-rc.1

## 7.0.0-rc.0

### Patch Changes

- Updated dependencies [[`4660ad7`](https://github.com/Frontify/fondue/commit/4660ad71917f8d9d27f8e64d4d30a0ffc32813fd), [`0038587`](https://github.com/Frontify/fondue/commit/0038587d4cd59cf13331b750aaaf9ebbe97cc0d2)]:
  - @frontify/fondue-tokens@5.0.0-rc.6

## 7.0.0-beta.5

### Patch Changes

- [#2440](https://github.com/Frontify/fondue/pull/2440) [`1812186`](https://github.com/Frontify/fondue/commit/181218691da26a629dcbf992bae405f769879ff8) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - update chart tokens

- Updated dependencies [[`18c3e1e`](https://github.com/Frontify/fondue/commit/18c3e1e75d69b7f4fb2ce68f8eb1d9a8fab9a3a7)]:
  - @frontify/fondue-tokens@5.0.0-beta.5

## 7.0.0-beta.4

### Patch Changes

- [#2395](https://github.com/Frontify/fondue/pull/2395) [`432b29b`](https://github.com/Frontify/fondue/commit/432b29b1ae4eb874cdd51b9f6b3b562970b04c62) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Update charts with new tokens

- [#2394](https://github.com/Frontify/fondue/pull/2394) [`6e7dd18`](https://github.com/Frontify/fondue/commit/6e7dd18ce96b8680409f9099e7dc57e1dea9ae8e) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`6e7dd18`](https://github.com/Frontify/fondue/commit/6e7dd18ce96b8680409f9099e7dc57e1dea9ae8e)]:
  - @frontify/fondue-tokens@5.0.0-beta.4

## 7.0.0-beta.3

### Patch Changes

- Updated dependencies [[`52b9562`](https://github.com/Frontify/fondue/commit/52b956216715ba7a78c7c434f7e7344a314d2e0c)]:
  - @frontify/fondue-tokens@5.0.0-beta.3

## 7.0.0-beta.2

### Patch Changes

- Updated dependencies [[`4dbed1d`](https://github.com/Frontify/fondue/commit/4dbed1d68a1fbd19a368cc81713ecf893ec635a3)]:
  - @frontify/fondue-tokens@5.0.0-beta.2

## 7.0.0-beta.1

### Patch Changes

- Updated dependencies [[`56ebddd`](https://github.com/Frontify/fondue/commit/56ebddd2e0851ffdd539137c949e82384e752ae2)]:
  - @frontify/fondue-tokens@5.0.0-beta.1

## 7.0.0-beta.0

### Major Changes

- [#2302](https://github.com/Frontify/fondue/pull/2302) [`d010cb5`](https://github.com/Frontify/fondue/commit/d010cb53242c9d9e9112bb369a9af975189ba36a) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: overhauled token generation and switched to new token set

### Patch Changes

- Updated dependencies [[`d010cb5`](https://github.com/Frontify/fondue/commit/d010cb53242c9d9e9112bb369a9af975189ba36a)]:
  - @frontify/fondue-tokens@5.0.0-beta.0

## 6.0.5

### Patch Changes

- [#2489](https://github.com/Frontify/fondue/pull/2489) [`8e261ee`](https://github.com/Frontify/fondue/commit/8e261ee93694bf5ad67e65775c5a990620c3db42) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`8e261ee`](https://github.com/Frontify/fondue/commit/8e261ee93694bf5ad67e65775c5a990620c3db42)]:
  - @frontify/fondue-tokens@4.2.3

## 6.0.4

### Patch Changes

- [#2404](https://github.com/Frontify/fondue/pull/2404) [`5d00d5d`](https://github.com/Frontify/fondue/commit/5d00d5dfcd8e24644453e548ef61026d31de37a9) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Fix crosshair/glyphs overlapping

## 6.0.3

### Patch Changes

- [#2396](https://github.com/Frontify/fondue/pull/2396) [`7def15f`](https://github.com/Frontify/fondue/commit/7def15fb79246b04474cd10d0d03e13a63585366) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix: adress issues with typing and color tokens in v12.12.0

## 6.0.2

### Patch Changes

- [#2390](https://github.com/Frontify/fondue/pull/2390) [`f0fb18c`](https://github.com/Frontify/fondue/commit/f0fb18c10b63df0962c860f12da249799ea37dfe) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - add base z-index to chart containers

- [#2377](https://github.com/Frontify/fondue/pull/2377) [`b8331f6`](https://github.com/Frontify/fondue/commit/b8331f6c0ef3bedd7e2d4ac0575ca069d75734d0) Thanks [@jcosta33](https://github.com/jcosta33)! - chore: dep updates and linting

- [#2393](https://github.com/Frontify/fondue/pull/2393) [`ac3f322`](https://github.com/Frontify/fondue/commit/ac3f322dc5490b98c4785720e879a5bef434467f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`b8331f6`](https://github.com/Frontify/fondue/commit/b8331f6c0ef3bedd7e2d4ac0575ca069d75734d0), [`ac3f322`](https://github.com/Frontify/fondue/commit/ac3f322dc5490b98c4785720e879a5bef434467f)]:
  - @frontify/fondue-tokens@4.2.1

## 6.0.1

### Patch Changes

- [#2337](https://github.com/Frontify/fondue/pull/2337) [`6cea6e7`](https://github.com/Frontify/fondue/commit/6cea6e78659f9158360b5bf539d2bf7c7bc7be2b) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - fix chart labels overlap

## 6.0.0

### Patch Changes

- Updated dependencies [[`ca6ce9c`](https://github.com/Frontify/fondue/commit/ca6ce9cc96d683816c8229c03cc8cd270b216d52)]:
  - @frontify/fondue-tokens@4.2.0

## 5.0.3

### Patch Changes

- [#2289](https://github.com/Frontify/fondue/pull/2289) [`055ef67`](https://github.com/Frontify/fondue/commit/055ef676bd3a5d01f3243f732b4f80e18bd9085f) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies and revert `vite`

- Updated dependencies [[`055ef67`](https://github.com/Frontify/fondue/commit/055ef676bd3a5d01f3243f732b4f80e18bd9085f)]:
  - @frontify/fondue-tokens@4.1.3

## 5.0.2

### Patch Changes

- [#2278](https://github.com/Frontify/fondue/pull/2278) [`a2d5f2f`](https://github.com/Frontify/fondue/commit/a2d5f2fb5488e82ea60d5d3a2aadc25401f60ab0) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update deps

- Updated dependencies [[`a2d5f2f`](https://github.com/Frontify/fondue/commit/a2d5f2fb5488e82ea60d5d3a2aadc25401f60ab0)]:
  - @frontify/fondue-tokens@4.1.2

## 5.0.1

### Patch Changes

- Updated dependencies [[`af436e4`](https://github.com/Frontify/fondue/commit/af436e4404d21ec60c0555addff3bbfc466d484f)]:
  - @frontify/fondue-tokens@4.1.1

## 5.0.0

### Patch Changes

- Updated dependencies [[`666e107`](https://github.com/Frontify/fondue/commit/666e107602211594e4e9c923ffd440e840eefeff)]:
  - @frontify/fondue-tokens@4.1.0

## 4.0.0

### Patch Changes

- [#2229](https://github.com/Frontify/fondue/pull/2229) [`d1b05bc`](https://github.com/Frontify/fondue/commit/d1b05bcae684ba18bfe0dad83e4f7427e5fcad47) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Add default fallback margin for charts

- [#2223](https://github.com/Frontify/fondue/pull/2223) [`f88df50`](https://github.com/Frontify/fondue/commit/f88df50506925b4efc7595112e22bb004d0be2b0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: use diatype as primary font

- Updated dependencies [[`f88df50`](https://github.com/Frontify/fondue/commit/f88df50506925b4efc7595112e22bb004d0be2b0)]:
  - @frontify/fondue-tokens@4.0.0

## 3.0.0

### Minor Changes

- [#2188](https://github.com/Frontify/fondue/pull/2188) [`f9bf3d3`](https://github.com/Frontify/fondue/commit/f9bf3d3de65fa2f0b731f4c4ade77768f20d8d16) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: remove tokens from css bundles

### Patch Changes

- Updated dependencies [[`0901044`](https://github.com/Frontify/fondue/commit/0901044f3a7f655f658cbac63772798b4e8a9df6), [`a19a7c6`](https://github.com/Frontify/fondue/commit/a19a7c67a32bf057852ad2779f3543564678b140)]:
  - @frontify/fondue-tokens@3.7.0

## 2.0.0

### Patch Changes

- [#2177](https://github.com/Frontify/fondue/pull/2177) [`1a34562`](https://github.com/Frontify/fondue/commit/1a34562cd30c6c317d147c29ef52d90094d19f12) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`101b4cd`](https://github.com/Frontify/fondue/commit/101b4cd8b467d9fb731f83698751af6b862e7cb3), [`1a34562`](https://github.com/Frontify/fondue/commit/1a34562cd30c6c317d147c29ef52d90094d19f12)]:
  - @frontify/fondue-tokens@3.6.0

## 1.8.19

### Patch Changes

- [#2120](https://github.com/Frontify/fondue/pull/2120) [`c6e4fb2`](https://github.com/Frontify/fondue/commit/c6e4fb26fa0a6d8b8c8583681e02d2d27fcfb400) Thanks [@joewoodson](https://github.com/joewoodson)! - set tooltip description word-break to all

## 1.8.18

### Patch Changes

- [#2115](https://github.com/Frontify/fondue/pull/2115) [`fd1da3c`](https://github.com/Frontify/fondue/commit/fd1da3c3761db295fa7ad6d86d02c278d833e10a) Thanks [@joewoodson](https://github.com/joewoodson)! - adjust chart tooltip styling to accomodate very long titles used in combination with tooltip preview images

## 1.8.17

### Patch Changes

- [#2096](https://github.com/Frontify/fondue/pull/2096) [`973a8c5`](https://github.com/Frontify/fondue/commit/973a8c5b2c837d6842fe93c662f428fcf5a33064) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - add support for image rendering inside tooltips

## 1.8.16

### Patch Changes

- [#2085](https://github.com/Frontify/fondue/pull/2085) [`7c39542`](https://github.com/Frontify/fondue/commit/7c39542df14f8c3cb3db82197f1405504caf9dfa) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

- [#2089](https://github.com/Frontify/fondue/pull/2089) [`064db3d`](https://github.com/Frontify/fondue/commit/064db3d1e4bdb9a2df2516bd618c2488eb554223) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update more deps

- Updated dependencies [[`7c39542`](https://github.com/Frontify/fondue/commit/7c39542df14f8c3cb3db82197f1405504caf9dfa), [`064db3d`](https://github.com/Frontify/fondue/commit/064db3d1e4bdb9a2df2516bd618c2488eb554223)]:
  - @frontify/fondue-tokens@3.5.8

## 1.8.15

### Patch Changes

- [#2055](https://github.com/Frontify/fondue/pull/2055) [`ad7ece2`](https://github.com/Frontify/fondue/commit/ad7ece27e40a8b33e960d4e9ddc358b38a04d8c7) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - fix: prevent overlap of label and percent on PieChart

## 1.8.14

### Patch Changes

- [#2033](https://github.com/Frontify/fondue/pull/2033) [`48a6604`](https://github.com/Frontify/fondue/commit/48a660495177a065126c7ab1d700175cc7104961) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`48a6604`](https://github.com/Frontify/fondue/commit/48a660495177a065126c7ab1d700175cc7104961)]:
  - @frontify/fondue-tokens@3.5.7

## 1.8.13

### Patch Changes

- [#2022](https://github.com/Frontify/fondue/pull/2022) [`3db4385`](https://github.com/Frontify/fondue/commit/3db4385c2e3f92f2cd4cce12d3d6c8abaad4b326) Thanks [@jose-costa-frontify](https://github.com/jose-costa-frontify)! - chore: update dependencies

- Updated dependencies [[`3db4385`](https://github.com/Frontify/fondue/commit/3db4385c2e3f92f2cd4cce12d3d6c8abaad4b326)]:
  - @frontify/fondue-tokens@3.5.6

## 1.8.12

### Patch Changes

- [#1997](https://github.com/Frontify/fondue/pull/1997) [`e0d63ca`](https://github.com/Frontify/fondue/commit/e0d63ca91dc19dc22afad711eabe64b31f888809) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Tooltip value context changes

- Updated dependencies [[`0c43841`](https://github.com/Frontify/fondue/commit/0c43841f4d3244fccdf4beb5cd5daa16841f61a8)]:
  - @frontify/fondue-tokens@3.5.5

## 1.8.11

### Patch Changes

- [#1982](https://github.com/Frontify/fondue/pull/1982) [`386999e`](https://github.com/Frontify/fondue/commit/386999ee4c4bfea7a348cd81db90af3070f4ba3e) Thanks [@joseazevedo88](https://github.com/joseazevedo88)! - Update fondue charts tooltip

## 1.8.10

### Patch Changes

- [#1968](https://github.com/Frontify/fondue/pull/1968) [`032dfff`](https://github.com/Frontify/fondue/commit/032dfffb1b7eed0dafbb6e12f7aa16a74f34b2a6) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`032dfff`](https://github.com/Frontify/fondue/commit/032dfffb1b7eed0dafbb6e12f7aa16a74f34b2a6)]:
  - @frontify/fondue-tokens@3.5.4

## 1.8.9

### Patch Changes

- [#1957](https://github.com/Frontify/fondue/pull/1957) [`6e96909`](https://github.com/Frontify/fondue/commit/6e96909c6dd8626b567372da6b0051f1b17e736a) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update dependencies

- Updated dependencies [[`6e96909`](https://github.com/Frontify/fondue/commit/6e96909c6dd8626b567372da6b0051f1b17e736a)]:
  - @frontify/fondue-tokens@3.5.3

## 1.8.8

### Patch Changes

- [#1951](https://github.com/Frontify/fondue/pull/1951) [`077dfdc`](https://github.com/Frontify/fondue/commit/077dfdcb08e3efaa281d80df8e1e7005b2051384) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: prevent `lodash-es` from being bundled

## 1.8.7

### Patch Changes

- [#1949](https://github.com/Frontify/fondue/pull/1949) [`8e9e866`](https://github.com/Frontify/fondue/commit/8e9e866a908f3ee8996c985b8a20ed4a77d31cf4) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: mark `lodash-es` as external and import treeshaked file

## 1.8.6

### Patch Changes

- [#1942](https://github.com/Frontify/fondue/pull/1942) [`a8ee090`](https://github.com/Frontify/fondue/commit/a8ee09064bbc94ff59ac3090679360bd88c0b1e7) Thanks [@julianiff](https://github.com/julianiff)! - chore: remove react spring

## 1.8.5

### Patch Changes

- [#1922](https://github.com/Frontify/fondue/pull/1922) [`3690a68`](https://github.com/Frontify/fondue/commit/3690a6830f220aeb0216c3aa3c5ab6ddfb4520cf) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: bump dependencies

- Updated dependencies [[`3690a68`](https://github.com/Frontify/fondue/commit/3690a6830f220aeb0216c3aa3c5ab6ddfb4520cf)]:
  - @frontify/fondue-tokens@3.5.2

## 1.8.4

### Patch Changes

- [#1827](https://github.com/Frontify/fondue/pull/1827) [`0c37185`](https://github.com/Frontify/fondue/commit/0c371857c3f7e897cb9f9699668ba1304cfaac69) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: move Fondue Tokens to `peerDependencies` to avoid duplication

- Updated dependencies [[`0c37185`](https://github.com/Frontify/fondue/commit/0c371857c3f7e897cb9f9699668ba1304cfaac69)]:
  - @frontify/fondue-tokens@3.5.1

## 1.8.3

### Patch Changes

- [#1822](https://github.com/Frontify/fondue/pull/1822) [`3470a6a`](https://github.com/Frontify/fondue/commit/3470a6a9671d39fc40c0939bc48df0e8f49bdeeb) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: add missing dependencies to `external`

- [#1822](https://github.com/Frontify/fondue/pull/1822) [`3470a6a`](https://github.com/Frontify/fondue/commit/3470a6a9671d39fc40c0939bc48df0e8f49bdeeb) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - refactor: replace `lodash` by `lodash-es`

## 1.8.2

### Patch Changes

- [#1820](https://github.com/Frontify/fondue/pull/1820) [`65a6163`](https://github.com/Frontify/fondue/commit/65a61630c01b2e0492352df44d1956d902543c45) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - fix: remove deep import from visx as it causes problems

## 1.8.1

### Patch Changes

- [#1816](https://github.com/Frontify/fondue/pull/1816) [`fcb84f3`](https://github.com/Frontify/fondue/commit/fcb84f3d269ceba04a282c27c8548dd62699d439) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - chore: update `@visx/hierarchy`

## 1.8.0

### Minor Changes

- [#1807](https://github.com/Frontify/fondue/pull/1807) [`fc35a50`](https://github.com/Frontify/fondue/commit/fc35a509e641604eaf2a4b644c573929c3440be3) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor: Finalized Monorepo transition, added subexport for new components, added contribution guidelines and readme

### Patch Changes

- [#1806](https://github.com/Frontify/fondue/pull/1806) [`246dfb8`](https://github.com/Frontify/fondue/commit/246dfb8112b68341de8cfd25a71cf3729848395d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: add packages sub-export to `@frontify/fondue`

- Updated dependencies [[`fc35a50`](https://github.com/Frontify/fondue/commit/fc35a509e641604eaf2a4b644c573929c3440be3), [`4fa8007`](https://github.com/Frontify/fondue/commit/4fa8007bf973494ff4621f526d8f2919115f95ff)]:
  - @frontify/fondue-tokens@3.5.0
