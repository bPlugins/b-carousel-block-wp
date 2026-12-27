<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

// Too many carousels inside each other: every level multiplies the size of the page
if ( \BICB\Animation::getDepth() > \BICB\Slides::MAX_DEPTH ) { return; }

$bicb_id = wp_unique_id( 'bicbCarousel-' );
$bicb_attributes = $attributes; // A copy, so the block attributes WordPress passes in stay untouched

// Hand-edited markup: block validation lets a string through as the items list, and an item that isn't an object would crash the frontend render, so both are dropped. The item classes and CSS are built from this same list
$bicb_attributes['carousels'] = is_array( $bicb_attributes['carousels'] ?? null ) ? array_values( array_filter( $bicb_attributes['carousels'], 'is_array' ) ) : [];

// A carousel inside another one's slide: WordPress cleans the blocks of authors without unfiltered_html when they save, but not blocks stored inside the settings of a block that is itself inside a slide. Clean them here, the same way
if ( \BICB\Animation::isRendering() ) {
	$bicb_attributes = filter_block_kses_value( $bicb_attributes, 'post' );
}

// Custom Blocks source: render each item's block markup here so dynamic blocks and shortcodes work, and send only the HTML to the frontend. Same call as the editor's /bicb/v1/render route, so the canvas matches; it also adds the blocks' element animation markup
if ( 'blocks' === ( $bicb_attributes['source'] ?? '' ) ) {
	foreach ( $bicb_attributes['carousels'] as $bicbIndex => $bicbCarousel ) {
		$bicb_attributes['carousels'][ $bicbIndex ]['contentHtml'] = \BICB\Animation::renderContent( is_string( $bicbCarousel['content'] ?? null ) ? $bicbCarousel['content'] : '' );
		unset( $bicb_attributes['carousels'][ $bicbIndex ]['content'] );
	}
}

// The overlay layer is a Premium feature: drop whatever the Premium version saved (any shape), so none of its markup reaches the page
unset( $bicb_attributes['overlay'] );

// Shortcodes in captions: WordPress would not run them inside the settings printed below
foreach ( $bicb_attributes['carousels'] as $bicbIndex => $bicbCarousel ) {
	if ( is_string( $bicbCarousel['caption'] ?? null ) ) {
		$bicb_attributes['carousels'][ $bicbIndex ]['caption'] = do_shortcode( $bicbCarousel['caption'] );
	}
}

// WordPress saves & as &amp; for authors without unfiltered_html. Addresses, alt texts and labels are used as plain text, so they get their & back. Slide content and captions are HTML and stay as saved
array_walk_recursive( $bicb_attributes, function ( &$bicbValue, $bicbKey ) {
	if ( is_string( $bicbValue ) && !in_array( $bicbKey, [ 'content', 'contentHtml', 'caption' ], true ) ) {
		$bicbValue = str_replace( '&amp;', '&', $bicbValue );
	}
} );

// The settings go in a script tag: WordPress removes script tags from HTML typed by those authors, and an attribute could be written by its Interactivity API (data-wp-bind), so the view script knows this data comes from here.
// "[" is escaped inside the strings, so WordPress doesn't run shortcodes in the finished JSON. With JSON_HEX_QUOT every second part between quotes is the inside of a string
$bicbJson = explode( '"', (string) wp_json_encode( $bicb_attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) );
foreach ( $bicbJson as $bicbIndex => $bicbPart ) {
	if ( 1 === $bicbIndex % 2 ) {
		$bicbJson[ $bicbIndex ] = str_replace( '[', '\u005b', $bicbPart );
	}
}
?>
<div
	<?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped internally by get_block_wrapper_attributes(). ?>
	id='<?php echo esc_attr( $bicb_id ); ?>'
><?php wp_print_inline_script_tag( implode( '"', $bicbJson ), [ 'type' => 'application/json', 'class' => 'bicbSettings' ] ); ?></div>
