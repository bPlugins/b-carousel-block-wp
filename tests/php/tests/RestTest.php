<?php
/**
 * POST /bicb/v1/render, which the editor uses to render a Custom Blocks slide.
 *
 * @package BICB
 */

/**
 * The route renders block markup for people who can edit posts, and nobody else.
 */
class RestTest extends WP_UnitTestCase {

	/**
	 * Sends one render request as the given role (0 = logged out).
	 *
	 * @param string|int $role    User role.
	 * @param string     $content Block markup.
	 * @return WP_REST_Response
	 */
	private function render( $role, $content ) {
		wp_set_current_user( $role ? self::factory()->user->create( [ 'role' => $role ] ) : 0 );

		$request = new WP_REST_Request( 'POST', '/bicb/v1/render' );
		$request->set_param( 'content', $content );

		return rest_do_request( $request );
	}

	/**
	 * The route is registered.
	 */
	public function test_route_is_registered() {
		$this->assertArrayHasKey( '/bicb/v1/render', rest_get_server()->get_routes() );
	}

	/**
	 * Visitors and subscribers are refused.
	 */
	public function test_needs_edit_posts() {
		$markup = '<!-- wp:paragraph --><p>Slide</p><!-- /wp:paragraph -->';

		$this->assertSame( 401, $this->render( 0, $markup )->get_status() );
		$this->assertSame( 403, $this->render( 'subscriber', $markup )->get_status() );
	}

	/**
	 * A contributor gets the rendered HTML and the block-supports CSS.
	 */
	public function test_renders_block_markup() {
		$response = $this->render( 'contributor', '<!-- wp:paragraph --><p>Slide</p><!-- /wp:paragraph -->' );

		$this->assertSame( 200, $response->get_status() );
		$this->assertMatchesRegularExpression( '#<p[^>]*>Slide</p>#', $response->get_data()['html'] );
		$this->assertArrayHasKey( 'css', $response->get_data() );
	}
}
