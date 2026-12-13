import { resolveControls } from '../Components/Common/SwiperControls';

import metadata from '../block.json';
import { imagesUrl } from './data';

// The demo images are bundled (includes/images/placeholder-{color}.svg). Up to 1.2.3 they were loaded from placehold.co (https://placehold.co/809x500/{color}/fff/svg), and posts may still hold those addresses
const placeholderColors = ['f96c96', '20b759', '0c8af0', 'f29830', '9791fb'];
const placeholderUrl = color => `${imagesUrl}placeholder-${color}.svg`;

// The colour of a demo image address, old (placehold.co) or bundled (from any site or plugin folder); '' for any other image
const placeholderColor = url => {
	const [, color = ''] = /^https?:\/\/placehold\.co\/809x500\/([0-9a-f]{6})\/fff\/svg$/i.exec(url || '') || /\/includes\/images\/placeholder-([0-9a-f]{6})\.svg$/i.exec(url || '') || [];

	return placeholderColors.includes(color.toLowerCase()) ? color.toLowerCase() : '';
};

// Shows a saved demo image from the plugin's own copy, so no request goes to placehold.co and a moved site still finds it. Only what is displayed changes; the saved content stays as it is
const localImage = carousel => {
	const color = placeholderColor(carousel?.image?.url);

	return color && placeholderUrl(color) !== carousel.image.url ? { ...carousel, image: { ...carousel.image, url: placeholderUrl(color) } } : carousel;
};

// The demo items a new image carousel starts with. Also shown for posts saved with the old block.json defaults, which carry no items in their markup
const imageItem = (color, name) => ({ image: { id: null, url: placeholderUrl(color), alt: name, title: '' }, action: 'none', link: '', caption: name });
const imageItems = [imageItem('f96c96', 'LightCrimson'), imageItem('20b759', 'Green (Crayola)'), imageItem('0c8af0', 'Azure'), imageItem('f29830', 'Deep Saffron'), imageItem('9791fb', 'Maximum Blue Purple')];

// Blocks saved before the source/layout selectors existed have neither attribute. An untouched default block still carries the first placeholder image (old or bundled address; or no items at all), so a legacy block is one with no source and any other image. Once a source is chosen, nothing is inferred.
const isLegacy = ({ source, carousels }) => !source && 0 < carousels?.length && 'f96c96' !== placeholderColor(carousels[0]?.image?.url);

export const getLayout = attributes => attributes.layout || (isLegacy(attributes) ? 'default' : '');

// Image was the only source before `source` existed, so a chosen layout also implies it
export const getSource = attributes => attributes.source || ((attributes.layout || isLegacy(attributes)) ? 'image' : '');

export const resolveAttributes = attributes => {
	const source = getSource(attributes);
	// Posts saved with the old default items have no carousels in their markup; show the demo images they used to show, without writing them
	const carousels = (!attributes.carousels?.length && 'image' === source) ? imageItems : (attributes.carousels?.some(carousel => placeholderColor(carousel?.image?.url)) ? attributes.carousels.map(localImage) : attributes.carousels);

	// Saved objects lack keys added later, and old blocks only have the top-level look attrs; merge both over the block.json defaults
	const { carouselOptions = {}, prevNextSize, prevNextColor, pageSize, pageColor } = attributes;
	const { navigation, pagination } = metadata.attributes.carouselOptions.default;

	// The second pagination is a Premium option: one saved by the Premium version is kept as it is (never rendered here), and none is added
	const resolved = resolveControls(carouselOptions, { prevNextSize, prevNextColor, pageSize, pageColor }, { navigation, pagination });
	carouselOptions?.pagination2 ? (resolved.pagination2 = carouselOptions.pagination2) : delete resolved.pagination2;

	return { ...attributes, source, layout: getLayout(attributes), carousels, carouselOptions: resolved };
};

// Carousel options this version renders, each limited to its free values. Content saved by the Premium version can hold other values or keys; they fall back to the defaults here instead of reaching Swiper
const pick = (value, list, fallback) => list.includes(value) ? value : fallback;

