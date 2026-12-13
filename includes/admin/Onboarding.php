<?php
namespace BICB;

if ( !defined( 'ABSPATH' ) ) { exit; }

/**
 * Onboarding class.
 *
 * Full-screen setup wizard (bpl-tools Admin/Onboarding) on a hidden admin page. New installs land on it through
 * the freemius-lite first-path; everyone else reaches it from the "Setup Guide" link in the plugin dashboard.
 *
 * @since 1.3.0
 * @package BICB
 */
class Onboarding {
	const PARENT	= 'tools.php';
	const SLUG		= 'bicb-setup';
	const ACTION	= 'bicb_save_onboarding';

	const OPTION_EDITOR		= 'bicb_onboarding_editor';
	const OPTION_COMPLETED	= 'bicb_onboarding_completed';

	/**
	 * The ways a user can add carousels. The free wizard no longer asks (the shortcode is part of Pro), but the
	 * values stay valid so an answer saved by an earlier version, or by Pro, is still accepted.
	 */
	const EDITORS = [ 'gutenberg', 'shortcode', 'elementor' ];

	/**
	 * Registers hooks.
	 */
	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ], 20 );
		add_action( 'admin_enqueue_scripts', [ $this, 'enqueueScripts' ] );
		add_filter( 'admin_body_class', [ $this, 'bodyClass' ] );
		add_action( 'wp_ajax_' . self::ACTION, [ $this, 'save' ] );
	}

	/**
	 * URL of the wizard.
	 *
	 * @return string
	 */
	public static function url() {
		return add_query_arg( 'page', self::SLUG, admin_url( self::PARENT ) );
	}

	/**
	 * URL of a plugin dashboard route, e.g. '/welcome'.
	 *
	 * @param string $route Hash route.
	 * @return string
	 */
	private static function dashboardUrl( $route ) {
		return add_query_arg( 'page', 'carousel-block', admin_url( self::PARENT ) ) . '#' . $route;
	}

	/**
	 * Whether the current request is the wizard screen.
	 *
	 * @return bool
	 */
	private static function isScreen() {
		return isset( $_GET['page'] ) && self::SLUG === sanitize_key( wp_unslash( $_GET['page'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	}

	/**
	 * Registers the page, then hides it from the menu. It stays reachable by URL.
	 *
	 * @return void
	 */
	public function adminMenu() {
		$hook = add_submenu_page( self::PARENT, __( 'Carousel Block Setup', 'b-carousel-block' ), '', 'manage_options', self::SLUG, [ $this, 'renderPage' ] );
		remove_submenu_page( self::PARENT, self::SLUG );

		if ( $hook ) {
			add_action( "load-{$hook}", [ $this, 'setTitle' ] );
		}
	}

	/**
	 * A page removed from the menu has no title, which leaves the browser tab blank and makes admin-header.php pass null to strip_tags().
	 *
	 * @return void
	 */
	public function setTitle() {
		$GLOBALS['title'] = __( 'Carousel Block Setup', 'b-carousel-block' ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	}

	/**
	 * Hides the admin chrome on the wizard screen.
	 *
	 * @param string $classes Space-separated body classes.
	 * @return string
	 */
	public function bodyClass( $classes ) {
		return self::isScreen() ? $classes . ' bicb-fullscreen' : $classes;
	}

	/**
	 * Loads the wizard script and styles on its own screen only.
	 *
	 * @return void
	 */
	public function enqueueScripts() {
		if ( ! self::isScreen() ) {
			return;
		}

		wp_enqueue_style( 'bicb-onboarding', BICB_DIR_URL . 'build/admin/onboarding.css', [], BICB_VERSION );

		$asset_file = include BICB_DIR_PATH . 'build/admin/onboarding.asset.php';
		wp_enqueue_script( 'bicb-onboarding', BICB_DIR_URL . 'build/admin/onboarding.js', array_merge( $asset_file['dependencies'], [ 'wp-util' ] ), BICB_VERSION, true );
		wp_set_script_translations( 'bicb-onboarding', 'b-carousel-block', BICB_DIR_PATH . 'languages' );
	}

	/**
	 * Renders the mount point with the wizard's initial state.
	 *
	 * @return void
	 */
	public function renderPage() { ?>
		<div
			id='bicbOnboarding'
			data-info='<?php echo esc_attr( wp_json_encode( [
				'version'		=> BICB_VERSION,
				'adminUrl'		=> admin_url(),
				'nonce'			=> wp_create_nonce( self::ACTION ),
				'exitUrl'		=> self::dashboardUrl( '/welcome' ),
				'startUrl'		=> \BICBPlugin::startUrl(),
				'compareUrl'	=> self::dashboardUrl( '/feature-comparison' ),
				'values'		=> [
					'editor' => get_option( self::OPTION_EDITOR, '' )
				]
			] ) ); ?>'
		></div>
	<?php }

	/**
	 * Saves the wizard. Every forward step posts the whole value set, so the save is idempotent.
	 *
	 * @return void
	 */
	public function save() {
		check_ajax_referer( self::ACTION, 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ), 403 );
		}

		if ( isset( $_POST['editor'] ) ) {
			$editor = sanitize_key( wp_unslash( $_POST['editor'] ) );

			if ( in_array( $editor, self::EDITORS, true ) ) {
				update_option( self::OPTION_EDITOR, $editor, false );
			}
		}

		if ( ! empty( $_POST['completed'] ) && rest_sanitize_boolean( wp_unslash( $_POST['completed'] ) ) ) {
			update_option( self::OPTION_COMPLETED, BICB_VERSION, false );
		}

		wp_send_json_success( [ 'saved' => true ] );
	}
}
new Onboarding();
