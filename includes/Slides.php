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
						// A carousel inside the slide comes back to clean() from here
						$attrs['carousels'][ $key ]['content'] = wp_kses( $slide['content'], $allowedHtml, $allowedProtocols );
					}
				}

				if ( is_string( $attrs['overlay']['content'] ?? null ) ) {
					$attrs['overlay']['content'] = wp_kses( $attrs['overlay']['content'], $allowedHtml, $allowedProtocols );
				}

				$blocks[ $index ]['attrs'] = $attrs;
			}

			if ( !empty( $block['innerBlocks'] ) ) {
				$blocks[ $index ]['innerBlocks'] = self::cleanBlocks( $block['innerBlocks'], $allowedHtml, $allowedProtocols );
			}
		}

		return $blocks;
	}
}
new Slides();
