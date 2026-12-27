<?php
namespace BICB\Templates;

if ( !defined( 'ABSPATH' ) ) {
	exit;
}

require_once BICB_DIR_PATH . '/includes/Templates/Image.php';

/**
 * Template Library: AJAX endpoints the editor's library modal calls.
 *
 * The templates come from the bPlugins template server (see "External services" in readme.txt).
 * Nothing is requested from it until an administrator has connected the library on this site,
 * and the requests carry no site URL. Its answers are never stored or passed on as they came: only
 * the fields the library reads are kept, each cleaned for its type.
 */
class Templates {
	// The connection is kept in bicbOptions (\BICB\Options): templateConsent. Favorites are kept per user; favoriteTemplates
	// in bicbOptions holds the list earlier versions shared between all users.

	/**
	 * This plugin's slug in the template library.
	 */
	const PLUGIN = 'b-carousel-block';

	/**
	 * How long the category list and the counts are kept, in seconds (12 hours).
	 */
	const CACHE_TTL = 43200;

	/**
	 * Format of the cached lists. Raise it when what is stored changes: a cached list of another
	 * version, or of none (up to 1.3.0), is ignored and fetched again.
	 */
	const CACHE_VERSION = 2;

	/**
	 * User meta that holds a user's favorite templates.
	 */
	const FAVORITES_META = 'bicbFavoriteTemplates';

	/**
	 * Most favorites kept per tab.
	 */
	const MAX_FAVORITES = 500;

	/**
	 * Largest API answer that is read, in bytes (20 MB). A longer one is cut off, which makes it invalid JSON.
	 */
	const MAX_RESPONSE_BYTES = 20971520;

	/**
	 * Registers the AJAX handlers.
	 */
	public function __construct() {
		add_action( 'wp_ajax_bicb_template_consent', [$this, 'bicb_template_consent'] );
		add_action( 'wp_ajax_bicb_templates_main', [$this, 'bicb_templates_main'] );
		add_action( 'wp_ajax_bicb_templates', [$this, 'bicb_templates'] );
		add_action( 'wp_ajax_bicb_template_import', [$this, 'bicb_template_import'] );
		add_action( 'wp_ajax_bicb_template_counts', [$this, 'bicb_template_counts'] );
		add_action( 'wp_ajax_bicb_template_favorites', [$this, 'bicb_template_favorites'] );
	}

	/**
	 * A posted template type, limited to the types the library has.
	 *
	 * @param string $type Posted value.
	 * @return string patterns or pages.
	 */
	private static function sanitize_type( $type ) {
		return 'pages' === $type ? 'pages' : 'patterns';
	}

	/**
	 * Sends the library's categories for one template type.
	 *
	 * @return void
	 */
	public function bicb_templates_main(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		self::require_consent();

		$type = self::sanitize_type( sanitize_key( wp_unslash( $_POST['type'] ?? 'patterns' ) ) );
		$typeFilter = $type . '-category';
		$cacheKey = 'bicb_templates_main_' . $type;

		$main = self::get_cached( $cacheKey );

		if ( null === $main ) {
			$body = self::request( "taxonomy/taxonomies/plugin,type,{$typeFilter}" );
			$pluginCategories = $body ? $this->get_plugin_categories( $type ) : null;

			// Nothing is cached unless both answers are complete.
			if ( null === $pluginCategories || ! isset( $body->{$typeFilter} ) || ! is_array( $body->{$typeFilter} ) ) {
				wp_send_json_error( __( 'Could not load the templates.', 'b-carousel-block' ) );
			}

			$main = [ $typeFilter => [] ];

			foreach ( $body->{$typeFilter} as $category ) {
				$category = self::sanitize_category( $category );

				// Only categories that have templates for this plugin
				if ( $category && in_array( $category['name'], $pluginCategories, true ) ) {
					$main[ $typeFilter ][] = $category;
				}
			}

			self::set_cached( $cacheKey, $main );
		}

		wp_send_json_success( $main );
	}

