import { __ } from '@wordpress/i18n';

import { gutenbergTabIcon } from './icons';

// Bundled with the plugin, so the dashboard and the setup wizard load no image from another server
import logo from '../images/icon.png';
import thumbnail from '../images/thumbnail.png';

const slug = 'b-carousel-block';

export const dashboardInfo = (info) => {
	const { version, startUrl, setupUrl = '', adminUrl = '' } = info;

	return {
		name: 'Carousel Block',
		displayName: `Carousel Block - ${__('Responsive Image and Content Carousel', 'b-carousel-block')}`,
		description: __('Create stunning carousels effortlessly with the Carousel Block. Showcase your images in an elegant carousel directly within the Gutenberg editor.', 'b-carousel-block'),
		slug,
		version,
		adminUrl,
		setupUrl,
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
		}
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
			version: '1.3.0 - 17 Oct 26',
			type: 'new',
			list: [
				'<strong>New:</strong> Custom Blocks/Content Source: Build each slide from any blocks in a full block editor window, with per-slide background, padding, border and radius.',
				'<strong>New:</strong> Template Library: Browse and import ready-made carousel patterns from the block editor toolbar, with favorites and automatic import of the template images.',
				'<strong>New:</strong> Carousel Border and Radius: Set a border and corner radius for the whole carousel, in the Style tab\'s Carousel panel.',
				'<strong>New:</strong> Item Border and Radius: Set a border and corner radius for each carousel item.',
				'<strong>New:</strong> Autoplay in the Editor: Autoplay now runs in the block editor, so you can preview the delay, speed and autoplay progress while you edit.',
				'<strong>New:</strong> Element Animations: Entrance animations for blocks in Custom Blocks slides - <strong>Fade</strong>, <strong>Fade Up</strong>, <strong>Fade Down</strong>, <strong>Slide From Left</strong>, <strong>Slide From Right</strong> and <strong>Zoom In</strong> - with duration and delay. The Image source gets image and caption animations with the same effects.',
				'<strong>New:</strong> Layer Click Action: A block in a Custom Blocks slide can move the carousel to the next, previous or a chosen slide when clicked, or be marked as decorative so screen readers skip it.',
				'<strong>New:</strong> Navigation: <strong>Plain</strong>, <strong>Circle</strong> and <strong>Square</strong> arrow styles, eight positions including <strong>Center Split</strong>, an option to place top/bottom arrows inside the slider, screen-reader labels, separate Next arrow colors and an arrow border width.',
				'<strong>New:</strong> Pagination: <strong>Bullets</strong>, <strong>Pills</strong>, <strong>Fraction</strong> and <strong>Progress Bar</strong> types at the bottom, top, left or right of the slider, with left/right columns inside or beside the slider and a vertical direction for bullets and pills.',
				'<strong>Free:</strong> <strong>Touch Move</strong>, <strong>Disable on Interaction</strong>, <strong>Pause on Mouse Enter</strong> and <strong>Show On Tablet/Mobile</strong> for the arrows and pagination no longer require Pro.',
				'<strong>Improvement:</strong> Carousel Items: The Duplicate and Remove icons are now buttons that work with the keyboard and screen readers.',
				'<strong>Fix:</strong> Columns: The Tablet column count now applies from 641px to 1024px wide, matching the rest of the block\'s responsive settings - before, screens wider than 768px used the Desktop count. The editor\'s Tablet and Mobile previews now show the matching column count.',
				'<strong>Fix:</strong> Caption: The caption padding Reset button set the bottom padding to 50px instead of 5px.',
				'<strong>Privacy:</strong> Template Library: Nothing is requested from the template server until an administrator clicks <strong>Connect</strong> in the library, and its requests no longer carry your site address.',
				'<strong>Privacy:</strong> The dashboard loads nothing from other sites: its images and the plan details are bundled, and the demos, tutorial videos and checkout open in a new tab.',
				'<strong>Privacy:</strong> The demo images of the block patterns and new carousels are bundled with the plugin.',
				'<strong>Improvement:</strong> A new Custom Blocks carousel starts with neutral demo slides; their buttons no longer link to other bPlugins products.',
				'<strong>Privacy:</strong> Google Fonts are off by default. A font chosen in the Typography settings loads from Google only after an administrator turns on <strong>Load Google Fonts</strong> (Tools > Carousel Block > Settings).',
				'<strong>New:</strong> Settings page in the dashboard (Tools > Carousel Block > Settings) with <strong>Load Google Fonts</strong> and an option to delete the plugin\'s data when it is uninstalled.',
				'<strong>Security:</strong> Template Library imports are hardened: the template is fetched by the server, and only images from the template server are copied to the Media Library, by users who can upload files.',
				'<strong>Update:</strong> Freemius Lite SDK 2.3.2. It never deactivates plugins. The opt-in screen opens only once, after the plugin is activated on its own (not after a bulk activation), and uses only images bundled with the plugin. Its scripts load only on the screens that use them.',
				'<strong>Improvement:</strong> While Carousel Block Pro is active, the free plugin stays idle and says so on the Plugins screen. It never deactivates Pro or itself.',
				'<strong>Improvement:</strong> The license activation screen is no longer part of the free plugin.',
				'<strong>Removed:</strong> The empty English (en_US) language files.',
				'<strong>Readme:</strong> New External services section, build steps naming the exact source of each release, and tested up to WordPress 7.2.',
				'<strong>Security:</strong> A slide link now has to be a relative address or use a protocol WordPress allows in posts, such as web, email, phone or SMS; a saved javascript: or data: link no longer becomes a link.',
				'<strong>Update:</strong> Swiper 14.5.0 (was 11.2.6), the current release of the carousel engine.',
				'<strong>Security:</strong> Arrow and pagination sizes, the arrow border width and the custom positions are checked before they go into the carousel\'s styles, so they can no longer add other CSS to the page.',
				'<strong>Fix:</strong> With "delete data" on, deleting the plugin no longer deletes the carousels saved with Carousel Block Pro.'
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
				'Add Masonry Layout'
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
		__('The Template Library connection, favorites and cached template lists', 'b-carousel-block'),
		__('Setup wizard answers', 'b-carousel-block')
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

// ─── Setup wizard (bpl-tools Admin/Onboarding) ────────────────────────────────
// The free plugin's wizard covers what the free plugin does: no locked rows and no Pro-only choices.
export const onboardingInfo = ({ compareUrl = '' } = {}) => [
	{
		key: 'welcome',
		title: __('Welcome to Carousel Block', 'b-carousel-block'),
		subtitle: __('Build responsive image and content carousels right in the block editor, without code.', 'b-carousel-block'),
		// A local poster (media.thumbnail) that opens the video on YouTube in a new tab
		video: { url: 'https://www.youtube.com/watch?v=LPbxSxo8eP8', isYoutube: true, title: __('Carousel Block overview', 'b-carousel-block') },
		bullets: [
			__('Image carousels, logo sliders and galleries from the Media Library', 'b-carousel-block'),
			__('Content slides built from any blocks, with entrance animations', 'b-carousel-block'),
			__('Columns, height and width for desktop, tablet and mobile', 'b-carousel-block'),
			__('Ready-made designs in the Template Library', 'b-carousel-block')
		],
		nextLabel: __('Let\'s Get Started', 'b-carousel-block')
	},
	{
		key: 'features',
		title: __('What\'s Included', 'b-carousel-block'),
		subtitle: __('Everything below is ready to use on this site.', 'b-carousel-block'),
		features: [
			{ title: __('Image & Content Carousels', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Slides from images, or from any blocks in their own editor.', 'b-carousel-block') },
			{ title: __('Arrows & Pagination', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Plain, Circle and Square arrows, and Bullets, Pills, Fraction and Progress Bar pagination, in many positions.', 'b-carousel-block') },
			{ title: __('Autoplay, Touch & Effects', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Autoplay with pause on hover, touch swipe, and Slide, Fade and Creative effects.', 'b-carousel-block') },
			{ title: __('Entrance Animations', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Fade, Fade Up, Fade Down, Slide From Left, Slide From Right and Zoom In for the blocks, images and captions in each slide.', 'b-carousel-block') },
			{ title: __('Responsive Layout', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Columns, width and height for desktop, tablet and mobile.', 'b-carousel-block') },
			{ title: __('Template Library', 'b-carousel-block'), badge: __('Included', 'b-carousel-block'), description: __('Import ready-made carousel designs from the editor toolbar.', 'b-carousel-block') }
		],
		...(compareUrl ? { secondaryAction: { label: __('Compare Free and Pro', 'b-carousel-block'), url: compareUrl } } : {})
	},
	{
		key: 'done',
		title: __('You\'re All Set!', 'b-carousel-block'),
		subtitle: __('Your first carousel is a couple of clicks away.', 'b-carousel-block'),
		tipsLabel: __('Adding a carousel in the block editor:', 'b-carousel-block'),
		tips: [
			__('Open any post or page and type <strong>/Carousel</strong> to insert the block.', 'b-carousel-block'),
			__('Pick <strong>Image</strong> for a photo or logo carousel, or <strong>Custom Blocks/Content</strong> to build slides from any blocks.', 'b-carousel-block'),
			__('Set columns, arrows, pagination and autoplay in the sidebar, or import a ready-made design from the <strong>Template Library</strong> button in the toolbar.', 'b-carousel-block')
		],
		secondaryAction: { label: __('Read the Documentation', 'b-carousel-block'), url: `https://bplugins.com/docs/${slug}/` }
	}
];
