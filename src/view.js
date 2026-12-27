// Only the modules Layouts/Default.js uses (Autoplay and Keyboard have no styles)
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/effect-creative';
import './style.scss';
import { mountCarousels } from './Components/Common/mountCarousels';
import { getGoogleFonts } from './utils/data';
import { setGoogleFonts } from '../../bpl-tools/utils/googleFonts';

// The caption font's Google Fonts link only after an administrator turned Google Fonts on (const bicbgooglefonts)
setGoogleFonts(getGoogleFonts());

document.addEventListener('DOMContentLoaded', () => mountCarousels(document));
