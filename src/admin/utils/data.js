import { __ } from '@wordpress/i18n';

import { gutenbergTabIcon } from './icons';

// Bundled with the plugin, so the dashboard loads no image from another server
import logo from '../images/icon.png';
import thumbnail from '../images/thumbnail.png';

const slug = 'b-carousel-block';

export const dashboardInfo = (info) => {
	const { version, startUrl, adminUrl = '', deleteDataOnUninstall = false, uninstallNonce = '', googleFonts = false, googleFontsNonce = '' } = info;

	return {
		name: 'Carousel Block',
		displayName: `Carousel Block - ${__('Responsive Image and Content Carousel', 'b-carousel-block')}`,
		description: __('Create stunning carousels effortlessly with the Carousel Block. Showcase your images in an elegant carousel directly within the Gutenberg editor.', 'b-carousel-block'),
		slug,
		version,
		adminUrl,
		displayOurPlugins: true,
		media: {
			logo,
			// The video is a link: the local thumbnail opens it on YouTube in a new tab, nothing is embedded
			thumbnail,
			video: 'https://www.youtube.com/watch?v=LPbxSxo8eP8',
			isYoutube: true
		},
		pages: {
			org: `https://wordpress.org/plugins/${slug}/`,
			// landing: `https://bplugins.com/products/${slug}/`,
			docs: `https://bplugins.com/docs/${slug}/`,
			pricing: `https://bplugins.com/products/${slug}/pricing/`,
		},
		freemius: {
			product_id: 15342,
			plan_id: 25570,
			public_key: 'pk_a45f62e2b56488230717561f70db4'
		},
		startButton: {
			label: __('Start Now', 'b-carousel-block'),
			url: startUrl
		},
		// Settings page: the saved values and the nonces of their AJAX saves
		deleteDataOnUninstall,
		uninstallNonce,
		googleFonts,
		googleFontsNonce
	}
}

