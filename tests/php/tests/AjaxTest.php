<?php
/**
 * The admin-ajax actions: each checks a nonce and a capability before it changes anything.
 *
 * @package BICB
 */

use BICB\Options;

/**
 * Settings, the setup wizard and the Template Library answer only the users allowed to use them.
 */
class AjaxTest extends WP_Ajax_UnitTestCase {

	/**
	 * Outside requests made during a test.
	 *
	 * @var string[]
	 */
	private $requests = [];

	/**
	 * Starts with nothing stored, and records (and blocks) every outside request.
	 */
	public function set_up() {
		parent::set_up();

		remove_action( 'admin_init', '_maybe_update_core' );
		remove_action( 'admin_init', '_maybe_update_plugins' );
		remove_action( 'admin_init', '_maybe_update_themes' );

		delete_option( Options::OPTION );
		$this->requests = [];
		add_filter( 'pre_http_request', [ $this, 'blockRequest' ], 10, 3 );
	}

	/**
	 * Removes the request recorder.
	 */
	public function tear_down() {
		remove_filter( 'pre_http_request', [ $this, 'blockRequest' ], 10 );
		parent::tear_down();
	}

	/**
	 * Records an outside request and answers it with an error instead.
	 *
	 * @param false|array $pre  Short-circuit value.
	 * @param array       $args Request arguments.
	 * @param string      $url  URL.
	 * @return WP_Error
	 */
	public function blockRequest( $pre, $args, $url ) {
		unset( $pre, $args );
		$this->requests[] = $url;
		return new WP_Error( 'blocked', 'No outside requests in tests' );
	}

	/**
	 * Sends one admin-ajax request as the given role.
	 *
	 * @param string $role   User role.
	 * @param string $action Ajax action.
	 * @param array  $post   Posted values.
	 * @return array|null The decoded JSON answer.
	 */
	private function call( $role, $action, $post ) {
		wp_set_current_user( self::factory()->user->create( [ 'role' => $role ] ) );
		$post = array_map(
			function ( $value ) {
				return is_callable( $value ) ? $value() : $value;
			},
			$post
		);

		$_POST                = $post;
		$_REQUEST             = $post;
		$this->_last_response = '';

		try {
			$this->_handleAjax( $action );
		} catch ( WPAjaxDieContinueException $e ) {
			unset( $e );
		} catch ( WPAjaxDieStopException $e ) {
			unset( $e );
		}

		return json_decode( $this->_last_response, true );
	}

	/**
	 * A lazily created nonce, so it belongs to the user the request runs as.
	 *
	 * @param string $action Nonce action.
	 * @return Closure
	 */
	private function nonce( $action ) {
		return function () use ( $action ) {
			return wp_create_nonce( $action );
		};
	}

	/**
	 * "Delete data on uninstall": administrators only.
	 */
	public function test_uninstall_option_needs_manage_options() {
		$post = [
			'nonce'   => $this->nonce( 'bicbSaveUninstallOption' ),
			'enabled' => 'true',
		];

		$this->assertFalse( $this->call( 'subscriber', 'bicbSaveUninstallOption', $post )['success'] );
		$this->assertFalse( $this->call( 'editor', 'bicbSaveUninstallOption', $post )['success'] );
		$this->assertFalse( Options::deleteDataOnUninstall() );

		$this->assertTrue( $this->call( 'administrator', 'bicbSaveUninstallOption', $post )['success'] );
		$this->assertTrue( Options::deleteDataOnUninstall() );
	}

	/**
	 * "Load Google Fonts": administrators only, and never without a valid nonce.
	 */
	public function test_google_fonts_option_needs_manage_options_and_nonce() {
		$post = [
			'nonce'   => $this->nonce( 'bicbSaveGoogleFonts' ),
			'enabled' => 'true',
		];

		$this->assertFalse( $this->call( 'subscriber', 'bicbSaveGoogleFonts', $post )['success'] );
		$this->assertFalse( Options::googleFonts() );

		$this->call(
			'administrator',
			'bicbSaveGoogleFonts',
			[
				'nonce'   => 'wrong',
				'enabled' => 'true',
			]
		);
		$this->assertFalse( Options::googleFonts(), 'A bad nonce changes nothing' );

		$this->assertTrue( $this->call( 'administrator', 'bicbSaveGoogleFonts', $post )['success'] );
		$this->assertTrue( Options::googleFonts() );
	}

	/**
	 * Connecting the Template Library is an administrator's decision; an editor can't.
	 */
	public function test_template_library_consent_needs_manage_options() {
		$post = [
			'_wpnonce' => $this->nonce( 'bicb_template' ),
			'allow'    => '1',
		];

		$this->assertFalse( $this->call( 'editor', 'bicb_template_consent', $post )['success'] );
		$this->assertFalse( Options::getOptions()['templateConsent'] );

		$answer = $this->call( 'administrator', 'bicb_template_consent', $post );
		$this->assertTrue( $answer['success'] );
		$this->assertTrue( $answer['data']['granted'] );
	}

	/**
	 * Until the library is connected, nothing is requested from the template server, and a subscriber
	 * never gets that far.
	 */
	public function test_template_library_requests_nothing_before_consent() {
		$post = [
			'_wpnonce' => $this->nonce( 'bicb_template' ),
			'type'     => 'patterns',
		];

		$this->assertFalse( $this->call( 'subscriber', 'bicb_templates_main', $post )['success'] );

		$answer = $this->call( 'editor', 'bicb_templates_main', $post );
		$this->assertFalse( $answer['success'] );
		$this->assertStringContainsString( 'not connected', $answer['data'] );
		$this->assertSame( [], $this->requests, 'No outside request before consent' );
	}

	/**
	 * The setup wizard's save: administrators with the wizard's nonce.
	 */
	public function test_onboarding_save_needs_manage_options() {
		$post = [ 'nonce' => $this->nonce( BICB\Onboarding::ACTION ) ];

		$this->assertFalse( $this->call( 'subscriber', BICB\Onboarding::ACTION, $post )['success'] );
		$this->assertTrue( $this->call( 'administrator', BICB\Onboarding::ACTION, $post )['success'] );
	}
}
