// Classes that already carry a prefix: the plugin's own, and those of Swiper, WordPress and bpl-tools
const PREFIXED = /^(bicb[A-Z]|bPl|swiper|wp-|is-|has-)/;

/**
 * Pairs every unprefixed class with its bicb-prefixed twin: 'carouselItem caption' => 'carouselItem bicbCarouselItem caption bicbCaption'.
 * The plugin's own CSS and scripts select the prefixed names only; the old names stay on the elements so custom CSS written for them keeps matching.
 *
 * @param names (required): Space separated class names, or a list of them; empty entries are skipped (String|Array)
 * @returns String
 */
export const pairClasses = names => (Array.isArray(names) ? names : [names])
	.filter(Boolean)
	.join(' ')
	.split(/\s+/)
	.filter(Boolean)
	.map(name => PREFIXED.test(name) ? name : `${name} bicb${name.charAt(0).toUpperCase()}${name.slice(1)}`)
	.join(' ');