export const welcomeInfo = (adminUrl) => ({
	keywords: [__('Image Carousel', 'b-carousel-block'), __('Content Slider', 'b-carousel-block'), __('Animations', 'b-carousel-block'), __('Templates', 'b-carousel-block')],
	keywordsLabel: __('Features', 'b-carousel-block'),
	gettingStarted: {
		tabs: [
			{
				key: 'gutenberg',
				label: 'Gutenberg',
				icon: gutenbergTabIcon,
				video: 'https://www.youtube.com/watch?v=BHxDuVF2M7E',
				steps: [
					{
						num: 1,
						title: __('Add the Carousel Block', 'b-carousel-block'),
						body: __('Open the block editor on any post or page. Click the <strong>+</strong> icon in the top-left corner or type <strong>/Carousel</strong> to find and insert the Carousel block.', 'b-carousel-block'),
						link: { url: `${adminUrl}post-new.php?post_type=page`, label: __('Open Editor', 'b-carousel-block') }
					},
					{
						num: 2,
						title: __('Choose a Source and Layout', 'b-carousel-block'),
						body: __('Pick <strong>Image</strong> for a photo or logo carousel, or <strong>Custom Blocks/Content</strong> to build each slide from any blocks. Then choose the <strong>Default</strong> layout, or <strong>Masonry</strong> for auto-scrolling rows (Pro).', 'b-carousel-block')
					},
					{
						num: 3,
						title: __('Add Your Slides', 'b-carousel-block'),
						body: __('Open <strong>Carousel Items</strong> in the sidebar to add images, captions and links, or click <strong>Add Content</strong> to design a slide in its own block editor, with entrance animations for each block.', 'b-carousel-block')
					},
					{
						num: 4,
						title: __('Configure the Carousel', 'b-carousel-block'),
						body: __('Set the <strong>columns</strong>, <strong>height</strong> and <strong>width</strong> per device, then pick the <strong>navigation</strong> and <strong>pagination</strong> style, <strong>autoplay</strong>, <strong>loop</strong> and a transition effect such as <strong>Slide</strong>, <strong>Fade</strong> or <strong>Creative</strong>.', 'b-carousel-block')
					},
					{
						num: 5,
						title: __('Style & Publish', 'b-carousel-block'),
						body: __('Fine-tune colors, borders and captions in the <strong>Style</strong> tab, or start from a ready-made design with the <strong>Template Library</strong> button in the editor toolbar. Publish when ready.', 'b-carousel-block')
					}
				]
			}
		]
	},
	changelogs: [
		{
			version: '1.3.1 - 28 Dec 2026',
			type: 'fix',
			list: [
				'<strong>Security:</strong> Slide text and template data are cleaned before they are shown or saved.',
				'<strong>Fix:</strong> A carousel inside another carousel&#39;s slide now works, up to five levels deep.',
				'<strong>Fix:</strong> The block no longer stops with an error on the Widgets screen.',
				'<strong>Fix:</strong> The notice asking you to confirm your email can be closed.',
				'<strong>Privacy:</strong> Images of an imported template are copied to your Media Library, or replaced with a bundled placeholder. Template previews show placeholders.',
				'<strong>Update:</strong> Template Library favorites are saved for each user.',
				'<strong>Update:</strong> Slide, arrow and pagination classes also have <code>bicb</code> names. The old names stay, so your custom CSS keeps working.',
				'<strong>Update:</strong> Code of Pro-only arrow and pagination styles removed from the free plugin, for smaller scripts and styles.',
				'<strong>Update:</strong> New icon for the Pro notes.',
				'<strong>Update:</strong> Freemius Lite SDK 2.3.5.'
			]
		},
		{
			version: '1.3.0 - 17 Dec 2026',
			type: 'new',
			list: [
				'<strong>New:</strong> Custom Blocks source: build each slide from any blocks.',
				'<strong>New:</strong> Template Library with ready-made carousel patterns.',
				'<strong>New:</strong> Element animations for slide blocks, images and captions.',
				'<strong>New:</strong> More arrow styles and positions, and Bullets, Pills, Fraction and Progress Bar pagination.',
				'<strong>New:</strong> Carousel and item border and radius, and autoplay in the editor.',
				'<strong>New:</strong> Settings page with Load Google Fonts and delete data on uninstall.',
				'<strong>Free:</strong> Touch Move, Disable on Interaction, Pause on Mouse Enter and device visibility for arrows and pagination.',
				'<strong>Security:</strong> Safer slide links, style values and template imports.',
				'<strong>Privacy:</strong> Google Fonts are off by default, and nothing loads from other sites until you choose it.',
				'<strong>Fix:</strong> Tablet column count and caption padding reset, and uninstall keeps the carousels saved with Pro.',
				'<strong>Update:</strong> Swiper 14.5.0 and Freemius Lite SDK 2.3.2.',
				'<strong>Readme:</strong> New External services section, and tested up to WordPress 7.2.'
			]
		},
		{
			version: '1.2.3 - 07 Jun 26',
			type: 'update',
			list: [
				'Update SDK',
				'Performance Improvement'
			]
		},
		{
			version: '1.2.2 - 04 Mar 26',
			type: 'update',
			list: [
				'Update: Admin Dashboard - Improved UI with better navigation and clearer feature organization.'
			]
		},
		{
			version: '1.2.1 - 10 Feb 26',
			type: 'update',
			list: [
				'Update SDK'
			]
		},
		{
			version: '1.2.0 - 26 Jan 26',
			type: 'new',
			list: [
				'Add Masonry Layout (Pro)'
			]
		},
		{
			version: '1.1.8 - 24 Nov 25',
			type: 'update',
			list: [
				'Performance Improvement'
			]
		},
		{
			version: '1.1.7 - 2 Nov 25',
			type: 'fix',
			list: [
				'Fix SDK'
			]
		},
		{
			version: '1.1.6 - 31 Oct 25',
			type: 'fix',
			list: [
				'Fix issues.',
				'Update SDK'
			]
		},
		{
			version: '1.1.5 - 29 May 25',
			type: 'update',
			list: [
				'Change default images.'
			]
		},
		{
			version: '1.1.4 - 5 May 25',
			type: 'fix',
			list: [
				'Fix textdomain issue.'
			]
		}
	],
	changelogsLimit: 5,
	changelogsReadMoreLabel: __('View More Changelogs', 'b-carousel-block')
})

