/**
 * Swiper clamps every slide's progress to ±limitProgress (1), so all the slides beyond the neighbours sit on the neighbours' spot, on the same plane.
 * Coplanar slides in a 3D context don't follow z-index reliably, so their content mixed with the neighbour's (c23 at tablet width).
 * Fades each slide out between progress 1 and 2: the neighbours look as before, the ones behind them are hidden, and a slide coming up the stack fades in.
 * Runs after the effect's own setTranslate (module listeners come first), so it scales the opacity the preset just set; the effect's transition covers opacity.
 *
 * @param swiper (required): Swiper instance
 */
export const initCreativeDepth = swiper => {
	const fade = () => {
		const limit = swiper.params.creativeEffect?.limitProgress || 1;

		swiper.slides.forEach(slide => {
			const target = slide.querySelector('.swiper-slide-transform') || slide;
			const depth = Math.min(Math.max(limit + 1 - Math.abs(slide.progress || 0), 0), 1);

			if (1 > depth) {
				const opacity = parseFloat(target.style.opacity);
				target.style.opacity = (isNaN(opacity) ? 1 : opacity) * depth;
			}
			slide.toggleAttribute('inert', 0 === depth); // Out of sight: no focus or clicks on its links
		});
	};

	swiper.on('setTranslate', fade);
	fade();
};
