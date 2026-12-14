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
	 * Reads the data-attributes JSON, printed with single quotes.
	 *
	 * @param string $html HTML.
	 * @return array
	 */
	private function attributes( $html ) {
		$this->assertSame( 1, preg_match( "/data-attributes='([^']*)'/", $html, $m ), 'data-attributes is printed' );
		$attributes = json_decode( html_entity_decode( $m[1], ENT_QUOTES ), true );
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

		$this->assertStringNotContainsString( '<script', $html );
		$this->assertStringNotContainsString( 'href=', $html, 'No link is printed server-side; the view script sanitizes it' );
		$this->assertSame( 1, substr_count( $html, "data-attributes='" ) );

		$attributes = $this->attributes( $html );
		$this->assertSame( $title, $attributes['carousels'][0]['title'], 'The value survives as data, not markup' );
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