// Each demo opens on the demo site in a new tab (bpl-tools Demos); the dashboard itself loads nothing from it.
// Demos of Pro features say so in the title.
export const demoInfo = {
	allInOneLabel: __('See All Demos', 'b-carousel-block'),
	allInOneLink: '',
	demos: [
		{
			title: __('Default Carousel', 'b-carousel-block'),
			url: 'https://bblockswp.com/demo/b-carousel-block-default/'
		},
		{
			title: __('Caption', 'b-carousel-block'),
			children: [
				{
					title: __('Caption', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-caption/'
				},
				{
					title: __('Caption on Hover (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-caption-on-hover/'
				},
				{
					title: __('Caption Center (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-caption-center/'
				},
				{
					title: __('Caption Below (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-caption-bellow/'
				}
			]
		},
		{
			title: __('Lightbox (Pro)', 'b-carousel-block'),
			url: 'https://bblockswp.com/demo/b-carousel-block-lightbox/'
		},
		{
			title: __('Effect', 'b-carousel-block'),
			children: [
				{
					title: __('Fade Effect', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-fade-effect/'
				},
				{
					title: __('Cube Effect (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-cube-effect/'
				},
				{
					title: __('Creative Effect', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-creative-effect/'
				},
				{
					title: __('Coverflow Effect (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-coverflow-effect/'
				},
				{
					title: __('Flip Effect (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-flip-effect/'
				},
				{
					title: __('Cards Effect (Pro)', 'b-carousel-block'),
					url: 'https://bblockswp.com/demo/b-carousel-block-cards-effect/'
				}
			]
		}
	]
}

export const settingsInfo = {
	ajaxAction: 'bicbSaveUninstallOption',
	cleanupItems: [
		__('Plugin settings, including Load Google Fonts', 'b-carousel-block'),
		__('The Template Library connection, favorites and cached template lists', 'b-carousel-block')
	]
}

export const pricingInfo = {
	logo, // Optional
	pluginId: 15342,
	planId: 25570,
	licenses: [
		1,
		3,
		null
	],
	button: {
		label: __('Buy Now ➜', 'b-carousel-block')
	},
	featured: {
		selected: 3, // choose from licenses item
		text: __('Best Value', 'b-carousel-block')
	}
}

/**
 * Carousel Block's plans, prices and features for the Pricing and Feature Comparison pages.
 * Bundled with the plugin (built from bPlugins' product data for product 15342 on 12 Dec 2026), so those
 * pages request nothing from another server. The feature lists follow the plugin itself (readme.txt, 1.3.0):
 * everything the free plugin does is listed under Free too, including what used to be Pro (autoplay,
 * touch move, the device toggles) and the new free animations and pagination types. Update it here when the
 * plans or prices change; the checkout always shows the current price.
 */
export const productInfo = {
	id: 15342,
	plans: [
		{
			id: 25569,
			name: 'free',
			title: 'Free',
			description: null,
			features: [
				{ title: 'Default carousel slider layout' },
				{ title: 'Image and Custom Blocks/Content slide sources' },
				{ title: 'Rearrange the slides' },
				{ title: 'Add link to each slide with same or new tab open' },
				{ title: 'Caption for each slide image' },
				{ title: 'Caption style' },
				{ title: 'Background and padding for the slider' },
				{ title: 'Border and radius for the carousel and each slide' },
				{ title: 'Responsive width, height, and column number' },
				{ title: 'Slide, Fade, and Creative effects' },
				{ title: 'Options like Loop, Speed, Pagination, and Navigation' },
				{ title: 'Plain, Circle and Square arrows in eight positions' },
				{ title: 'Bullets, Pills, Fraction and Progress Bar pagination' },
				{ title: 'Pagination at the bottom, top, left or right' },
				{ title: 'Autoplay and autoplay delay' },
				{ title: 'Disable on Interaction option in autoplay' },
				{ title: 'Pause on Mouse Enter option in autoplay' },
				{ title: 'Control the slider with touch move' },
				{ title: 'Display pagination in different devices (tablet and mobile)' },
				{ title: 'Display navigation in different devices (tablet and mobile)' },
				{ title: 'Fade, Fade Up, Fade Down, Slide From Left, Slide From Right and Zoom In animations' },
				{ title: 'Image and caption animations' },
				{ title: 'Click a block to go to the next, previous or a chosen slide' },
				{ title: 'Template Library with one-click import' },
				{ title: 'Block patterns' }
			]
		},
		{
			id: 25570,
			name: 'pro',
			title: 'Pro',
			description: null,
			pricing: [
				{ licenses: 1, lifetime: 29 },
				{ licenses: 3, lifetime: 69 },
				{ licenses: null, lifetime: 99 }
			],
			features: [
				{ title: 'Default carousel slider layout' },
				{ title: 'Masonry style carousel layout with multiple rows' },
				{ title: 'Image and Custom Blocks/Content slide sources' },
				{ title: 'Rearrange the slides' },
				{ title: 'Add link to each slide with same or new tab open' },
				{ title: 'Set the slide link on the caption' },
				{ title: 'Open the slide image in the lightbox' },
				{ title: 'Caption for each slide image' },
				{ title: 'Caption style' },
				{ title: 'Show the caption on hover or below the image, with vertical alignment' },
				{ title: 'Title, thumbnail and accent color for each slide' },
				{ title: 'Background and padding for the slider' },
				{ title: 'Border and radius for the carousel and each slide' },
				{ title: 'Responsive width, height, and column number' },
				{ title: 'Slide, Fade, and Creative effects' },
				{ title: 'Cube, Coverflow, Flip, and Cards effects' },
				{ title: 'Creative presets: Zoom Through, Cover, Push, Stack, Expand from Card, Shrink & Grow and Custom' },
				{ title: 'Vertical direction' },
				{ title: 'Hold the previous slide with the Fade effect' },
				{ title: 'Parallax transition and stage tint' },
				{ title: 'Options like Loop, Speed, Pagination, and Navigation' },
				{ title: 'Plain, Circle and Square arrows in eight positions' },
				{ title: 'Text arrows and a custom arrow position' },
				{ title: 'Bullets, Pills, Fraction and Progress Bar pagination' },
				{ title: 'Numbers, Thumbnails and Tabs pagination' },
				{ title: 'Pagination at the bottom, top, left or right' },
				{ title: 'Pagination with the navigation or at custom offsets' },
				{ title: 'Pagination dynamic bullets' },
				{ title: 'Autoplay progress on the pagination' },
				{ title: 'Second pagination for the same slides' },
				{ title: 'Autoplay and autoplay delay' },
				{ title: 'Disable on Interaction option in autoplay' },
				{ title: 'Pause on Mouse Enter option in autoplay' },
				{ title: 'Reverse Direction option in autoplay' },
				{ title: 'Stop on Last Slide option in autoplay' },
				{ title: 'Control the slider with touch move' },
				{ title: 'Free Mode on drag slide' },
				{ title: 'Sticky in free mode' },
				{ title: 'Slide on Mousewheel' },
				{ title: 'Display pagination in different devices (tablet and mobile)' },
				{ title: 'Display navigation in different devices (tablet and mobile)' },
				{ title: 'Fade, Fade Up, Fade Down, Slide From Left, Slide From Right and Zoom In animations' },
				{ title: '29 more animation effects (35 in total), with Out animations' },
				{ title: 'Animation easing, text splitting, stagger and looping' },
				{ title: 'Image and caption animations' },
				{ title: 'Click a block to go to the next, previous or a chosen slide' },
				{ title: 'Free-positioned layers with mouse and slide parallax' },
				{ title: 'Overlay layer over or under all the slides' },
				{ title: 'Template Library with one-click import' },
				{ title: 'Block patterns' },
				{ title: 'Carousel post type and [bicb] shortcode' }
			]
		}
	]
};
