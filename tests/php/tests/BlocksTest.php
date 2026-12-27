<?php
/**
 * Block registration and the server-rendered wrapper.
 *
 * @package BICB
 */

/**
 * The carousel is drawn by React; the server prints the wrapper and the attributes the view script
 * reads. That output is what gets escaped, so it is pinned here.
 */
class BlocksTest extends WP_UnitTestCase {

	/**
	 * Renders one carousel block and returns its HTML.
	 *
	 * @param array $attrs Block attributes.
	 * @return string
	 */
	private function render( $attrs = [] ) {
		// An empty array would serialise as "[]", which is not valid block markup.
		$json = $attrs ? serialize_block_attributes( $attrs ) . ' ' : '';

		return do_blocks( '<!-- wp:bicb/carousel ' . $json . '/-->' );
	}

	/**
	 * Reads the settings JSON, printed in a script tag inside the block.
	 *
	 * @param string $html HTML.
	 * @return array
	 */
	private function attributes( $html ) {
		$this->assertSame( 1, preg_match( '#<script\b[^>]*\bbicbSettings\b[^>]*>(.*?)</script>#s', $html, $m ), 'The settings are printed' );
		$attributes = json_decode( $m[1], true );
		$this->assertIsArray( $attributes );
		return $attributes;
	}

	/**
	 * Every block in build/ is registered and renders through render.php.
	 */
	public function test_blocks_are_registered() {
		$files = array_merge( glob( BICB_DIR_PATH . 'build/block.json' ) ?: [], glob( BICB_DIR_PATH . 'build/*/block.json' ) ?: [] );   // no GLOB_BRACE: musl (Alpine) PHP lacks it
		$this->assertNotEmpty( $files );

		foreach ( $files as $file ) {
			$name  = wp_json_file_decode( $file, [ 'associative' => true ] )['name'];
			$block = WP_Block_Type_Registry::get_instance()->get_registered( $name );

			$this->assertInstanceOf( WP_Block_Type::class, $block, "$name is registered" );
			$this->assertTrue( $block->is_dynamic(), "$name renders through render.php" );
		}
		$this->assertArrayHasKey( 'carousels', WP_Block_Type_Registry::get_instance()->get_registered( 'bicb/carousel' )->attributes );
	}

	/**
	 * With default attributes: the block wrapper, a unique id and the attributes the view script reads.
	 */
	public function test_renders_wrapper_with_default_attributes() {
		$html = $this->render();

		$this->assertStringContainsString( 'wp-block-bicb-carousel', $html );
		$this->assertMatchesRegularExpression( "/id='bicbCarousel-\d+'/", $html );

		$attributes = $this->attributes( $html );
		$this->assertSame( [], $attributes['carousels'] );
		$this->assertArrayHasKey( 'carouselOptions', $attributes, 'Defaults from block.json are printed' );
	}

	/**
	 * Two carousels on one page never share an id.
	 */
	public function test_ids_are_unique() {
		preg_match_all( "/id='(bicbCarousel-\d+)'/", $this->render() . $this->render(), $m );

		$this->assertCount( 2, $m[1] );
		$this->assertNotSame( $m[1][0], $m[1][1] );
	}

	/**
	 * A Contributor can save any attribute value: nothing in it may close the attribute or open a tag.
	 */
	public function test_attribute_values_cannot_break_out_of_the_markup() {
		$title = "'\"><script>alert(1)</script>";
		$html  = $this->render(
			[
				'carousels' => [
					[
						'image'  => [ 'url' => 'https://example.com/a.jpg' ],
						'title'  => $title,
						'action' => 'link',
						'link'   => 'javascript:alert(1)',
					],
				],
			]
		);

		$this->assertSame( 1, substr_count( $html, '<script' ), 'Only the settings tag' );
		$this->assertStringNotContainsString( 'href=', $html, 'No link is printed server-side; the view script sanitizes it' );
		$this->assertSame( 1, substr_count( $html, 'class="bicbSettings"' ) );

		$attributes = $this->attributes( $html );
		$this->assertSame( $title, $attributes['carousels'][0]['title'], 'The value survives as data, not markup' );
	}