export const getFreeCarouselOptions = (carouselOptions = {}) => {
	const { columns, columnGap, isLoop, allowTouchMove, speed, effect, keyboard = {}, autoplayOptions = {}, navigation = {}, pagination = {} } = carouselOptions || {};
	const { enabled, delay, disableOnInteraction, pauseOnMouseEnter } = autoplayOptions || {};
	const { style, position: navPosition, inside, inDesktop: navInDesktop, inTablet: navInTablet, inMobile: navInMobile, size: navSize, iconSize, colors: navColors, hoverColors, nextColors, nextHoverColors, labels, splitGap, borderWidth } = navigation || {};
	const { type, mobileType, position: pagPosition, align, clickable, inDesktop: pagInDesktop, inTablet: pagInTablet, inMobile: pagInMobile, size: pagSize, colors: pagColors, border, inside: pagInside, direction, barWidth } = pagination || {};
	const freePagTypes = ['bullets', 'pills', 'fraction', 'progressbar'];
	const pagType = pick(type, freePagTypes, 'bullets');
	// A Premium type (thumbs, tabs, numbers) falls back to bullets: its saved size is a card size, not a dot size, so it falls back too
	const size = freePagTypes.includes(type) ? pagSize : undefined;

	return {
		columns,
		columnGap,
		isLoop,
		allowTouchMove,
		speed,
		effect: pick(effect, ['slide', 'fade', 'creative'], 'slide'),
		autoplayOptions: { enabled, delay, disableOnInteraction, pauseOnMouseEnter },
		keyboard: { enabled: keyboard?.enabled, onlyInViewport: keyboard?.onlyInViewport },
		navigation: {
			style: pick(style, ['plain', 'circle', 'square'], 'plain'),
			position: pick(navPosition, ['sides-inside', 'sides-outside', 'center-split', 'top-left', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'], 'sides-inside'),
			inside, inDesktop: navInDesktop, inTablet: navInTablet, inMobile: navInMobile, size: navSize, iconSize, colors: navColors, hoverColors, nextColors, nextHoverColors, labels, splitGap, borderWidth
		},
		pagination: {
			type: pagType,
			mobileType: pick(mobileType, freePagTypes, ''), // Empty = the same type on phones
			position: pick(pagPosition, ['bottom-inside', 'bottom-outside', 'top-outside', 'left-center', 'right-center'], 'bottom-inside'),
			// Bullets and pills can stack into a column (left/right-center always stack them); fraction and progress bar stay a row
			direction: ['bullets', 'pills'].includes(pagType) ? pick(direction, ['horizontal', 'vertical'], 'horizontal') : 'horizontal',
			inside: pagInside, align, clickable, inDesktop: pagInDesktop, inTablet: pagInTablet, inMobile: pagInMobile, size, colors: pagColors, border, barWidth
		}
	};
};

// Default frame of a Custom Blocks item: a light border and rounded corners, given to seeded and newly added items
export const contentItemStyle = {
	padding: { top: '24px', right: '12px', bottom: '24px', left: '12px' },
	border: { color: '#dddddd', style: 'solid', width: '1px' },
	radius: { top: '16px', right: '16px', bottom: '16px', left: '16px' }
};

// Demo content of a new Custom Blocks carousel. Its button links to '#': nothing in it points the site's visitors to another site (WordPress.org guideline 10)
const contentSlide = (heading, text, link = '#') => ({
	image: { id: null, url: '', alt: '', title: '' },
	action: 'none',
	link: '',
	caption: '',
	...contentItemStyle,
	content: `
		<!-- wp:heading {"level":3,"style":{"typography":{"textAlign":"center"}}} -->
			<h3 class="wp-block-heading has-text-align-center">${heading}</h3>
		<!-- /wp:heading -->
		<!-- wp:paragraph {"style":{"typography":{"textAlign":"center"}}} -->
			<p class="has-text-align-center">${text}</p>
		<!-- /wp:paragraph -->
		<!-- wp:buttons {"layout":{"type":"flex","justifyContent":"center"}} -->
			<div class="wp-block-buttons">
				<!-- wp:button -->
					<div class="wp-block-button">
						<a class="wp-block-button__link wp-element-button" href="${link}">Learn More</a>
					</div>
				<!-- /wp:button -->
			</div>
		<!-- /wp:buttons -->
	`
});

export const initialSourceAttributes = (attributes, source) => {
	switch (source) {
		case 'blocks':
			return {
				align: 'wide',
				carousels: [
					contentSlide('Slide One', 'Build each slide from any blocks.'),
					contentSlide('Slide Two', 'Give each slide its own background, padding and border.'),
					contentSlide('Slide Three', 'Add headings, text, buttons or images.'),
					contentSlide('Slide Four', 'Replace this text with your own content.')
				]
			}

		case 'image':
			// Keep whatever a legacy block already has; only a fresh block gets the demo images
			return attributes.carousels?.length ? {} : { carousels: imageItems };

		default:
			return {};
	}
}

// Switching the source from the sidebar. Every item keeps all its fields (an item holds both the image and the content), so switching back restores it. When no item has anything to show in the new source, each one gets the demo content or image of its position instead of an empty slide.
// The Custom Blocks frame (border, radius) is only added to items without a photo: it would also frame the photo once switched back
export const switchSourceAttributes = (attributes, source) => {
	const { carousels = [] } = attributes;

	if (!carousels.length) {
		return initialSourceAttributes(attributes, source);
	}

	switch (source) {
		case 'blocks': {
			if (carousels.some(carousel => carousel?.content)) {
				return {};
			}
			const demos = initialSourceAttributes(attributes, 'blocks').carousels;

			return { carousels: carousels.map((carousel, index) => ({ ...(carousel?.image?.url ? { padding: contentItemStyle.padding } : contentItemStyle), ...carousel, content: demos[index % demos.length].content })) };
		}

		case 'image': {
			if (carousels.some(carousel => carousel?.image?.url)) {
				return {};
			}

			return { carousels: carousels.map((carousel, index) => ({ ...carousel, image: imageItems[index % imageItems.length].image, caption: carousel?.caption || imageItems[index % imageItems.length].caption })) };
		}

		default:
			return {};
	}
}
