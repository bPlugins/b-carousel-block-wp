/**
	* SwiperControls Component
	*
	* Arrows and pagination rendered as SIBLINGS of <Swiper> inside the `.bicbSlider` wrapper, so they can sit outside the
	* track (which `.swiper` clips). Spread `controls` from useSwiperControls onto it. Frontend-safe: no @wordpress imports.
	*
	* @props hasNav: render the arrows (Boolean)
	* @props hasPag: render the pagination element (Boolean)
	* @props hasPag2 (optional): render the second pagination element, drawn by bindPagination2 (Boolean)
	* @props pagWithNav: put the pagination between the arrows (Boolean)
	* @props navStyle: 'plain' | 'circle' | 'square' | 'text' (String)
	* @props prevRef, nextRef, paginationRef, pagination2Ref: refs Swiper binds in onBeforeInit (Object)
	* @props labels (optional): { prev, next, prevAria, nextAria } (Object)
	*/

import { navigationIcons } from './icons';
import './SwiperControls.scss';

const SwiperControls = ({ hasNav = false, hasPag = false, hasPag2 = false, pagWithNav = false, navStyle = 'plain', prevRef, nextRef, paginationRef, pagination2Ref, labels = {} }) => {
	const { prev = 'Prev', next = 'Next', prevAria = 'Previous', nextAria = 'Next' } = labels || {};
	const isText = 'text' === navStyle;

	// Swiper owns this element's children and extra classes, so React must never re-render either
	const pagination = hasPag ? <div className='bicbSliderPagination' ref={paginationRef} /> : null;

	return <>
		{hasNav && <div className='bicbSliderNav'>
			<button type='button' className='bicbSliderNavPrev' aria-label={prevAria} ref={prevRef}>
				{isText ? <span className='bicbSliderNavText'>{prev}</span> : navigationIcons.chevronLeft}
			</button>

			{pagWithNav && pagination}

			<button type='button' className='bicbSliderNavNext' aria-label={nextAria} ref={nextRef}>
				{isText ? <span className='bicbSliderNavText'>{next}</span> : navigationIcons.chevronRight}
			</button>
		</div>}

		{!pagWithNav && pagination}

		{hasPag2 && <div className='bicbSliderPagination2' ref={pagination2Ref} />}
	</>;
}

export default SwiperControls;
