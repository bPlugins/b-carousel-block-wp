<?php
/**
 * Plugin bootstrap: constants, versions, the plugin-list link and the bundled patterns.
 *
 * @package BICB
 */

/**
 * Loads the plugin the way WordPress does and checks what it hooks in.
 */
class PluginTest extends WP_UnitTestCase {

	/**
	 * The constants every other file relies on.
	 */
	public function test_constants() {
		$this->assertTrue( defined( 'BICB_VERSION' ) );
		$this->assertTrue( defined( 'BICB_DIR_URL' ) );
		$this->assertTrue( defined( 'BICB_DIR_PATH' ) );
		$this->assertFileExists( BICB_DIR_PATH . 'index.php' );
		$this->assertFileExists( BICB_DIR_PATH . 'build/block.json' );
		$this->assertFileExists( BICB_DIR_PATH . 'build/render.php' );
	}

	/**
	 * BICB_VERSION and the block.json version cache-bust the assets, WordPress.org reads the readme and
	 * the plugin list reads the header: all four must agree.
	 */
	public function test_version_constant_header_and_readme_agree() {
		$header = get_file_data( BICB_DIR_PATH . 'index.php', [ 'Version' => 'Version' ] )['Version'];
		$readme = file_get_contents( BICB_DIR_PATH . 'readme.txt' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents

		$this->assertMatchesRegularExpression( '/^\d+\.\d+\.\d+$/', $header );
		$this->assertSame( $header, BICB_VERSION );
		$this->assertSame( 1, preg_match( '/^Stable tag:\s*(\S+)/mi', $readme, $m ) );
		$this->assertSame( $m[1], $header );

		$block = wp_json_file_decode( BICB_DIR_PATH . 'build/block.json', [ 'associative' => true ] );
		$this->assertSame( $header, $block['version'], 'build/block.json version (cache-busts the block assets)' );
	}

	/**
	 * "Help & Demos" is added to this plugin's row only.
	 */
	public function test_plugin_action_link() {
		$basename = plugin_basename( BICB_DIR_PATH . 'index.php' );
		$links    = apply_filters( 'plugin_action_links', [], $basename );

		$this->assertArrayHasKey( 'help-and-demos', $links );
		$this->assertStringContainsString( 'page=carousel-block', $links['help-and-demos'] );
		$this->assertSame( [], apply_filters( 'plugin_action_links', [], 'other/other.php' ), 'Only this plugin gets the link' );
	}

	/**
	 * The patterns in includes/patterns.json are registered under their own category, with their
	 * images from the plugin folder: inserting one loads nothing from another server.
	 */
	public function test_patterns_use_bundled_images() {
		$names = array_column( wp_json_file_decode( BICB_DIR_PATH . 'includes/patterns.json', [ 'associative' => true ] ), 'name' );
		$this->assertNotEmpty( $names );
		$this->assertTrue( WP_Block_Pattern_Categories_Registry::get_instance()->is_registered( 'bicbPattern' ) );

		foreach ( $names as $name ) {
			$pattern = WP_Block_Patterns_Registry::get_instance()->get_registered( $name );
			$this->assertIsArray( $pattern, "$name is registered" );
			$this->assertStringNotContainsString( '{bicbImagesUrl}', $pattern['content'], "$name has its image URL filled in" );
			$this->assertContains( 'bicbPattern', $pattern['categories'] );
		}
	}

	/**
	 * The free plugin pauses while Pro is there: with bicb_fs() defined (Pro's includes/fs.php) the
	 * main file only adds the "Pro is active" notice, on the Plugins screen, and loads nothing else.
	 */
	public function test_main_file_stays_idle_when_pro_is_loaded() {
		$this->assertTrue( function_exists( 'bicb_fs' ) );
		$included = count( get_included_files() );
		$notices  = has_action( 'admin_notices' ) ? count( $GLOBALS['wp_filter']['admin_notices']->callbacks, COUNT_RECURSIVE ) : 0;

		require BICB_DIR_PATH . 'index.php'; // A second copy, as when Pro loaded first: no constant or class is defined twice.

		$this->assertSame( $included, count( get_included_files() ), 'Nothing else is loaded' );
		$this->assertGreaterThan( $notices, count( $GLOBALS['wp_filter']['admin_notices']->callbacks, COUNT_RECURSIVE ) );

		wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
		$GLOBALS['pagenow'] = 'plugins.php';
		ob_start();
		do_action( 'admin_notices' );
		$out = ob_get_clean();
		$this->assertStringContainsString( 'Carousel Block Pro is active', $out );

		$GLOBALS['pagenow'] = 'index.php';
		ob_start();
		do_action( 'admin_notices' );
		$this->assertStringNotContainsString( 'Carousel Block Pro is active', ob_get_clean(), 'Only on the Plugins screen' );
		unset( $GLOBALS['pagenow'] );
	}
}
