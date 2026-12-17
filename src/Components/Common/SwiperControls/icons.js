/**
	* navigationIcons
	*
	* Inline chevrons for SwiperControls. They paint with currentColor and size from the
	* --bicb-nav-icon-size variable, so colour and hover come from CSS alone.
	*
	* @returns { chevronLeft, chevronRight } (React elements)
	*/

const Chevron = ({ d }) => <svg className='bicbSliderNavIcon' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' focusable='false'>
	<path d={d} />
</svg>;

export const navigationIcons = {
	chevronLeft: <Chevron d='M15 18l-6-6 6-6' />,
	chevronRight: <Chevron d='M9 18l6-6-6-6' />
};

export default navigationIcons;