	/**
	 * Fetches this plugin's template categories from the library API.
	 *
	 * @param string $type patterns or pages.
	 * @return string[]|null Category slugs, or null when they could not be loaded.
	 */
	private function get_plugin_categories( $type ) {
		$body = self::request( 'blocks', [
			'type'		=> $type,
			'start'		=> 0,
			'limit'		=> 1000,
			'plugin'	=> self::PLUGIN,
			'fields'	=> 'category',
		] );

		if ( ! self::has_templates( $body ) ) {
			return null;
		}

		$categories = [];
		foreach ( $body->patterns as $pattern ) {
			$categories = array_merge( $categories, self::sanitize_slugs( $pattern->category ?? [] ) );
		}

		return array_values( array_unique( $categories ) );
	}

	/**
	 * Sends one page of templates.
	 *
	 * @return void
	 */
	public function bicb_templates(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		self::require_consent();

		$type = self::sanitize_type( sanitize_key( wp_unslash( $_POST['type'] ?? 'patterns' ) ) );
		$category = sanitize_text_field( wp_unslash( $_POST['category'] ?? 'all' ) );
		$pageNumber = max( 1, absint( wp_unslash( $_POST['pageNumber'] ?? 1 ) ) );
		$perPage = min( 100, max( 1, absint( wp_unslash( $_POST['perPage'] ?? 12 ) ) ) );
		$start = $pageNumber - 1;
		$search = sanitize_text_field( wp_unslash( $_POST['search'] ?? '' ) );

		$body = self::request( 'blocks', [
			'type'		=> $type,
			'start'		=> $start,
			'end'		=> $pageNumber,
			'limit'		=> $perPage,
			'plugin'	=> self::PLUGIN,
			'category'	=> $category,
			'keywords'	=> $search,
			'fields'	=> 'ID,category,keywords,original_content,thumbnail,title,preview_url',
		] );

		if ( ! self::has_templates( $body ) ) {
			wp_send_json_error( __( 'Could not load the templates.', 'b-carousel-block' ) );
		}

		$templates = [];

		foreach ( $body->patterns as $template ) {
			$template = self::sanitize_template( $template );

			if ( ! $template ) {
				continue;
			}

			// A template tagged "pro" is built with options that only exist in the separate Pro plugin,
			// so this plugin lists it (title, thumbnail, demo link) and never passes its markup on.
			if ( self::is_pro_template( $template ) ) {
				unset( $template->original_content );
			}

			// The library draws a template without a thumbnail from its markup, so its images become the bundled
			// placeholders first: opening the library loads no image from another site. Importing doesn't use this copy.
			if ( isset( $template->original_content ) ) {
				try {
					$template->original_content = Image::instance()->maybe_import_images( $template->original_content, self::image_hosts(), false );
				} catch ( \Throwable $th ) {
					unset( $template->original_content );
				}
			}

			$templates[] = $template;
		}

		wp_send_json_success( [
			'count'		=> self::sanitize_number( $body->count ?? 0 ),
			'patterns'	=> $templates,
		] );
	}

