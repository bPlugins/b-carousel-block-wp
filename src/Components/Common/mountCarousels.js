import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../../bpl-tools/utils/common';

import Style from './Style';
import Carousel from './Carousel';
import { resolveAttributes } from '../../utils/functions';

export const blockSelector = '.wp-block-bicb-carousel';

// render.php prints the settings in a script tag right inside the block. WordPress removes script tags from the HTML of authors without unfiltered_html, so only the plugin can have written it and its slide HTML can be trusted.
// An attribute can't be trusted, whatever its name: any author can type a `data-attributes` (used up to 1.3.0, still in cached pages), and the Interactivity API writes any attribute from a typed `data-wp-bind`. So slide HTML from there is cleaned first
const getSettings = el => [...el.children].find(child => 'SCRIPT' === child.tagName && child.classList.contains('bicbSettings'));

const readAttributes = el => {
	const settings = getSettings(el);
	if (settings) {
		return JSON.parse(settings.textContent);
	}

	const attributes = JSON.parse(el.getAttribute('data-attributes'));
	const clean = item => item && 'object' === typeof item ? { ...item, content: '', contentHtml: sanitizeHTML(item.contentHtml || '') } : {};

	return { ...attributes, carousels: Array.isArray(attributes.carousels) ? attributes.carousels.map(clean) : [], overlay: clean(attributes.overlay) };
};

let copies = 0;

/**
 * Starts the carousels printed by render.php that have not started yet: those of the page, or the ones inside a slide.
 *
 * @param root (required): Where to look (Document|Element)
 * @param options (optional): { isBackend, device } of the carousel around them, for the editor (Object)
 * @returns The React roots, to unmount with the slide (Array)
 */
export const mountCarousels = (root, { isBackend = false, device } = {}) => {
	const roots = [];

	root.querySelectorAll(blockSelector).forEach(el => {
		if (!getSettings(el) && !el.hasAttribute('data-attributes')) {
			return; // Already started, or not printed by this block
		}

		let attributes;
		try {
			attributes = resolveAttributes(readAttributes(el)); // Fills source/layout for blocks saved before those selectors existed
		} catch {
			return; // Broken data must not stop the other carousels
		}
		getSettings(el)?.remove();
		el.removeAttribute('data-attributes');

		// The styles go by id, so it has to be a plain one (typed HTML can hold anything) and the only one on the page (Masonry's loop copies hold the same carousel twice)
		const id = /^[a-z][\w-]*$/i.test(el.id) ? el.id : 'bicbCarousel';
		if (id !== el.id || 1 < el.ownerDocument.querySelectorAll(`[id="${id}"]`).length) {
			el.id = `${id}-copy${++copies}`;
		}

		const reactRoot = createRoot(el);
		reactRoot.render(<>
			<Style attributes={attributes} id={el.id} />

			<Carousel attributes={attributes} id={el.id} isBackend={isBackend} device={device} isNested={!!el.parentElement?.closest(blockSelector)} />
		</>);
		roots.push(reactRoot);
	});

	return roots;
};
