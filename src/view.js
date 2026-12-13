import { createRoot } from 'react-dom/client';

import 'swiper/css/bundle';
import './style.scss';
import Style from './Components/Common/Style';
import Carousel from './Components/Common/Carousel';
import { resolveAttributes } from './utils/functions';
import { getGoogleFonts } from './utils/data';
import { setGoogleFonts } from '../../bpl-tools/utils/googleFonts';

// The caption font's Google Fonts link only after an administrator turned Google Fonts on (const bicbgooglefonts)
setGoogleFonts(getGoogleFonts());

document.addEventListener('DOMContentLoaded', () => {
	const carouselEls = document.querySelectorAll('.wp-block-bicb-carousel');
	carouselEls.forEach(carouselEl => {
		const attributes = resolveAttributes(JSON.parse(carouselEl.dataset.attributes)); // Fills source/layout for blocks saved before those selectors existed

		createRoot(carouselEl).render(<>
			<Style attributes={attributes} id={carouselEl.id} />

			<Carousel attributes={attributes} id={carouselEl.id} />
		</>);

		carouselEl?.removeAttribute('data-attributes');
	});
});