	/**
	 * Imports a template: sends its markup with every image on this site. The markup is never read
	 * from the request: the editor sends the template's ID and the template is fetched from the
	 * library here. When the user may upload files its images are copied into the media library; an
	 * image that is not copied is replaced with a bundled placeholder.
	 *
	 * An empty answer would make the editor insert the copy it holds, which has the remote images,
	 * so a template that can't be prepared is answered with an error.
	 *
	 * @return void
	 */
	public function bicb_template_import(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		// Importing fetches the template and its images, so it waits for the connection like the rest of the library.
		self::require_consent();

		$pattern_id = absint( wp_unslash( $_POST['id'] ?? 0 ) );

		if ( ! $pattern_id ) {
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		$template = self::find_template( $pattern_id, self::sanitize_type( sanitize_key( wp_unslash( $_POST['type'] ?? 'patterns' ) ) ) );

		if ( $template && self::is_pro_template( $template ) && ! self::pro_templates_allowed() ) {
			wp_send_json_error( __( 'This template cannot be imported here.', 'b-carousel-block' ) );
		}

		$markup = '';

		if ( $template ) {
			try {
				$markup = Image::instance()->maybe_import_images( $template->original_content, self::image_hosts(), current_user_can( 'upload_files' ) );
			} catch ( \Throwable $th ) {
				$markup = '';
			}
		}

		if ( '' === $markup ) {
			wp_send_json_error( __( 'Could not load the templates.', 'b-carousel-block' ) );
		}

		$this->track_event( 'download', $pattern_id );

		wp_send_json_success( $markup );
	}

	/**
	 * Sends the template counts per category.
	 *
	 * @return void
	 */
	public function bicb_template_counts(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		self::require_consent();

		$type = self::sanitize_type( sanitize_key( wp_unslash( $_POST['type'] ?? 'patterns' ) ) );
		$cacheKey = 'bicb_templates_counts_' . $type;

		$counts = self::get_cached( $cacheKey );

		if ( null !== $counts ) {
			wp_send_json_success( $counts );
		}

		// Fetch all templates for this plugin to count free/pro per category
		$body = self::request( 'blocks', [
			'type'		=> $type,
			'start'		=> 0,
			'end'		=> 10000,
			'limit'		=> 10000,
			'plugin'	=> self::PLUGIN,
			'fields'	=> 'ID,category',
		] );

		if ( ! self::has_templates( $body ) ) {
			wp_send_json_error( __( 'Failed to fetch templates', 'b-carousel-block' ) );
		}

		// Count free/pro per category
		$counts = [
			'all' => 0,
			'free' => 0,
			'pro' => 0,
			'categories' => []
		];

		foreach ( $body->patterns as $template ) {
			if ( ! self::sanitize_number( $template->ID ?? 0 ) ) {
				continue;
			}

			$categories = self::sanitize_slugs( $template->category ?? [] );
			$proTemplate = in_array( 'pro', $categories, true );

			// Count in all
			$counts['all']++;
			if ( $proTemplate ) {
				$counts['pro']++;
			} else {
				$counts['free']++;
			}

			// Count per category
			foreach ( $categories as $cat ) {
				if ( 'free' === $cat || 'pro' === $cat ) {
					continue;
				}

				if ( ! isset( $counts['categories'][$cat] ) ) {
					$counts['categories'][$cat] = [
						'total' => 0,
						'free' => 0,
						'pro' => 0
					];
				}
				$counts['categories'][$cat]['total']++;
				$counts['categories'][$cat][ $proTemplate ? 'pro' : 'free' ]++;
			}
		}

		self::set_cached( $cacheKey, $counts );

		wp_send_json_success( $counts );
	}

	/**
	 * Reads or updates the current user's favourite templates. The posted `prefix` the library
	 * sends along is ignored.
	 *
	 * @return void
	 */
	public function bicb_template_favorites(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		$favorites = self::get_favorites();

		// Save when a favorites payload is posted, then return the current state
		if ( isset( $_POST['favorites'] ) ) {
			$before = $favorites;

			// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- a JSON string, and every decoded value is cast to a positive integer in sanitize_favorites().
			$raw = wp_unslash( $_POST['favorites'] );
			$favorites = self::sanitize_favorites( is_string( $raw ) ? json_decode( $raw, true ) : [] );

			update_user_meta( get_current_user_id(), self::FAVORITES_META, $favorites );

			// Tell the pattern library which templates were added or removed.
			foreach ( [ 'patterns', 'pages' ] as $favType ) {
				foreach ( array_diff( $favorites[ $favType ], $before[ $favType ] ) as $id ) {
					$this->track_event( 'favorite', $id );
				}

				foreach ( array_diff( $before[ $favType ], $favorites[ $favType ] ) as $id ) {
					$this->track_event( 'unfavorite', $id );
				}
			}
		}

		wp_send_json_success( $favorites );
	}

	/**
	 * The current user's favorite templates. Until they save their own, that is the list earlier
	 * versions shared between all users, which stays as it is.
	 *
	 * @return array Template IDs per tab.
	 */
	private static function get_favorites() {
		$favorites = get_user_meta( get_current_user_id(), self::FAVORITES_META, true );

		if ( ! is_array( $favorites ) ) {
			$favorites = \BICB\Options::getOptions()['favoriteTemplates'];
		}

		return self::sanitize_favorites( $favorites );
	}

	/**
	 * Template IDs per tab, from any value.
	 *
	 * @param mixed $favorites Posted or saved value.
	 * @return array
	 */
	private static function sanitize_favorites( $favorites ) {
		$clean = [];

		foreach ( [ 'patterns', 'pages' ] as $type ) {
			$ids = is_array( $favorites ) && is_array( $favorites[ $type ] ?? null ) ? $favorites[ $type ] : [];
			$ids = array_unique( array_filter( array_map( [ __CLASS__, 'sanitize_number' ], $ids ) ) );
			$clean[ $type ] = array_slice( array_values( $ids ), 0, self::MAX_FAVORITES );
		}

		return $clean;
	}

	/**
	 * Connects or disconnects the library. Only an administrator decides whether this site may
	 * contact the template server; it is off until they turn it on.
	 *
	 * @return void
	 */
	public function bicb_template_consent(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bicb_template' )){
			wp_send_json_error( __( 'Invalid Request', 'b-carousel-block' ) );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Insufficient Permissions', 'b-carousel-block' ) );
		}

		$allow = '1' === sanitize_text_field( wp_unslash( $_POST['allow'] ?? '' ) );

		if ( $allow ) {
			\BICB\Options::updateOptions( [ 'templateConsent' => true ] );
		} else {
			\BICB\Options::updateOptions( [ 'templateConsent' => false ] );
			self::clear_cache();
		}

		wp_send_json_success( [ 'granted' => self::has_consent() ] );
	}

