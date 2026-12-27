import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination, Keyboard, EffectFade, EffectCreative } from 'swiper/modules';

import { SwiperControls, useSwiperControls } from '../SwiperControls';

import Slide from '../Slide';
import { initAnimations } from '../../../Animation/runtime';
import { initLayers } from '../../../Layers/runtime';
import { hasImageAnimation } from '../../../ImageAnimation';
import { prefix } from '../../../utils/data';
import { getFreeCarouselOptions } from '../../../utils/functions';
import { pairClasses } from '../../../utils/classNames';
import { getDeviceValues } from '../responsive';
import { initCreativeDepth } from '../creativeDepth';

const modules = [Autoplay, Navigation, Pagination, Keyboard, EffectFade, EffectCreative];

// Reduced motion (frontend only; the editor canvas keeps its motion): no autoplay and instant slide changes, following the OS setting while the page is open.
// Done on the instance rather than through the props: swiper/react would replace params.autoplay with false, and the running autoplay then reads its delay from it
const watchReducedMotion = (swiper, { autoplay, speed }) => {
	const query = swiper.el?.ownerDocument?.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
	if (!query) {
		return;
	}

	const apply = () => {
		if (swiper.destroyed) {
			return;
		}
		const reduced = query.matches;

		swiper.params.speed = reduced ? 0 : speed;

		if (swiper.autoplay && swiper.params.autoplay) {
			swiper.params.autoplay.enabled = !reduced && autoplay;
			if (reduced) {
				swiper.autoplay.running && swiper.autoplay.stop();
			} else {
				autoplay && !swiper.autoplay.running && swiper.autoplay.start();
			}
		}
	};
	apply();

	query.addEventListener?.('change', apply);
	swiper.on('destroy', () => query.removeEventListener?.('change', apply));
};

