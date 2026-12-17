/**
	* SwiperControls
	*
	* Shared, frontend-safe navigation + pagination layer for Swiper-based carousels.
	* Import from this folder (not the Components barrel, which pulls in @wordpress/*).
	*
	* @exports useSwiperControls, SwiperControls, getControlsCSS, resolveControls, navigationIcons, getControlsLayout, camelClass
	*/

export { default as useSwiperControls } from './useSwiperControls';
export { default as SwiperControls } from './SwiperControls';
export { default as getControlsCSS } from './getControlsCSS';
export { resolveControls, getControlsLayout, camelClass } from './resolveControls';
export { navigationIcons } from './icons';
