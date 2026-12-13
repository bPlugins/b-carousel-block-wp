<?php
namespace BICB;

if ( !defined( 'ABSPATH' ) ) { exit; }

/**
 * Options class
 * Handles plugin options and related AJAX requests.
 * 
 * @package BICB
 */
class Options {
	/**
	 * Constructor.
	 * Registers options-related hooks.
	 */
	public function __construct() {
		add_action( 'wp_ajax_bicbSaveUninstallOption', [ $this, 'saveUninstallOption' ] );
		add_action( 'wp_ajax_bicbSaveGoogleFonts', [ $this, 'saveGoogleFonts' ] );
	}

	/**
	 * Retrieves all plugin options, merged with defaults.
	 *
	 * @return array The plugin options.
	 */
	public static function getOptions() {
		$defaults = [
			'delete_data_on_uninstall' => false,
			// Whether a font chosen in a carousel's Typography settings loads from Google Fonts. Off until an administrator turns it on.
			'google_fonts' => false,
		];

		$options = get_option( 'bicb_options', [] );

		return wp_parse_args( $options, $defaults );
	}

	/**
	 * Updates plugin options.
	 *
	 * @param array $new_options The options to update.
	 * @return bool True on success, false on failure.
	 */
	public static function updateOptions( $new_options ) {
		$options = self::getOptions();
		$updated_options = array_merge( $options, $new_options );
		return update_option( 'bicb_options', $updated_options );
	}

	/**
	 * Saves the "delete data on uninstall" option via AJAX.
	 *
	 * @return void
	 */
	public function saveUninstallOption() {
		check_ajax_referer( 'bicbSaveUninstallOption', 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Permission denied.', 'b-carousel-block' ) );
		}

		$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );

		self::updateOptions( [ 'delete_data_on_uninstall' => $enabled ] );

		wp_send_json_success( [
			'enabled' => $enabled,
			'message' => $enabled
				? __( 'All plugin data will be deleted when uninstalled.', 'b-carousel-block' )
				: __( 'Plugin data will be preserved when uninstalled.', 'b-carousel-block' )
		] );
	}

	/**
	 * Whether an administrator allowed fonts to load from Google Fonts ("Load Google Fonts" on the Settings page).
	 *
	 * @return bool
	 */
	public static function googleFonts() {
		return (bool) self::getOptions()['google_fonts'];
	}

	/**
	 * Saves the "Load Google Fonts" option via AJAX.
	 *
	 * @return void
	 */
	public function saveGoogleFonts() {
		check_ajax_referer( 'bicbSaveGoogleFonts', 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Permission denied.', 'b-carousel-block' ) );
		}

		$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );

		self::updateOptions( [ 'google_fonts' => $enabled ] );

		wp_send_json_success( [
			'enabled' => $enabled,
			'message' => $enabled
				? __( 'Google Fonts are on. Fonts chosen in the carousels now load from Google.', 'b-carousel-block' )
				: __( 'Google Fonts are off. Nothing is loaded from Google.', 'b-carousel-block' )
		] );
	}
}
new Options();