const Default =({ attributes, initialSlide = 0, isBackend = false, device, emptyText = '', isNested = false }) => {
	const { source, carousels, carouselOptions, isPage, isPrevNext } = attributes;
	const { columns, columnGap, isLoop, allowTouchMove = true, speed, autoplayOptions, effect, keyboard = {}, navigation, pagination } = getFreeCarouselOptions(carouselOptions);
	const { enabled: isAutoplay, delay = 1.5 } = autoplayOptions || {};

	// A cleared range control saves null/undefined: fall back to the block.json defaults instead of NaN (no transition) or 0 (autoplay on every frame)
	const toSeconds = (val, fallback) => (0 <= parseFloat(val) ? parseFloat(val) : fallback);
	const speedMs = toSeconds(speed, 1.5) * 1000;
	// At speed 0 there is no transitionend for autoplay to wait for, so it stopped after the first step
	const autoplay = isAutoplay ? { ...autoplayOptions, delay: toSeconds(delay, 1.5) * 1000, ...(0 === speedMs ? { waitForTransition: false } : {}) } : false;

	// Fade shows one slide at a time: Swiper forces slidesPerView 1 for it, but the breakpoints would set the columns again and squeeze the slide into the first column
	const isSingleView = 'fade' === effect;
	// An empty device column count inherits the next larger device, like the other per-device options
	const desktopCols = parseInt(columns?.desktop) || 1;
	const cols = { desktop: desktopCols, tablet: parseInt(columns?.tablet) || desktopCols };
	cols.mobile = parseInt(columns?.mobile) || cols.tablet;
	const getColumns = key => (isSingleView ? 1 : cols[key] ?? cols.desktop);

	// columnGap is a number, or { desktop, tablet, mobile } that follows the same breakpoints as the columns
	const gaps = getDeviceValues(columnGap);
	const toGap = val => parseFloat(val) || 0;
	const breakpoints = gaps.isDevice ? { 641: { slidesPerView: getColumns('tablet'), spaceBetween: toGap(gaps.tablet) }, 1025: { slidesPerView: getColumns('desktop'), spaceBetween: toGap(gaps.desktop) } } : { 641: { slidesPerView: getColumns('tablet') }, 1025: { slidesPerView: getColumns('desktop') } };
	const spaceBetween = !gaps.isDevice ? columnGap : toGap(isBackend && device ? (gaps[device] ?? gaps.desktop) : gaps.mobile);

	// The arrow labels are their accessible names
	const { prev: prevLabel, next: nextLabel } = navigation.labels || {};
	const labels = { ...(prevLabel ? { prevAria: prevLabel } : {}), ...(nextLabel ? { nextAria: nextLabel } : {}) };

	// On the frontend an Image item with no picture yet would be a blank slide; drop it but keep each item's own index (bicbCarouselItem{index}, per-item CSS)
	const slides = (carousels || []).map((carousel, index) => ({ carousel, index })).filter(({ carousel }) => isBackend || 'blocks' === source || carousel?.image?.url);
	const items = slides.map(({ carousel }) => carousel);
	// Swiper's loop needs more slides than fit in one view, or it warns and skips; with too few items the carousel simply doesn't loop
	const isLoopable = isLoop && slides.length > Math.max(getColumns('desktop'), getColumns('tablet'), getColumns('mobile'));

	const { wrapperClass, swiperProps, controls, remountKey } = useSwiperControls({ navigation, pagination, isNavigation: isPrevNext, isPagination: isPage, items, labels });

	// Swiper mutates the control elements, so the whole wrapper remounts when the controls' structure changes
	return <div key={remountKey} className={wrapperClass}>
		{/* Before the Swiper on purpose: React attaches refs in tree order, and Swiper reads the arrow/pagination refs in its own layout effect */}
		<SwiperControls {...controls} />

		<Swiper
			{...swiperProps}
			className={pairClasses([prefix, 'default'])}
			direction='horizontal'
			initialSlide={initialSlide}
			// Same widths as the tabBreakpoint/mobileBreakpoint CSS. In the editor Swiper measures the parent window, so the preview device picks the columns instead
			slidesPerView={getColumns(isBackend && device ? device : 'mobile')}
			breakpoints={isBackend && device ? undefined : breakpoints}
			spaceBetween={spaceBetween}
			modules={modules}
			loop={isLoopable}
			nested={isNested} // A drag in a carousel inside a slide moves that carousel only
			allowTouchMove={isBackend ? false : allowTouchMove}
			// Arrow keys change slides (frontend only: in the editor they must keep moving the caret and the block selection)
			keyboard={!isBackend && keyboard.enabled ? { enabled: true, onlyInViewport: false !== keyboard.onlyInViewport } : false}
			grabCursor={isBackend ? false : allowTouchMove}
			speed={speedMs}
			autoplay={autoplay}
			effect={effect}
			fadeEffect={{ crossFade: true }} // The outgoing slide fades out too; without it previous slides stay opaque underneath, and transparent (blocks) slides stack
			creativeEffect={{
				prev: {
					shadow: true,
					translate: ['-120%', 0, -500],
				},
				next: {
					shadow: true,
					translate: ['120%', 0, -500],
				}
			}}
			allowSlidePrev={true}
			allowSlideNext={true}
			autoHeight={false}
			notificationClass={null}
			onInit={swiper => {
				!isBackend && watchReducedMotion(swiper, { autoplay: !!autoplay, speed: speedMs });

				'creative' === effect && initCreativeDepth(swiper); // Hides the slides stacked behind the neighbours

				('blocks' === source || hasImageAnimation(attributes, isBackend)) && initAnimations(swiper); // Element animations of the Custom Blocks source and the Image source's items
				'blocks' === source && initLayers(swiper); // Click actions of the Custom Blocks layers
			}}
		>
			{slides.map(({ carousel, index }) => <SwiperSlide key={index}>
				<Slide {...{ attributes, carousel, index, isBackend, device, emptyText }} />
			</SwiperSlide>)}
		</Swiper>

	</div>
}
export default Default;