	/**
	 * Whether an administrator has connected the library on this site.
	 *
	 * @return bool
	 */
	public static function has_consent() {
		return (bool) \BICB\Options::getOptions()['templateConsent'];
	}

	/**
	 * Ends the request unless the library is connected, so nothing reaches the template server.
	 *
	 * @return void
	 */
	private static function require_consent() {
		if ( ! self::has_consent() ) {
			wp_send_json_error( __( 'The Template Library is not connected.', 'b-carousel-block' ) );
		}
	}

	/**
	 * Deletes the cached category lists and counts.
	 *
	 * @return void
	 */
	public static function clear_cache() {
		foreach ( [ 'patterns', 'pages' ] as $type ) {
			delete_transient( 'bicb_templates_main_' . $type );
			delete_transient( 'bicb_templates_counts_' . $type );
		}
	}

	/**
	 * Reads a cached list, if it was stored in the current format.
	 *
	 * @param string $key Transient name.
	 * @return array|null
	 */
	private static function get_cached( $key ) {
		$cached = get_transient( $key );

		if ( ! is_array( $cached ) || self::CACHE_VERSION !== ( $cached['version'] ?? 0 ) ) {
			return null;
		}

		unset( $cached['version'] );

		return $cached;
	}

	/**
	 * Caches a list built from sanitized values.
	 *
	 * @param string $key  Transient name.
	 * @param array  $list List to store.
	 * @return void
	 */
	private static function set_cached( $key, $list ) {
		set_transient( $key, array_merge( $list, [ 'version' => self::CACHE_VERSION ] ), self::CACHE_TTL );
	}

	/**
	 * Whether an API answer holds a list of templates (it may be empty).
	 *
	 * @param object|null $body Decoded answer.
	 * @return bool
	 */
	private static function has_templates( $body ) {
		return isset( $body->patterns ) && is_array( $body->patterns );
	}

	/**
	 * A whole number of zero or more, from any value.
	 *
	 * @param mixed $value Value.
	 * @return int
	 */
	private static function sanitize_number( $value ) {
		return is_numeric( $value ) ? absint( $value ) : 0;
	}

	/**
	 * A line of plain text, from any value.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	private static function sanitize_text( $value ) {
		return is_scalar( $value ) ? sanitize_text_field( (string) $value ) : '';
	}

	/**
	 * An http(s) address, from any value.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	private static function sanitize_url( $value ) {
		return is_string( $value ) ? esc_url_raw( $value, [ 'http', 'https' ] ) : '';
	}

	/**
	 * Category slugs, from any value.
	 *
	 * @param mixed $slugs Value.
	 * @return string[]
	 */
	private static function sanitize_slugs( $slugs ) {
		$slugs = array_filter( (array) $slugs, 'is_string' );

		return array_values( array_unique( array_filter( array_map( 'sanitize_key', $slugs ), 'strlen' ) ) );
	}

