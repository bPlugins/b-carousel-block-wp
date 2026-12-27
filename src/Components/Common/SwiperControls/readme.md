# SwiperControls

Navigation and pagination for the carousel (swiper/react). The arrows and pagination render as **siblings** of `<Swiper>` inside a `.bicbSlider` wrapper, so they can sit outside the track (`.swiper` hides overflow).

This is frontend-safe and ships in `view.js`. It imports only `react`, `@wordpress/i18n` and `bpl-tools/utils`.

## Settings (inside `carouselOptions`)

```js
navigation: { inDesktop, inTablet, inMobile, style: 'plain'|'circle'|'square', position: 'sides-inside'|'sides-outside'|'center-split'|'top-left'|'top-right'|'bottom-left'|'bottom-center'|'bottom-right', inside, size, iconSize, colors: { color, bg, border }, hoverColors: { color, bg, border },
	nextColors: { color, bg, border }, nextHoverColors: { color, bg, border }, labels: { prev, next }, splitGap, borderWidth }
pagination: { inDesktop, inTablet, inMobile, clickable, border, type: 'bullets'|'pills'|'fraction'|'progressbar', mobileType, position: 'bottom-inside'|'bottom-outside'|'top-outside'|'left-center'|'right-center', align: 'left'|'center'|'right', inside, direction: 'horizontal'|'vertical', size, colors: { color, activeColor } }
```

Any other saved value (e.g. one saved by the Premium version) falls back to the default look: plain arrows at `sides-inside`, bullets at `bottom-inside`. The saved attribute itself is never changed.

- `nextColors` / `nextHoverColors`: Next arrow only; an empty key follows the shared colours (hover falls back to `nextColors`).
- `labels`: the arrows' accessible names. `splitGap` (default 120px, plain or `{ desktop, tablet, mobile }`): distance between the `center-split` pair. `borderWidth`: circle/square only (default 1px).
- `left-center` / `right-center`: a column over the track edge (`inside`, default true) or in its own side band (`inside: false`). Bullets and pills always stack there; at `bottom-inside`, `direction: 'vertical'` stacks them. The top/bottom-outside bands stay one row.
- `mobileType`: a different type at the mobile breakpoint. The hook reads the media query from the carousel's own document and remounts the controls when it flips.

The top-level `isPrevNext` and `isPage` attributes switch the controls on and off.

## Use

1. `resolveControls(carouselOptions, legacy, defaults)` fills missing keys: block.json default → legacy `prevNextSize`, `prevNextColor`, `pageSize`, `pageColor` → saved key.
2. `useSwiperControls({ navigation, pagination, isNavigation, isPagination, items, labels })` returns `{ wrapperClass, swiperProps, controls, remountKey }`. Put `wrapperClass` and `key={remountKey}` on the wrapper, spread `swiperProps` on `<Swiper>` and `controls` on `<SwiperControls>`.
3. `getControlsCSS({ selector, navigation, pagination, isNavigation, isPagination })` returns the per-block CSS.

## Swiper caveats

- **Refs timing.** swiper/react creates the instance during the first render and runs `init` in a layout effect. The hook passes `prevEl/nextEl/el: null` (`undefined` would make swiper/react draw its own buttons) and assigns the real elements in `onBeforeInit`. `<SwiperControls>` must render **in the same commit** as `<Swiper>`, before it.
- **No live re-init.** swiper/react does not re-initialise navigation/pagination when their props change, so changing the type, clickable or on/off needs a new instance: that is what `remountKey` is for. Colours, sizes, positions and alignment are CSS-only.
- **Loop.** With `loop`, Swiper renders one bullet per slide. Without it, one per snap, which can be fewer than the items when `slidesPerView > 1`.
- Swiper's `.swiper-pagination-*` rules also match. The scss uses 4+ class selectors so its placement wins in any load order.

## Wrapper classes (`wrapperClass`)

Each class is printed twice, plain and with the `bicb` prefix (`pairClasses()` in `src/utils/classNames.js`): the plugin's CSS uses the prefixed one, the plain one stays for custom CSS.

| Class | When |
| --- | --- |
| `bicbSlider` | always |
| `bicbHasNav`, `bicbNavStyle{Plain\|Circle\|Square}`, `bicbNavPos{Position}` | arrows on |
| `bicbNavInside` / `bicbNavOutside` | top-*/bottom-* rows (from `inside`); `bicbNavOutside` also for `sides-outside` |
| `bicbHasPag`, `bicbPagType{Type}`, `bicbPagPos{Position}` | pagination on |
| `bicbPagAlign{Left\|Center\|Right}` | pagination not `*-center` |
| `bicbPagDirVertical` | the pagination stacks |
| `bicbPagOutside` | left/right-center with `inside: false` |

## CSS variables (set on the wrapper by `getControlsCSS`)

`--bicb-nav-size`, `--bicb-nav-icon-size`, `--bicb-nav-color`, `--bicb-nav-bg`, `--bicb-nav-border`, `--bicb-nav-hover-color`, `--bicb-nav-hover-bg`, `--bicb-nav-hover-border`, `--bicb-nav-border-width`, `--bicb-nav-radius`, `--bicb-nav-split-gap`, `--bicb-pag-size`, `--bicb-pag-color`, `--bicb-pag-active`, `--bicb-pad-top`, `--bicb-pad-bottom`, `--bicb-pad-x` (reserved bands), `--bicb-band-left`, `--bicb-band-right` (side bands).
