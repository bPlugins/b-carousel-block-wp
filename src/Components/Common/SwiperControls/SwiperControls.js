/**
	* SwiperControls Component
	*
	* Arrows and pagination rendered as SIBLINGS of <Swiper> inside the `.bicbSlider` wrapper, so they can sit outside the
	* track (which `.swiper` clips). Spread `controls` from useSwiperControls onto it. Frontend-safe: no @wordpress imports.
	*
	* @props hasNav: render the arrows (Boolean)
	* @props hasPag: render the pagination element (Boolean)
	* @props prevRef, nextRef, paginationRef: refs Swiper binds in onBeforeInit (Object)
	* @props labels (optional): { prevAria, nextAria }, the arrows' accessible names (Object)
	*/

import { navigationIcons } from './icons';
import './SwiperControls.scss';

const SwiperControls = ({ hasNav = false, hasPag = false, prevRef, nextRef, paginationRef, labels = {} }) => {
	const { prevAria = 'Previous', nextAria = 'Next' } = labels || {};

	return <>
		{hasNav && <div className='bicbSliderNav'>
			<button type='button' className='bicbSliderNavPrev' aria-label={prevAria} ref={prevRef}>
				{navigationIcons.chevronLeft}
			</button>

			<button type='button' className='bicbSliderNavNext' aria-label={nextAria} ref={nextRef}>
				{navigationIcons.chevronRight}
			</button>
		</div>}

		{/* Swiper owns this element's children and extra classes, so React must never re-render either */}
		{hasPag && <div className='bicbSliderPagination' ref={paginationRef} />}
	</>;
}

export default SwiperControls;
