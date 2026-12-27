<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

if ( ! function_exists( 'bicb_fs' ) ) {
	/**
	 * Initializes and returns the Freemius Lite SDK instance.
	 *
	 * @since 1.0.0
	 *
	 * @return \Freemius The Freemius SDK instance.
	 */
	function bicb_fs() {
		global $bicb_fs;

		if ( !isset( $bicb_fs ) ) {
			require_once BICB_DIR_PATH . '/vendor/freemius-lite/start.php';

			$bicb_fs = fs_lite_dynamic_init( [
				'id'					=> '15342',
				'slug'					=> 'b-carousel-block',
				'__FILE__'				=> BICB_DIR_PATH . 'index.php',
				'premium_slug'			=> 'b-carousel-block-pro',
				'type'					=> 'plugin',
				'public_key'			=> 'pk_a45f62e2b56488230717561f70db4',
				'is_premium'			=> false,
				'menu'					=> [
					'slug'			=> 'carousel-block',
					'first-path'	=> 'tools.php?page=carousel-block',
					'parent'		=> [
						'slug'	=> 'tools.php'
					]
				]
			] );
		}

		return $bicb_fs;
	}

	bicb_fs();

	/*
	 * Close button of the SDK's "confirm your email" notice. WordPress adds the button when the page loads, before the
	 * SDK draws the notice, so it goes missing. Ask WordPress to add it again once the notice is there; the SDK then
	 * remembers the click, so the notice stays closed.
	 */
	add_action( 'admin_enqueue_scripts', static function () {
		$accounts = get_option( 'fs_lite_accounts' );
		if ( empty( $accounts['admin_notices']['b-carousel-block']['activation_pending'] ) || ! current_user_can( 'manage_options' ) ) {
			return;
		}

		wp_add_inline_script(
			'common',
			'document.addEventListener( "DOMContentLoaded", function() {
				var notice = document.getElementById( "b-carousel-blockFsLiteNotice" );
				var addButton = function() {
					var isDrawn = !! notice.querySelector( "p" );
					isDrawn && jQuery( document ).trigger( "wp-updates-notice-added" );
					return isDrawn;
				};

				if ( notice && ! addButton() ) {
					new MutationObserver( function( list, observer ) {
						addButton() && observer.disconnect();
					} ).observe( notice, { childList: true } );
				}
			} );'
		);
	} );

	do_action( 'bicb_fs_loaded' );
}
