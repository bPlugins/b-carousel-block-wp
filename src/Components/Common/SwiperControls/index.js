/**
	* SwiperControls
	*
	* Shared, frontend-safe navigation + pagination layer for Swiper-based carousels.
	* Import from this folder (not the Components barrel, which pulls in @wordpress/*).
	*
	* @exports useSwiperControls, SwiperControls, getControlsCSS, resolveControls, pick and the lists of values the controls draw
	*/

export { default as useSwiperControls } from './useSwiperControls';
export { default as SwiperControls } from './SwiperControls';
export { default as getControlsCSS } from './getControlsCSS';
export { resolveControls, pick, NAV_STYLES, NAV_POSITIONS, PAG_TYPES, PAG_POSITIONS, VERTICAL_TYPES } from './resolveControls';
