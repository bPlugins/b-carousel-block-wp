<?php
/**
 * bicbOptions: the one option the plugin stores, and the move from the options of earlier versions.
 *
 * @package BICB
 */

use BICB\Options;

/**
 * Options are read and written through \BICB\Options.
 */
class OptionsTest extends WP_UnitTestCase {

	/**
	 * Starts every test with nothing stored.
	 */
	public function set_up() {
		parent::set_up();
		delete_option( Options::OPTION );
		foreach ( Options::LEGACY_OPTIONS as $name ) {
			delete_option( $name );
		}
	}

	/**
	 * A new site gets the defaults: nothing deleted on uninstall, no Google Fonts, Template Library not connected.
	 */
	public function test_defaults() {
		$options = Options::getOptions();

		$this->assertFalse( $options['deleteDataOnUninstall'] );
		$this->assertFalse( $options['googleFonts'] );
		$this->assertFalse( $options['templateConsent'] );
		$this->assertSame( [ 'patterns' => [], 'pages' => [] ], $options['favoriteTemplates'] );
		$this->assertIsArray( get_option( Options::OPTION ), 'The move runs once and saves bicbOptions' );
	}

	/**
	 * Pro 1.2.x kept the uninstall choice in bicb_options; 1.3.0 development builds had separate options.
	 * They move into bicbOptions once and are deleted.
	 */
	public function test_legacy_options_move_into_bicb_options() {
		update_option( 'bicb_options', [ 'delete_data_on_uninstall' => true, 'google_fonts' => true ] );
		update_option( 'bicbFavoritesTemplates', [ 'patterns' => [ '12', 12, 'x' ], 'pages' => [ 7 ] ] );
		update_option( 'bicb_template_consent', 1 );

		$options = Options::getOptions();

		$this->assertTrue( $options['deleteDataOnUninstall'] );
		$this->assertTrue( $options['googleFonts'] );
		$this->assertTrue( $options['templateConsent'] );
		$this->assertSame( [ 12, 0 ], $options['favoriteTemplates']['patterns'] );
		$this->assertSame( [ 7 ], $options['favoriteTemplates']['pages'] );
		foreach ( [ 'bicb_options', 'bicbFavoritesTemplates', 'bicb_template_consent' ] as $name ) {
			$this->assertFalse( get_option( $name ), "$name is deleted" );
		}
	}

	/**
	 * updateOptions() changes the keys it is given and keeps the rest.
	 */
	public function test_update_merges() {
		Options::updateOptions( [ 'googleFonts' => true ] );
		Options::updateOptions( [ 'deleteDataOnUninstall' => true ] );

		$this->assertTrue( Options::googleFonts() );
		$this->assertTrue( Options::deleteDataOnUninstall() );
	}
}
