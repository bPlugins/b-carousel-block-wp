# SwiperControls

Shared navigation and pagination for Swiper-based (swiper/react v11) bPlugins carousels. The arrows and pagination render as **siblings** of `<Swiper>` inside a `.bicbSlider` wrapper, so they can sit outside the track (`.swiper` hides overflow).

This is frontend-safe and ships in `view.js`. It imports only `react` and `bpl-tools/utils`. Import it from this folder, **not** from the `Components` barrel, which pulls in `@wordpress/*`.

```js
import { useSwiperControls, SwiperControls, getControlsCSS, resolveControls } from '../../../../bpl-tools/Components/SwiperControls';
```

## Settings (inside `carouselOptions`)

```js
navigation: { inTablet, inMobile, style: 'plain'|'circle'|'square'|'text', position: 'sides-inside'|'sides-outside'|'center-split'|'top-left'|'top-right'|'bottom-left'|'bottom-center'|'bottom-right'|'custom', inside, customPosition: { top, right, bottom, left }, size, iconSize, colors: { color, bg, border }, hoverColors: { color, bg, border },
	nextColors: { color, bg, border }, nextHoverColors: { color, bg, border }, labels: { prev, next }, splitGap, borderWidth }
pagination: { inTablet, inMobile, clickable, dynamicBullets, border, type: 'bullets'|'pills'|'numbers'|'fraction'|'progressbar'|'thumbs'|'tabs', position: 'bottom-inside'|'bottom-outside'|'top-outside'|'left-center'|'right-center'|'with-navigation'|'custom', align: 'left'|'center'|'right', customPosition, size, colors: { color, activeColor, activeBg }, autoplayProgress,
	inside, direction: 'horizontal'|'vertical', tabsStyle: 'underline'|'pill'|'outline'|'numbered', tabsSubtitle, animateNumbers, activeScale, useAccent, barWidth, thumbs: { width, height, radius, gap, opacity, activeOpacity, activeScale } }
pagination2: { enabled, …the same keys as pagination except dynamicBullets/barWidth; 'with-navigation' is not a position }
```

Every key added after the first release is optional and its absence is the old look:

- `nextColors` / `nextHoverColors`: Next arrow only; an empty key follows the shared colours (hover falls back to `nextColors`).
- `labels`: wording of the `text` style. `splitGap` (default 120px): distance between the `center-split` pair. `borderWidth`: circle/square only (default 1px).
- `left-center` / `right-center`: a column over the track edge (`inside`, default true) or in its own side band (`inside: false`). These positions always stack; inside the track (`bottom-inside`) or at `custom` offsets `direction: 'vertical'` stacks bullets, pills, numbers, thumbs and tabs (not fraction/progressbar). The top/bottom-outside bands and the slot between the arrows stay one row, whatever `direction` says. Dynamic bullets switch off in a column.
- `autoplayProgress`: bullets, pills, progressbar, numbers, tabs (underline) and fraction (a line under the counter).
- `tabsStyle`, `tabsSubtitle` (item caption under the title) and `colors.activeBg` style the tabs. The plain underline tab keeps its original markup.
- `animateNumbers`: fraction only; the current number rolls up (or down) a line. No roll with `prefers-reduced-motion`.
- `activeScale`: bullets/pills (not dynamic). `thumbs.activeScale` > 1 widens a scrolling strip's padding (`--bicb-thumb-pad`) so the card isn't clipped. `thumbs`: card size etc.; a custom size or a column makes the strip scroll to the active card.
- `useAccent`: the active colour becomes `var(--bicb-accent, activeColor)`. The hook copies `--bicb-accent` from the active slide (or an element inside it with that inline variable) onto the pagination elements on every slide change.
- `pagination2`: a second indicator (typically a fraction counter beside bullets). Swiper drives one pagination only, so `bindPagination2` draws this one and syncs it on Swiper's events, with Swiper's class names, so the scss styles both. Pass it to the hook and `getControlsCSS` as `pagination2`; when omitted, both read the copy `resolveControls` attaches to `pagination` as a non-enumerable `pagination2` property (never saved).

