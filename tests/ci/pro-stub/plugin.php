<?php
/**
 * Plugin Name: Carousel Block Pro (CI stub)
 * Description: Stands in for the private Pro plugin in tests/ci/coexist.sh. checks.yml installs it as b-carousel-block-pro/index.php, Pro's real main file: the free plugin must stay idle while it is active.
 * Version: 0.0.0
 * Text Domain: b-carousel-block
 *
 * @package BICB
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Pro defines bicb_fs() (includes/fs.php). The free plugin checks for it, and for an active plugin in a
// b-carousel-block-pro/ folder, so either load order makes it pause.
if ( ! function_exists( 'bicb_fs' ) ) {
	/**
	 * Pro's Freemius accessor, as far as the free plugin's check needs it.
	 *
	 * @return null
	 */
	function bicb_fs() {
		return null;
	}
}
