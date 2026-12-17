import { mobileBreakpoint, tabBreakpoint } from '../../../../bpl-tools/utils/data';
import { getBackgroundCSS, getSpaceCSS, getBoxCSS, getColorsCSS, getTypoCSS, getBorderBoxCSS, isValidCSS } from '../../../../bpl-tools/utils/getCSS';
import { getControlsCSS } from './SwiperControls';
import { prefix } from '../../utils/data';
import { getFreeCarouselOptions } from '../../utils/functions';
import { getDeviceCSS } from './responsive';

const Style = ({ attributes, id }) => {
	const { source, carousels = [], width = {}, height, carouselOptions = {}, alignment = 'center', background, padding, border, radius, isPage, isPrevNext, image = { width: '100%' }, caption = {} } = attributes;
	const { desktop: dHeight, tablet: tHeight, mobile: mHeight } = height;
	const { navigation, pagination } = getFreeCarouselOptions(carouselOptions);

	const { typo = { fontSize: { desktop: 16, tablet: 15, mobile: 15 } }, textAlign = 'left', colors = { color: '#fff', bg: '#0000' }, overlay = { type: 'gradient', gradient: 'linear-gradient(0deg, #000 0%, #0000 50%, #0000 100%)' }, padding: capPadding = { top: '5px', right: '8px', bottom: '5px', left: '8px' } } = caption;

	const mainSl = `#${id}`;
	const sliderSl = `${mainSl} .bicbSlider`;
	const carouselSl = `${mainSl} .${prefix}`;
	const defaultSl = `${mainSl} .${prefix}.default`;
	const itemSl = `${carouselSl} .carouselItem`;
	const captionSl = `${itemSl} .caption`;

	const tabWidth = width?.tablet || width?.desktop;
	const mobWidth = width?.mobile || tabWidth

	const desHeight = dHeight || ('string' === typeof height ? height : '');
	const tabHeight = tHeight || desHeight;
	const mobHeight = mHeight || tabHeight;

	// Per-item frame. Custom Blocks items take background, padding, border and radius; image items take border and radius.
	// Keyed by index; an item with nothing set yields no rule.
	// A radius needs overflow hidden so the photo is clipped to the corners; border-box keeps the border inside the slide's 100% height
	const isBlocks = 'blocks' === source;
	const boxPadding = val => isValidCSS('padding', getBoxCSS(val));
	const itemPadding = { tablet: [], mobile: [] }; // Per-device item padding: the base value stays in the item's rule, tablet/mobile go into the media queries
	const itemCSS = carousels.map((carousel, index) => {
		const { background, padding, border, radius } = carousel || {};
		const itemSl = `${carouselSl} .carouselItem${index}${isBlocks ? '.content' : ''}`;
		const paddingCSS = isBlocks ? getDeviceCSS(padding, boxPadding) : {};
		const frame = [getBorderBoxCSS(border), isValidCSS('border-radius', getBoxCSS(radius))];
		const css = (isBlocks ? [getBackgroundCSS(background) || '', paddingCSS.desktop, ...frame] : frame).join(' ').trim();

		paddingCSS.tablet && itemPadding.tablet.push(`${itemSl}{ ${paddingCSS.tablet} }`);
		paddingCSS.mobile && itemPadding.mobile.push(`${itemSl}{ ${paddingCSS.mobile} }`);

		return css ? `${itemSl}{ ${css} ${isBlocks ? '' : 'overflow: hidden; box-sizing: border-box;'} }` : '';
	}).join('');

	// Carousel and caption padding: a plain value is desktop and inherited, { desktop, tablet, mobile } adds media queries
	const paddingCSS = getDeviceCSS(padding, val => isValidCSS('padding', getSpaceCSS(val)));
	const capPaddingCSS = getDeviceCSS(capPadding, boxPadding);

	// Tablet/mobile rules of the per-device options; empty for the old plain values
	const getDeviceRules = device => [
		paddingCSS[device] && `${carouselSl}{ ${paddingCSS[device]} }`,
		capPaddingCSS[device] && `${captionSl} p{ ${capPaddingCSS[device]} }`,
		...itemPadding[device]
	].filter(Boolean).join(' ');

	return <>
		<style dangerouslySetInnerHTML={{
			__html: `
			${getTypoCSS('', typo).googleFontLink}
			${getTypoCSS(`${captionSl} p`, typo).styles}

			${mainSl}{
				${isValidCSS('text-align', alignment)}
				${isValidCSS('justify-content', { left: 'flex-start', center: 'center', right: 'flex-end' }[alignment] || '')}
				${getBackgroundCSS(background)}
				${getBorderBoxCSS(border)}
				${isValidCSS('border-radius', getBoxCSS(radius))}
			}
			${sliderSl}{
				${isValidCSS('width', width?.desktop)}
			}
			${carouselSl}{
				${paddingCSS.desktop}
			}
			${defaultSl}{
				${isValidCSS('height', desHeight)}
			}

			${carouselSl} .swiper-wrapper .swiper-slide .image img{
				${isValidCSS('width', 0 === parseInt(image?.width) ? 'auto' : image?.width)}
			}
			${captionSl} {
				justify-content: ${'right' === textAlign ? 'end' : 'left' === textAlign ? 'start' : 'center'};
			}
			${captionSl}.onImage {
				align-items: end;
				${getBackgroundCSS(overlay)};
			}
			${captionSl} p {
				${isValidCSS('text-align', textAlign)}
				${getColorsCSS(colors)};
				${capPaddingCSS.desktop}
			}

			${getControlsCSS({ selector: sliderSl, navigation, pagination, isNavigation: isPrevNext, isPagination: isPage })}

			${itemCSS}

			${tabBreakpoint} {
				${sliderSl}{
					${isValidCSS('width', tabWidth)}
				}
				${defaultSl}{
					${isValidCSS('height', tabHeight)}
				}
				${getDeviceRules('tablet')}
			}

			${mobileBreakpoint} {
				${sliderSl}{
					${isValidCSS('width', mobWidth)}
				}
				${defaultSl}{
					${isValidCSS('height', mobHeight)};
				}
				${getDeviceRules('mobile')}
			}
			`.replace(/\s+/g, ' ')
		}} />
	</>
}
export default Style;