- Per device (a plain value = desktop, inherited by tablet then mobile): `inDesktop` (default true) beside `inTablet`/`inMobile`; `customPosition` flat or `{ desktop, tablet, mobile }` boxes (a device box with any side set replaces the inherited box whole); `navigation.splitGap` plain or `{ desktop, tablet, mobile }`; `pagination.thumbs.tablet` / `.mobile` = `{ width, height, gap }`.
- `pagination.mobileType`: a different type at the mobile breakpoint (e.g. tabs → bullets). The hook reads the media query from the carousel's own document and remounts the controls when it flips.
- Numbers: `colors.bg`, `colors.activeBg` and `radius` draw each number as a box (the active underline hides with `activeBg`).
- Thumbs, tabs and numbers strips never outgrow their box: the hook toggles `.isOverflow` while the items are wider than it, so the row scrolls from the first item and keeps the active one in view. Horizontal tabs keep equal widths while their labels fit, otherwise each keeps its label (up to 20em).

The top-level `isPrevNext` and `isPage` attributes still switch the controls on and off.

## 1. Resolve the attributes once

Saved posts have `navigation`/`pagination` objects without the new keys. They may also carry the old `prevNextSize`, `prevNextColor`, `pageSize` and `pageColor` attributes.

```js
import metadata from '../../block.json';

const defaults = metadata.attributes.carouselOptions.default;

export const resolveAttributes = attributes => {
	const { carouselOptions, prevNextSize, prevNextColor, pageSize, pageColor } = attributes;

	return {
		...attributes,
		carouselOptions: resolveControls(carouselOptions, { prevNextSize, prevNextColor, pageSize, pageColor }, { navigation: defaults.navigation, pagination: defaults.pagination })
	};
};
```

Precedence: block.json default → legacy value (only for keys missing from the saved object) → saved key. `colors`, `hoverColors` and `custom` are deep-merged. `pageColor` also gives the inactive colour: `#rgb`/`#rrggbb` + `40` alpha, the same as the shipped default `#146ef540`.

## 2. Layout (e.g. `Default.js`)

```jsx
const { carouselOptions, carousels, isPrevNext, isPage } = resolveAttributes(attributes);
const { navigation, pagination, autoplayOptions } = carouselOptions;
const isAutoplay = autoplayOptions?.enabled;

const { wrapperClass, swiperProps, controls, remountKey } = useSwiperControls({
	navigation, pagination,
	isNavigation: isPrevNext, isPagination: isPage,
	items: carousels, autoplay: isAutoplay
});

return <div className={wrapperClass} key={remountKey}>
	<Swiper
		{...otherProps}
		modules={[Autoplay, Navigation, Pagination /* … */]}
		{...swiperProps}
	>
		{/* slides */}
	</Swiper>

	<SwiperControls {...controls} />
</div>;
```

- Spread `swiperProps` **after** your own props. Do not pass your own `navigation`, `pagination` or `onBeforeInit`. If you need `onBeforeInit` yourself, call `swiperProps.onBeforeInit(swiper)` from inside it.
- `labels` (optional hook argument) overrides the translated defaults (`__()`, text domain `b-carousel-block`; wp-i18n is a view-script dependency): `{ prev, next, prevAria: 'Previous slide', nextAria: 'Next slide', goTo: 'Go to slide %d', slide: 'Slide %d' }`.
- Clickable bullets are `<button>`s with a "Go to slide N: label" `aria-label`; the active one gets `aria-current="true"`. With `clickable: false` they are plain `<span>`s (no focus stop, no label).
- Item labels: tabs show `item.title || item.caption` (falling back to "Slide N"). Numbers show `01`, `02`… and put the label in `aria-label`. Thumbs use `item.thumbnail.url`, falling back to `item.image.url`; the thumb `alt` is `item.title || item.image.alt || item.thumbnail.alt`. With no URL the thumb shows the slide number.

## 3. Style (e.g. `Style.js`)