	/**
	 * A carousel inside a slide: WordPress does not clean its blocks on save, so render.php does.
	 */
	public function test_nested_carousel_content_is_cleaned() {
		$evil  = '<!-- wp:html --><img src="x" onerror="alert(1)">Kept<!-- /wp:html -->';
		$inner = '<!-- wp:bicb/carousel ' . serialize_block_attributes( [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $evil ] ] ] ) . ' /-->';
		$outer = $this->attributes( $this->render( [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $inner ] ] ] ) );
		$html  = $this->attributes( $outer['carousels'][0]['contentHtml'] )['carousels'][0]['contentHtml'];

		$this->assertStringContainsString( 'Kept', $html );
		$this->assertStringNotContainsString( 'onerror', $html );
	}

	/**
	 * Carousels inside each other: five levels are rendered, deeper ones are not.
	 */
	public function test_nested_carousels_stop_after_five_levels() {
		foreach ( [ 5 => true, 6 => false ] as $levels => $shown ) {
			$html = $this->render( [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $this->nest( $levels ) ] ] ] );
			for ( $i = 0; $i < $levels && false !== strpos( $html, 'bicbSettings' ); $i++ ) {
				$html = $this->attributes( $html )['carousels'][0]['contentHtml'];
			}
			$html = false === strpos( $html, 'bicbSettings' ) ? $html : $this->attributes( $html )['carousels'][0]['contentHtml'];
			$this->assertSame( $shown, false !== strpos( $html, 'Deepest' ), "$levels levels" );
		}
	}

	/**
	 * Cleaning deeply nested carousels must not take twice as long with every level. Counts wp_kses() runs, not time.
	 */
	public function test_cleaning_nested_carousels_stays_fast() {
		$runs  = 0;
		$count = static function ( $content ) use ( &$runs ) {
			$runs++;
			return $content;
		};
		add_filter( 'wp_kses_force_legacy_parser', '__return_true', 11 ); // The way WordPress before 7.2 cleans
		add_filter( 'pre_kses', $count, 1 );
		$saved = wp_kses_post( $this->nest( 20, '<!-- wp:html --><img src="x" onerror="alert(1)">Deepest<!-- /wp:html -->' ) );
		remove_filter( 'pre_kses', $count, 1 );
		remove_filter( 'wp_kses_force_legacy_parser', '__return_true', 11 );

		$this->assertLessThan( 1000, $runs );
		$this->assertStringNotContainsString( 'onerror', $saved );
	}

	/**
	 * A slide is cleaned however its carousel's block comment is written.
	 */
	public function test_slides_are_cleaned_whatever_the_delimiter() {
		add_filter( 'wp_kses_force_legacy_parser', '__return_true', 11 ); // The way WordPress before 7.2 cleans
		$evil = '<!-- wp:test/raw {"text":"Kept \u003cimg src=x onerror=alert(1)\u003e"} /-->';
		foreach ( [ 1, 2, 3 ] as $levels ) {
			$markup = $this->nest( $levels, $evil );
			foreach ( [ $markup, str_replace( ' /-->', ' /--->', $markup ), str_replace( ' /-->', ' /----->', $markup ), str_replace( '<!-- wp:', "<!-- \n wp:", $markup ) ] as $variant ) {
				$saved = wp_kses_post( $variant );
				$this->assertStringNotContainsString( 'onerror', $saved );
				$this->assertStringContainsString( 'Kept', $saved );
			}
		}
		remove_filter( 'wp_kses_force_legacy_parser', '__return_true', 11 );
	}

	/**
	 * Carousels inside each other, with some content in the last one.
	 *
	 * @param int    $levels  How many carousels.
	 * @param string $content The last one's slide.
	 * @return string Block markup.
	 */
	private function nest( $levels, $content = '<!-- wp:paragraph --><p>Deepest</p><!-- /wp:paragraph -->' ) {
		for ( $i = 0; $i < $levels; $i++ ) {
			$content = '<!-- wp:bicb/carousel ' . serialize_block_attributes( [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $content ] ] ] ) . ' /-->';
		}
		return $content;
	}

	/**
	 * The view script trusts the settings script, so HTML typed by an author without unfiltered_html must not be able to carry one.
	 */
	public function test_authors_cannot_type_the_settings() {
		$this->assertStringNotContainsString( '<script', wp_kses_post( '<div class="wp-block-bicb-carousel"><script type="application/json" class="bicbSettings">{}</script></div>' ) );
	}

	/**
	 * A shortcode name in the settings stays text, so it can't break the JSON when WordPress runs shortcodes on the page.
	 */
	public function test_shortcodes_do_not_run_inside_the_settings() {
		add_shortcode( 'bicb_test', static function () {
			return '"broken"';
		} );
		$html = do_shortcode( $this->render( [ 'carousels' => [ [ 'title' => 'A [bicb_test] title' ] ] ] ) );
		remove_shortcode( 'bicb_test' );

		$this->assertSame( 'A [bicb_test] title', $this->attributes( $html )['carousels'][0]['title'] );
	}

	/**
	 * Blocks inside slides, also in a carousel inside a slide, are cleaned like the blocks around them when WordPress cleans the content.
	 */
	public function test_slide_blocks_are_cleaned_with_the_content() {
		$block  = static function ( $name, $attrs ) {
			return serialize_blocks( [ [ 'blockName' => $name, 'attrs' => $attrs, 'innerBlocks' => [], 'innerHTML' => '', 'innerContent' => [] ] ] );
		};
		$evil   = $block( 'test/raw', [ 'text' => 'Kept <img src=x onerror=alert(1)>' ] );
		$nested = $block( 'bicb/carousel', [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $evil ] ] ] );

		foreach ( [ $evil, $nested ] as $slide ) {
			$saved = wp_kses_post( $block( 'bicb/carousel', [ 'source' => 'blocks', 'carousels' => [ [ 'content' => $slide ] ], 'overlay' => [ 'content' => $evil ] ] ) );
			$attrs = parse_blocks( $saved )[0]['attrs'];

			$this->assertStringNotContainsString( 'onerror', $saved );
			$this->assertStringContainsString( 'Kept', $attrs['carousels'][0]['content'] );
			$this->assertStringContainsString( 'Kept', $attrs['overlay']['content'] );
		}
	}

	/**
	 * Hand-edited markup: an item that is not an object, or a list that is not a list, would crash the
	 * view script, so render.php drops them.
	 */
	public function test_broken_items_are_dropped() {
		$attributes = $this->attributes( $this->render( [ 'carousels' => [ 'not an item', [ 'title' => 'Kept' ], 7 ] ] ) );
		$this->assertSame( [ [ 'title' => 'Kept' ] ], $attributes['carousels'] );

		$attributes = $this->attributes( $this->render( [ 'carousels' => 'not a list' ] ) );
		$this->assertSame( [], $attributes['carousels'] );
	}

	/**
	 * Custom Blocks source: each slide's block markup is rendered on the server and only the HTML is sent.
	 */
	public function test_custom_blocks_slides_are_rendered_on_the_server() {
		$attributes = $this->attributes(
			$this->render(
				[
					'source'    => 'blocks',
					'carousels' => [ [ 'content' => '<!-- wp:paragraph --><p>Slide one</p><!-- /wp:paragraph -->' ] ],
				]
			)
		);

		$this->assertMatchesRegularExpression( '#<p[^>]*>Slide one</p>#', $attributes['carousels'][0]['contentHtml'] );
		$this->assertArrayNotHasKey( 'content', $attributes['carousels'][0], 'The raw markup is not sent' );
	}

	/**
	 * The overlay layer is a Pro feature: whatever Pro saved never reaches the page in the free plugin.
	 */
	public function test_pro_overlay_is_not_printed() {
		$attributes = $this->attributes( $this->render( [ 'overlay' => [ 'content' => '<!-- wp:paragraph --><p>Overlay</p><!-- /wp:paragraph -->' ] ] ) );

		$this->assertArrayNotHasKey( 'overlay', $attributes );
	}
}