	/**
	 * One category of the library, with only the fields the library's sidebar reads.
	 *
	 * @param mixed $category Category from the library API.
	 * @return array|null Null when it has no name.
	 */
	private static function sanitize_category( $category ) {
		$name = is_object( $category ) ? sanitize_key( $category->name ?? '' ) : '';

		if ( '' === $name ) {
			return null;
		}

		$label = self::sanitize_text( $category->label ?? '' );

		return [
			'name'	=> $name,
			'label'	=> '' === $label ? $name : $label,
			'count'	=> self::sanitize_number( $category->count ?? 0 ),
		];
	}

	/**
	 * One template of the library, with only the fields the library reads.
	 *
	 * @param mixed $template Template from the library API.
	 * @return object|null Null when it has no ID.
	 */
	private static function sanitize_template( $template ) {
		$id = is_object( $template ) ? self::sanitize_number( $template->ID ?? 0 ) : 0;

		if ( ! $id ) {
			return null;
		}

		$keywords = is_array( $template->keywords ?? null ) ? $template->keywords : [];

		return (object) [
			'ID'				=> $id,
			'title'				=> self::sanitize_text( $template->title ?? '' ),
			'category'			=> self::sanitize_slugs( $template->category ?? [] ),
			'keywords'			=> array_values( array_filter( array_map( [ __CLASS__, 'sanitize_text' ], $keywords ), 'strlen' ) ),
			'thumbnail'			=> self::sanitize_url( $template->thumbnail ?? '' ),
			'preview_url'		=> self::sanitize_url( $template->preview_url ?? '' ),
			'original_content'	=> self::sanitize_markup( $template->original_content ?? '' ),
		];
	}

	/**
	 * A template's markup, limited to what the current user may save. WordPress filters the posts of
	 * users without unfiltered_html the same way: wp_kses_post() cleans the HTML and, through
	 * filter_block_content(), every block attribute. For the others it is left alone: the filter drops
	 * styles blocks use, such as box-shadow, and the editor would then report those blocks as invalid.
	 *
	 * @param mixed $markup Markup from the library API.
	 * @return string
	 */
	private static function sanitize_markup( $markup ) {
		if ( ! is_string( $markup ) ) {
			return '';
		}

		return current_user_can( 'unfiltered_html' ) ? $markup : wp_kses_post( $markup );
	}

	/**
	 * Whether a template is tagged "pro" in the library.
	 *
	 * @param object $template Template from sanitize_template().
	 * @return bool
	 */
	private static function is_pro_template( $template ) {
		return in_array( 'pro', $template->category, true );
	}

	/**
	 * Whether templates tagged "pro" may be imported. They are built with options that only exist
	 * in the separate Pro plugin, so this plugin never imports them.
	 *
	 * @return bool
	 */
	private static function pro_templates_allowed() {
		return false;
	}

	/**
	 * Finds one template, with its markup, in this plugin's part of the library. The library has
	 * no lookup by ID, so its pages are read until the template turns up.
	 *
	 * @param int    $pattern_id Template ID.
	 * @param string $type       patterns or pages.
	 * @return object|null
	 */
	private static function find_template( $pattern_id, $type ) {
		$limit = 100;

		for ( $start = 0; $start < 10; $start++ ) {
			$body = self::request( 'blocks', [
				'type'		=> $type,
				'start'		=> $start,
				'limit'		=> $limit,
				'plugin'	=> self::PLUGIN,
				'fields'	=> 'ID,category,original_content',
			] );

			if ( ! self::has_templates( $body ) ) {
				return null;
			}

			foreach ( $body->patterns as $template ) {
				if ( self::sanitize_number( $template->ID ?? 0 ) === $pattern_id ) {
					return self::sanitize_template( $template );
				}
			}

			if ( count( $body->patterns ) < $limit ) {
				return null;
			}
		}

		return null;
	}

	/**
	 * Hosts a template's images may be copied from: the template server only.
	 *
	 * @return string[]
	 */
	private static function image_hosts() {
		$hosts = [ 'templates.bplugins.com', (string) wp_parse_url( self::api_base(), PHP_URL_HOST ) ];

		/**
		 * Filters the hosts the Template Library copies images from when a template is imported.
		 *
		 * @param string[] $hosts Host names.
		 */
		return array_values( array_filter( array_unique( (array) apply_filters( 'bicb_templates_image_hosts', $hosts ) ) ) );
	}