```js
${getControlsCSS({ selector: `#${id} .bicbSlider`, navigation, pagination, isNavigation: isPrevNext, isPagination: isPage })}
```

Remove the old `.swiper-pagination` and `.swiper-button-*` rules from the block. Move any width or centering of the carousel from `.swiper` onto the wrapper, because the controls are positioned against the wrapper.

## Swiper caveats

- **Refs timing.** swiper/react creates the instance during the first render and runs `init` in a layout effect. The hook passes `prevEl/nextEl/el: null`. Using `null` rather than `undefined` stops swiper/react from drawing its own buttons. The real elements are assigned in `onBeforeInit`, and Swiper reads them on its `init` event. `<SwiperControls>` must therefore render **in the same commit** as `<Swiper>`. Do not mount it conditionally later.
- **No live re-init.** swiper/react does not re-initialise navigation/pagination when their props change: it only `Object.assign`s the params. Changing the type, clickable, dynamicBullets, autoplayProgress, on/off, or moving into or out of `with-navigation` therefore needs a new instance. Put `key={remountKey}` on the wrapper. That remounts both the Swiper and the control elements, which Swiper has already decorated. Colours, sizes, positions and alignment are CSS-only and never remount.
- **Labels and thumbs** are redrawn in place when items change, so typing a slide title does not remount the Swiper.
- **Loop.** With `loop`, Swiper renders one bullet per real slide (`ceil(slides / slidesPerGroup)`). Without it, Swiper renders one bullet per snap (`snapGrid.length`), which can be fewer than the items when `slidesPerView > 1`. Tab and thumb labels follow the first slide of each snap.
- **Dynamic bullets** apply to `bullets` only. Swiper fixes the box width and offsets the bullets, so they keep margins (not `gap`).
- **Autoplay progress.** Swiper's `autoplayTimeLeft` reports time *left* (1 → 0). The hook writes `--bicb-progress` = 1 − that value on the pagination element. It runs in the editor too.
- If `swiper/css` is loaded, its `.swiper-pagination-*` rules also match. The scss uses 4+ class selectors so its placement wins in any load order.

## Wrapper classes (`wrapperClass`)

| Class | When |
| --- | --- |
| `bicbSlider` | always |
| `hasNav`, `navStyle{Plain\|Circle\|Square\|Text}`, `navPos{Position}` (PascalCase value, via `camelClass`) | arrows on |
| `navInside` / `navOutside` | top-*/bottom-* rows (from `inside`); `navOutside` also for `sides-outside` |
| `hasPag`, `pagType{Type}`, `pagPos{Position}` | pagination on |
| `pagAlign{Left\|Center\|Right}` | pagination not `with-navigation` |
| `pagAutoplayProgress` | `autoplayProgress` and autoplay running (frontend) |
| `pagDirVertical` | the pagination stacks (side positions or `direction: 'vertical'`) |
| `pagOutside` | left/right-center with `inside: false` |
| `pagScroll` | thumbs with a custom card size, or stacked thumbs/tabs |
| `pagTabs{Pill\|Outline\|Numbered}` | tabs with a non-default `tabsStyle` |
| `hasPag2`, `pag2Type*`, `pag2Pos*`, `pag2Align*`, `pag2DirVertical`, `pag2Outside`, `pag2Scroll`, `pag2Tabs*`, `pag2AutoplayProgress` | the same, for the second pagination |

There are two effective-position rules. `with-navigation` without arrows falls back to `bottom-inside`. `with-navigation` with `sides-*` arrows turns the arrow group into `bottom-center`.

## Elements

```html
<div class="bicbSlider …">
	<div class="swiper">…</div>
	<div class="bicbSliderNav">
		<button class="bicbSliderNavPrev" aria-label="Previous">…</button>
		<!-- .bicbSliderPagination here when position is with-navigation -->
		<button class="bicbSliderNavNext" aria-label="Next">…</button>
	</div>
	<div class="bicbSliderPagination"></div>
	<div class="bicbSliderPagination2"></div> <!-- pagination2 only -->
</div>
```

Swiper adds its own state classes: `swiper-button-disabled` and `swiper-button-lock` on the buttons, and `swiper-pagination-bullet(-active)`, `swiper-pagination-{type}` and `swiper-pagination-lock` in the pagination. The bullet types add `bicbSliderPaginationPill|Number|Tab|Thumb`. Fraction adds `bicbSliderPaginationDivider`.

## CSS variables (set on the wrapper by `getControlsCSS`)

New, optional: `--bicb-nav-split-gap`, `--bicb-pag-active-bg`, `--bicb-pag-bar-width`, `--bicb-thumb-w|h|radius|gap|opacity|active-opacity`, `--bicb-band-left`/`--bicb-band-right` (side bands, added to the side padding). The Next arrow overrides the `--bicb-nav-*` colours on itself; the second pagination sets `--bicb-pag-size|color|active` on its own element.

`--bicb-nav-size`, `--bicb-nav-icon-size`, `--bicb-nav-color`, `--bicb-nav-bg`, `--bicb-nav-border`, `--bicb-nav-hover-color`, `--bicb-nav-hover-bg`, `--bicb-nav-hover-border`, `--bicb-nav-border-width`, `--bicb-nav-radius`, `--bicb-pag-size`, `--bicb-pag-color`, `--bicb-pag-active`, `--bicb-pad-top`, `--bicb-pad-bottom`, `--bicb-pad-x` (reserved bands), and `--bicb-progress` (runtime, on the pagination element).
