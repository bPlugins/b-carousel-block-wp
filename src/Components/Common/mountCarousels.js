import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../../bpl-tools/utils/common';

import Style from './Style';
import Carousel from './Carousel';
import { resolveAttributes } from '../../utils/functions';

export const blockSelector = '.wp-block-bicb-carousel';

// render.php prints the settings in `bicb-attributes`. WordPress removes that name from the HTML of authors without unfiltered_html, so only the plugin can have written it and its slide HTML can be trusted.
// Any author can type a `data-attributes` (the name used up to 1.3.0, still in cached pages), so slide HTML from there is cleaned first
const readAttributes = el => {
	if (el.hasAttribute('bicb-attributes')) {
		return JSON.parse(el.getAttribute('bicb-attributes'));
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

	root.querySelectorAll(`${blockSelector}[bicb-attributes], ${blockSelector}[data-attributes]`).forEach(el => {
		let attributes;
		try {
			attributes = resolveAttributes(readAttributes(el)); // Fills source/layout for blocks saved before those selectors existed
		} catch {
			return; // Broken data must not stop the other carousels
		}
		el.removeAttribute('bicb-attributes');
		el.removeAttribute('data-attributes');

		// A slide shown twice (Masonry's loop copies) holds the same carousel twice; the styles go by id
		if (1 < el.ownerDocument.querySelectorAll(`[id="${el.id}"]`).length) {
			el.id = `${el.id}-copy${++copies}`;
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
