<?php
namespace BICB;

if ( !defined( 'ABSPATH' ) ) { exit; }

/**
 * Slides class.
 *
 * Cleans the blocks inside slides when WordPress cleans the content around them. A slide's blocks are stored as markup
 * in the carousel's settings, and WordPress before 7.2 doesn't clean the settings of blocks written there.
 *
 * It runs only where WordPress itself runs wp_kses(), so what authors with unfiltered_html save stays as it is.
 *
 * @since 1.3.1
 * @package BICB
 */
class Slides{
	/**
	 * How many slides deep a carousel can sit. A deeper one isn't rendered: every level multiplies the size of the page.
	 */
	const MAX_DEPTH = 5;

	/**
	 * How many slides are being cleaned now, one inside the other.
	 *
	 * @var int
	 */
	private static $depth = 0;

	/**
	 * Hashes of the slides already cleaned in this request, with the rules they were cleaned by.
	 *
	 * @var array<string, true>
	 */
	private static $cleaned = [];

	/**
	 * Constructor.
	 *
	 * Runs before wp_pre_kses_block_attributes() (priority 10), which turns itself off while it works.
	 */
	public function __construct(){
		add_filter( 'pre_kses', [$this, 'clean'], 9, 3 );
	}

	/**
	 * Cleans the slide content of every carousel in the markup.
	 *
	 * @since 1.3.1
	 *
	 * @param string $content Content that wp_kses() is about to clean.
	 * @param array|string $allowedHtml Allowed tags, or a context name such as 'post'.
	 * @param string[] $allowedProtocols Allowed URL protocols.
	 * @return string
	 */
	public function clean( $content, $allowedHtml, $allowedProtocols ){
		if ( !is_string( $content ) || false === strpos( $content, 'wp:bicb/carousel' ) ) {
			return $content;
		}

		// WordPress 7.2 and later: its own cleaning, which runs next, also covers the blocks inside slides
		if ( 'legacy' !== ( $GLOBALS['wp_kses_operating_mode'] ?? 'legacy' ) ) {
			return $content;
		}

		// WordPress cleans every setting once more after this filter, so each slide comes back here. Cleaning it again would double the work with every carousel inside another
		if ( isset( self::$cleaned[ self::hash( $content, $allowedHtml, $allowedProtocols ) ] ) ) {
			return $content;
		}

		// WordPress repairs a block comment that ends in "--->" just before it reads the blocks. Repair it here too, so no carousel goes unseen
		if ( false !== strpos( $content, '--->' ) ) {
			$content = (string) preg_replace_callback( '%<!--(.*?)--->%', static function ( $matches ) {
				return '<!--' . rtrim( $matches[1], '-' ) . '-->';
			}, $content );
		}

		return serialize_blocks( self::cleanBlocks( parse_blocks( $content ), $allowedHtml, $allowedProtocols ) );
	}

	/**
	 * Cleans the carousels in a list of parsed blocks and in their inner blocks.
	 *
	 * @since 1.3.1
	 *
	 * @param array $blocks Parsed blocks.
	 * @param array|string $allowedHtml Allowed tags, or a context name.
	 * @param string[] $allowedProtocols Allowed URL protocols.
	 * @return array
	 */
	private static function cleanBlocks( $blocks, $allowedHtml, $allowedProtocols ){
		foreach ( $blocks as $index => $block ) {
			if ( 'bicb/carousel' === $block['blockName'] ) {
				$attrs = $block['attrs'];

				foreach ( is_array( $attrs['carousels'] ?? null ) ? $attrs['carousels'] : [] as $key => $slide ) {
					if ( is_string( $slide['content'] ?? null ) ) {
						$attrs['carousels'][ $key ]['content'] = self::cleanSlide( $slide['content'], $allowedHtml, $allowedProtocols );
					}
				}

				if ( is_string( $attrs['overlay']['content'] ?? null ) ) {
					$attrs['overlay']['content'] = self::cleanSlide( $attrs['overlay']['content'], $allowedHtml, $allowedProtocols );
				}

				$blocks[ $index ]['attrs'] = $attrs;
			}

			if ( !empty( $block['innerBlocks'] ) ) {
				$blocks[ $index ]['innerBlocks'] = self::cleanBlocks( $block['innerBlocks'], $allowedHtml, $allowedProtocols );
			}
		}

		return $blocks;
	}

	/**
	 * Cleans one slide's markup. A carousel inside it comes back to clean() from here.
	 *
	 * @since 1.3.1
	 *
	 * @param string $content Block markup.
	 * @param array|string $allowedHtml Allowed tags, or a context name.
	 * @param string[] $allowedProtocols Allowed URL protocols.
	 * @return string Empty for a carousel too deep to be rendered.
	 */
	private static function cleanSlide( $content, $allowedHtml, $allowedProtocols ){
		if ( self::$depth > self::MAX_DEPTH ) {
			return '';
		}

		// WordPress turns its own block cleaning off while it works. The blocks of this slide need it, also when it is WordPress that got us here
		$isOff = false === has_filter( 'pre_kses', 'wp_pre_kses_block_attributes' );
		if ( $isOff ) {
			add_filter( 'pre_kses', 'wp_pre_kses_block_attributes', 10, 3 );
		}

		self::$depth++;
		try {
			$content = wp_kses( $content, $allowedHtml, $allowedProtocols );
		} finally {
			self::$depth--;

			if ( $isOff ) {
				remove_filter( 'pre_kses', 'wp_pre_kses_block_attributes', 10 );
			}
		}

		self::$cleaned[ self::hash( $content, $allowedHtml, $allowedProtocols ) ] = true;

		return $content;
	}

	/**
	 * Identifies a piece of content together with the rules it is cleaned by.
	 *
	 * @since 1.3.1
	 *
	 * @param string $content Block markup.
	 * @param array|string $allowedHtml Allowed tags, or a context name, whose tags plugins can change at any time.
	 * @param string[] $allowedProtocols Allowed URL protocols.
	 * @return string
	 */
	private static function hash( $content, $allowedHtml, $allowedProtocols ){
		$rules = [ is_array( $allowedHtml ) ? $allowedHtml : wp_kses_allowed_html( $allowedHtml ), $allowedProtocols ? $allowedProtocols : wp_allowed_protocols() ];

		return hash( 'sha256', wp_json_encode( $rules ) . $content );
	}
}
new Slides();
