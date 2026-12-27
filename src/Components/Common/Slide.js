import { sanitizeHTML, sanitizeURL } from '../../../../bpl-tools/utils/common';

import { getImageAnimationProps } from '../../ImageAnimation';
import { pairClasses } from '../../utils/classNames';
import useNestedCarousels from './useNestedCarousels';

// The link protocols WordPress allows in post content (wp_allowed_protocols()), minus the obsolete ones. javascript: and data: are never allowed
const linkProtocols = ['http:', 'https:', 'mailto:', 'tel:', 'sms:', 'fax:', 'ftp:', 'ftps:', 'webcal:', 'xmpp:', 'urn:'];

const Slide = (props) => {
	const { attributes, carousel, index, isBackend = false, emptyText = '', device, ...restProps } = props;
	const { source = 'image', elements = { linkNewTab: false } } = attributes;
	const { image, action = 'none', link = '' } = carousel;
	const { url = '' } = image || {};

	if ('blocks' === source) {
		return <ContentSlide {...{ carousel, index, isBackend, device, emptyText }} {...restProps} />;
	}

	const className = pairClasses(`carouselItem carouselItem${index}`);

	// An item without an image yet (just added) is marked in the editor instead of leaving a blank slide
	if (!url) {
		return isBackend ? <div className={pairClasses([className, 'content empty'])} {...restProps}>{emptyText}</div> : null;
	}

	// The caption sits on the image, so the whole item is the link. Any other click action (e.g. one saved by the Premium version) renders a plain item.
	// Relative links and the protocols above only: a saved javascript: or data: link renders a plain item too
	const safeLink = 'link' === action ? sanitizeURL(link, linkProtocols) : null;

	return safeLink ?
		<a className={className} href={safeLink} target={elements?.linkNewTab ? '_blank' : '_self'} rel='noreferrer' {...restProps}>
			<SlideItem {...props} />
		</a> :
		<div className={className} {...restProps}>
			<SlideItem {...props} />
		</div>
}
export default Slide;

// Custom Blocks source. The HTML comes rendered from the server (render.php on the frontend, the /bicb/v1/render route in the editor) so dynamic blocks and core's layout classes work in both; the raw markup is the fallback while it loads. is-layout-flow gives the children core's flow block gap, like the nested editor's root container
const ContentSlide = ({ carousel, index, isBackend, device, emptyText, ...restProps }) => {
	const ref = useNestedCarousels({ isBackend, device });
	const { content = '', contentHtml } = carousel;
	const html = contentHtml ?? content;

	const className = pairClasses(`carouselItem carouselItem${index} content is-layout-flow`);

	if (!html) {
		return isBackend ? <div className={pairClasses([className, 'empty'])} {...restProps}>{emptyText}</div> : null;
	}

	return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} {...restProps} />;
}

const SlideItem = ({ attributes, carousel }) => {
	const { image } = carousel;

	// Element animations: data attributes + CSS vars that src/Animation/runtime.js plays on each slide change
	const animProps = getImageAnimationProps(attributes, carousel);

	return <>
		<figure className={pairClasses('image')} {...animProps.image}>
			<ImageEl image={image} />
		</figure>

		<CaptionEl attributes={attributes} carousel={carousel} animProps={animProps.caption} />
	</>
}

const ImageEl = ({ image }) => {
	const { url = '', alt = '', title = '' } = image || {};

	return <img src={url} alt={alt || title} />
}

// Always on the image; a hidden caption stays hidden and any other display (e.g. one saved by the Premium version) shows normally. The animation sits on the text, not the overlay
const CaptionEl = ({ attributes, carousel, animProps = {} }) => {
	const { display = 'none' } = attributes?.caption || {};
	const { caption: capText = '' } = carousel;

	return (capText && 'none' !== display) && <div className={pairClasses('caption displayNormal onImage')}>
		<p dangerouslySetInnerHTML={{ __html: sanitizeHTML(capText) }} {...animProps} />
	</div>
}