	/**
	 * Base URL of the pattern library. Filterable so a local copy of the
	 * library can be used while developing.
	 *
	 * @return string
	 */
	private static function api_base() {
		return untrailingslashit( apply_filters( 'bicb_templates_api_base', 'https://templates.bplugins.com' ) );
	}

	/**
	 * What every request to the pattern library is sent with. WordPress adds the site URL to its
	 * default User-Agent; this one names the plugin and nothing about the site.
	 *
	 * @return array
	 */
	private static function request_args() {
		return [
			'timeout'				=> 15,
			'limit_response_size'	=> self::MAX_RESPONSE_BYTES,
			'user-agent'			=> 'CarouselBlock/' . BICB_VERSION,
		];
	}

	/**
	 * Reads one route of the pattern library. Only called once the library is connected.
	 *
	 * @param string $route Route under the library's REST namespace.
	 * @param array  $query Query arguments; every value is URL-encoded.
	 * @return object|null The decoded body, or null when the request failed.
	 */
	private static function request( $route, $query = [] ) {
		if ( ! self::has_consent() ) {
			return null;
		}

		$url = self::api_base() . '/wp-json/gutenberg-templates/v1/' . $route;
		if ( $query ) {
			$url = add_query_arg( array_map( 'rawurlencode', array_map( 'strval', $query ) ), $url );
		}

		$response = wp_remote_get( $url, self::request_args() );

		if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
			return null;
		}

		$body = json_decode( wp_remote_retrieve_body( $response ) );

		return is_object( $body ) ? $body : null;
	}

	/**
	 * Whether the site owner agreed to share usage data.
	 *
	 * bicb_fs() is the Freemius SDK in Pro, and also in Free when another active
	 * plugin loads the full SDK - it knows if the site is registered and allows
	 * tracking. Otherwise it is freemius-lite, which keeps the opt-in in its
	 * accounts option: the site must have finished opting in (not skipped, not
	 * waiting on email confirmation) and still allow site and event tracking.
	 *
	 * @return bool
	 */
	private static function can_track() {
		if ( function_exists( 'bicb_fs' ) && method_exists( bicb_fs(), 'is_tracking_allowed' ) ) {
			$allowed = bicb_fs()->is_tracking_allowed();
		} else {
			$slug		= 'b-carousel-block';
			$accounts	= (array) get_option( 'fs_lite_accounts', [] );
			$data		= (array) ( $accounts['plugin_data'][ $slug ] ?? [] );
			$site		= (object) ( $accounts['sites'][ $slug ] ?? [] );

			$allowed = ! empty( $site->public_key )
				&& empty( ( (array) ( $data['is_anonymous'] ?? [] ) )['is'] )
				&& empty( $accounts['admin_notices'][ $slug ]['activation_pending'] )
				&& ! empty( $data['is_site_tracking_allowed'] )
				&& ! empty( $data['is_events_tracking_allowed'] );
		}

		return (bool) apply_filters( 'bicb_templates_tracking_allowed', $allowed );
	}

	/**
	 * Tell the pattern library about an import or a favourite change.
	 *
	 * Fire and forget: the request is non-blocking, so the user never waits
	 * for it, and a failure never affects the import. Nothing is sent unless
	 * the library is connected and the site owner opted in to usage tracking.
	 *
	 * @param string $event      download, favorite or unfavorite.
	 * @param int    $pattern_id Pattern ID from the library.
	 * @return void
	 */
	private function track_event( $event, $pattern_id ) {
		$pattern_id = absint( $pattern_id );

		if ( ! $pattern_id || ! self::has_consent() || ! self::can_track() ) {
			return;
		}

		wp_remote_post(
			self::api_base() . '/wp-json/gutenberg-templates/v1/track',
			array_merge(
				self::request_args(),
				[
					'blocking'	=> false,
					'timeout'	=> 2,
					'body'		=> [
						'event'		=> $event,
						'id'		=> $pattern_id,
						'plugin'	=> self::PLUGIN,
					],
				]
			)
		);
	}

}
new Templates();
