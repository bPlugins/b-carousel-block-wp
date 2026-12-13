<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

$id = wp_unique_id( 'bicbCarousel-' );

// Hand-edited markup: block validation lets a string through as the items list, and an item that isn't an object would crash the frontend render, so both are dropped. The item classes and CSS are built from this same list
$attributes['carousels'] = is_array( $attributes['carousels'] ?? null ) ? array_values( array_filter( $attributes['carousels'], 'is_array' ) ) : [];

// Custom Blocks source: render each item's block markup here so dynamic blocks and shortcodes work, and send only the HTML to the frontend. Same call as the editor's /bicb/v1/render route, so the canvas matches; it also adds the blocks' element animation markup
if ( 'blocks' === ( $attributes['source'] ?? '' ) ) {
	foreach ( $attributes['carousels'] as $bicbIndex => $bicbCarousel ) {
		$attributes['carousels'][ $bicbIndex ]['contentHtml'] = \BICB\Animation::renderContent( is_string( $bicbCarousel['content'] ?? null ) ? $bicbCarousel['content'] : '' );
		unset( $attributes['carousels'][ $bicbIndex ]['content'] );
	}
}

// The overlay layer is a Premium feature: drop whatever the Premium version saved (any shape), so none of its markup reaches the page
unset( $attributes['overlay'] );
?>
<div
	<?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped internally by get_block_wrapper_attributes(). ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( wp_json_encode( $attributes ?? [] ) ); ?>'
></div>
