import { effects, defaultDuration, defaultEasing } from './presets';

/**
 * The element animation stylesheet, built from the presets so the effect list lives in one place.
 * The runtime injects it into the carousel's document (the page, or the editor canvas iframe) and the content modal gets it as an editor style.
 *
 * Markup (added by includes/Animation.php, or by the modal preview):
 *   [data-bicb-in=effect] with the --bicb-in-dur/-delay/-ease vars
 * State (set by the runtime on each slide): [data-bicb-state=idle|in|leave]
 *   no state: nothing applies, so the content is visible before (or without) JS
 *   idle: the IN animation is paused at its first frame, so an inactive slide never flashes its final state
 *   in: plays IN; leave: holds everything at rest while the slide moves away
 */

const getAnimationCSS = () => {
	const names = effects.map(({ value }) => `[data-bicb-in="${value}"]{--bicb-in-name:bicb-${value}}`).join('');

	const keyframes = effects.map(({ value, keyframes }) => `@keyframes bicb-${value}{${keyframes}}`).join('');

	return `${keyframes}${names}
[data-bicb-state] [data-bicb-in]{animation-name:var(--bicb-in-name);animation-duration:var(--bicb-in-dur, ${defaultDuration}ms);animation-timing-function:var(--bicb-in-ease, ${defaultEasing});animation-delay:var(--bicb-in-delay, 0ms);animation-fill-mode:both;animation-direction:normal;animation-iteration-count:1;animation-play-state:running}
[data-bicb-state="idle"] [data-bicb-in]{animation-play-state:paused;animation-delay:0s}
[data-bicb-state="leave"] [data-bicb-in]{animation:none}
@media (prefers-reduced-motion: reduce){[data-bicb-state] [data-bicb-in]{animation-duration:1ms !important;animation-delay:0s !important}}`;
};
export default getAnimationCSS;
