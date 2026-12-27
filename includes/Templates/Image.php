<?php
namespace BICB\Templates;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Makes a template show its images from this site: copies them into the media library and rewrites
 * the template's markup to use the copies.
 *
 * Only images on the template server's hosts are copied. An image that can't be copied (another host,
 * a failed download, a file that is not an image, a user who may not upload) is replaced with a
 * placeholder bundled with the plugin, so no image of an imported template loads from another site.
 * It works on the markup of the template being imported only, never on saved posts.
 */
class Image {
	/**
	 * Extensions an address on the template server is recognized as an image by.
	 */
	const IMAGE_EXTENSIONS = 'jpe?g|jpe|jfif|a?png|gif|webp|avif|svg|bmp|ico|tiff?|hei[cf]';

	/**
	 * Extensions of files that are never an image, wherever their address is found.
	 */
	const OTHER_EXTENSIONS = 'mp4|m4v|mov|webm|ogv|ogg|mp3|wav|m4a|woff2?|ttf|otf|eot|css|js|json|pdf|zip';

	/**
	 * Real types (checked in the file's contents) a copied image may have.
	 */
	const MIME_TYPES = array( 'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif' );

	/**
	 * Largest image that is copied, in bytes (20 MB).
	 */
	const MAX_BYTES = 20971520;

	/**
	 * Failed connections after which the host counts as unreachable and is not asked again.
	 */
	const MAX_CONNECTION_ERRORS = 2;

	/**
	 * Bundled placeholders (includes/images/placeholder-{color}.svg), used in turn.
	 */
	const PLACEHOLDER_COLORS = array( '0c8af0', 'f29830', '20b759', '9791fb', 'f96c96' );

	/**
	 * Width of the bundled placeholders.
	 */
	const PLACEHOLDER_WIDTH = 809;

	/**
	 * Pattern of the backslash of a JSON escape in block markup: one or more, because a carousel's slides
	 * are markup inside JSON, and WordPress writes a backslash inside JSON as \u005c.
	 */
	const BACKSLASH = '\\\\+(?:u005c\\\\*)*';

	/**
	 * Attachment IDs of the images handled during this request, by remote URL; 0 when it could not be copied.
	 *
	 * @var int[]
	 */
	private $attachment_ids = array();

	/**
	 * Connections to the image host that failed during this request.
	 *
	 * @var int
	 */
	private $connection_errors = 0;

	/**
	 * Shared instance.
	 *
	 * @var Image|null
	 */
	private static $instance = null;

	/**
	 * Shared instance.
	 *
	 * @return Image
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Swaps the remote images in a template's markup for local ones.
	 *
	 * @param string   $content Template markup.
	 * @param string[] $hosts   Hosts images may be copied from.
	 * @param bool     $copy    Whether images may be copied (the user can upload files). When false every
	 *                          remote image becomes a placeholder.
	 * @return string
	 * @throws \RuntimeException When the markup could not be read.
	 */
	public function maybe_import_images( $content, $hosts = array(), $copy = true ) {
		$content = (string) $content;
		$hosts   = array_map( 'strtolower', (array) $hosts );

		if ( '' === $content ) {
			return $content;
		}

		$pattern = self::url_pattern();

		if ( false === preg_match_all( $pattern, $content, $matches ) ) {
			throw new \RuntimeException( 'The template markup could not be read.' );
		}

		// Addresses used as an image (an img, a CSS background, an image attribute of a block).
		$used_as_image = $this->find_images( $content );
		$images        = array();

		foreach ( $matches['url'] as $raw ) {
			$url = $this->normalize( $raw, $hosts );

			if ( $this->is_image( $url, $hosts, isset( $used_as_image[ $url ] ) ) ) {
				$images[ $url ] = null;
			}
		}

		$placeholders = 0;

		foreach ( array_keys( $images ) as $url ) {
			$image = $copy ? $this->get_local_image( $url, $hosts, $images ) : null;

			if ( ! $image ) {
				$color = self::PLACEHOLDER_COLORS[ $placeholders % count( self::PLACEHOLDER_COLORS ) ];
				$image = array(
					'url'   => BICB_DIR_URL . 'includes/images/placeholder-' . $color . '.svg',
					'width' => self::PLACEHOLDER_WIDTH,
				);
				++$placeholders;
			}

			$images[ $url ] = $image;
		}

		$content = preg_replace_callback(
			$pattern,
			function ( $found ) use ( $images, $hosts ) {
				$image = $images[ $this->normalize( $found['url'], $hosts ) ] ?? null;

				if ( ! $image ) {
					return $found[0];
				}

				// Slashes stay escaped the way they were (\/ inside JSON).
				$url = preg_match( '~(' . self::BACKSLASH . ')/~i', $found['url'], $slash ) ? str_replace( '/', $slash[1] . '/', $image['url'] ) : $image['url'];

				// Punctuation after an address in a sentence is not part of it.
				$url .= substr( $found['url'], strlen( rtrim( $found['url'], '.;:!?' ) ) );

				// In a srcset the width that follows has to be the width of the file that is there now.
				if ( ! empty( $found['width'] ) ) {
					$url .= $found['space'] . ( $image['width'] ? $image['width'] : $found['width'] ) . 'w';
				}

				return $url;
			},
			$content
		);

		if ( null === $content ) {
			throw new \RuntimeException( 'The template images could not be replaced.' );
		}

		return $content;
	}

	/**
	 * Pattern of an absolute URL as it is written in block markup, with the width that follows it in a srcset.
	 *
	 * Block attributes are JSON, and a carousel's slides hold more block markup inside it, so the same
	 * address can be written as https://…, https:\/\/… or https:\\\/\\\/…, with "--", "&" and
	 * quotes as \u002d\u002d, \u0026 and \u0022, at any depth.
	 *
	 * @return string
	 */
	private static function url_pattern() {
		// An entity that stands for a quote or a bracket ends the URL; any other "&" is part of it.
		$not_end = '(?!quot;|apos;|lt;|gt;|\#0*3[49];|\#0*6[02];|\#x0*2[27];|\#x0*3[ce];)';

		$char = '(?:'
			. '[^\s"\'<>()\\\\,&]'
			. '|' . self::BACKSLASH . '/'
			. '|&' . $not_end
			. '|' . self::BACKSLASH . 'u0026' . $not_end
			. '|' . self::BACKSLASH . 'u(?!000|0020|0022|0026|0027|003c|003e|005c)[0-9a-f]{4}'
			. '|\([^\s"\'<>()\\\\]*\)'
			. '|,(?!https?:|//)(?=[^\s"\'<>()\\\\,&])'
			. ')';

		// An address without its scheme (//host/…) counts only right after a quote, a bracket or a space.
		$start = '(?:https?:|(?<=["\'(\s=]|u0022|u0027|&quot;|&\#39;|&\#039;))';

		return '~(?P<url>' . $start . '(?:(?:' . self::BACKSLASH . ')?/){2}(?!\\\\*/)' . $char . '++)(?:(?P<space>(?:\s|' . self::BACKSLASH . '[nrt])+)(?P<width>\d+)w\b)?~i';
	}

	/**
	 * The plain URL behind an address written in block markup. One on the template server is brought to
	 * a single form (https, no query), so every spelling of it leads to one copy.
	 *
	 * @param string   $raw   Address as written in the markup.
	 * @param string[] $hosts Hosts images may be copied from.
	 * @return string
	 */
	private function normalize( $raw, $hosts ) {
		$url = (string) preg_replace( '~' . self::BACKSLASH . '~i', '\\\\', (string) $raw );
		$url = (string) preg_replace_callback(
			'~(?:\\\\u[0-9a-f]{4})+~i',
			function ( $escaped ) {
				return (string) json_decode( '"' . $escaped[0] . '"' );
			},
			$url
		);
		$url = str_replace( '\\', '', $url );

		$url = rtrim( trim( html_entity_decode( $url, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ), '.;:!?' );

		if ( 0 === strpos( $url, '//' ) ) {
			$url = 'https:' . $url;
		}

		if ( in_array( self::get_host( $url ), $hosts, true ) ) {
			$url = (string) preg_replace( array( '~^http:~i', '~[?#].*$~s' ), array( 'https:', '' ), $url );
		}

		return $url;
	}

	/**
	 * Host of a URL, lower case.
	 *
	 * @param string $url URL.
	 * @return string
	 */
	private static function get_host( $url ) {
		return strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
	}

	/**
	 * Whether a URL is a remote image: anything with an image's extension on the template server, and
	 * any other address that is used as an image. This site's own files are not remote.
	 *
	 * @param string   $url           Normalized URL.
	 * @param string[] $hosts         Hosts images may be copied from.
	 * @param bool     $used_as_image Whether the markup uses it as an image.
	 * @return bool
	 */
	private function is_image( $url, $hosts, $used_as_image ) {
		$host = self::get_host( $url );
		$path = (string) wp_parse_url( $url, PHP_URL_PATH );

		if ( '' === $host || preg_match( '/\.(' . self::OTHER_EXTENSIONS . ')$/i', $path ) ) {
			return false;
		}

		if ( in_array( $host, $hosts, true ) ) {
			return $used_as_image || (bool) preg_match( '/\.(' . self::IMAGE_EXTENSIONS . ')$/i', $path );
		}

		return $used_as_image && ! in_array( $host, array( self::get_host( home_url() ), self::get_host( BICB_DIR_URL ), self::get_host( wp_get_upload_dir()['baseurl'] ) ), true );
	}

	/**
	 * Finds the addresses a template uses as images.
	 *
	 * @param string $content Template markup.
	 * @return bool[] True by normalized URL.
	 */
	private function find_images( $content ) {
		$urls = array();
		$this->find_in_markup( $content, $urls );

		$images = array();
		foreach ( $urls as $url ) {
			$url = trim( html_entity_decode( (string) $url, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );

			// Both spellings of the scheme, because normalize() needs the hosts to pick one.
			if ( preg_match( '~^(?:https?:)?//~i', $url ) ) {
				$url = rtrim( preg_replace( '~^//~', 'https://', $url ), '.;:!?' );

				$images[ $url ] = true;
				$images[ preg_replace( array( '~^http:~i', '~[?#].*$~s' ), array( 'https:', '' ), $url ) ] = true;
			}
		}

		return $images;
	}

	/**
	 * Collects image addresses from block markup: its HTML and its blocks' attributes.
	 *
	 * @param string   $markup Block markup or HTML.
	 * @param string[] $urls   Addresses found so far.
	 * @return void
	 */
	private function find_in_markup( $markup, &$urls ) {
		if ( preg_match_all( '~url\(\s*(?:&quot;|&\#0*39;|["\'])?(.+?)(?:&quot;|&\#0*39;|["\'])?\s*\)~is', $markup, $css ) ) {
			$urls = array_merge( $urls, $css[1] );
		}

		$tags = new \WP_HTML_Tag_Processor( $markup );

		while ( $tags->next_tag() ) {
			$tag = $tags->get_tag();

			foreach ( array( 'src', 'data-src', 'poster', 'href', 'xlink:href' ) as $name ) {
				$is_image = 'poster' === $name || ( 'IMG' === $tag && false !== strpos( $name, 'src' ) ) || ( 'IMAGE' === $tag && false !== strpos( $name, 'href' ) );
				$value    = $is_image ? $tags->get_attribute( $name ) : null;

				if ( is_string( $value ) ) {
					$urls[] = $value;
				}
			}

			foreach ( array( 'srcset', 'data-srcset' ) as $name ) {
				$value = $tags->get_attribute( $name );

				if ( is_string( $value ) ) {
					$urls = array_merge( $urls, preg_split( '~\s+[\d.]+[wxh]\s*,?\s*|,\s+~', trim( $value ), -1, PREG_SPLIT_NO_EMPTY ) );
				}
			}
		}

		if ( has_blocks( $markup ) ) {
			$this->find_in_blocks( parse_blocks( $markup ), $urls );
		}
	}

	/**
	 * Collects image addresses from the attributes of blocks and their inner blocks.
	 *
	 * @param array    $blocks Parsed blocks.
	 * @param string[] $urls   Addresses found so far.
	 * @return void
	 */
	private function find_in_blocks( $blocks, &$urls ) {
		foreach ( $blocks as $block ) {
			$attributes = (array) ( $block['attrs'] ?? array() );

			// These two keep the image's address in a plain `url`, which is a link in other blocks.
			$this->find_in_attributes( $attributes, in_array( $block['blockName'] ?? '', array( 'core/cover', 'core/image' ), true ), $urls );
			$this->find_in_blocks( (array) ( $block['innerBlocks'] ?? array() ), $urls );
		}
	}

	/**
	 * Collects image addresses from block attributes: `url` and `src` inside an image attribute (as in the
	 * carousel's `carousels`), attributes named like an image, CSS and nested markup.
	 *
	 * @param array    $attributes Attributes, or a part of them.
	 * @param bool     $in_image   Whether they describe an image.
	 * @param string[] $urls       Addresses found so far.
	 * @return void
	 */
	private function find_in_attributes( $attributes, $in_image, &$urls ) {
		foreach ( $attributes as $name => $value ) {
			$name     = (string) $name;
			$is_link  = (bool) preg_match( '/link|href|page|caption|title|alt/i', $name );
			$is_named = ! $is_link && preg_match( '/image|img|photo|picture|thumb|poster|background|avatar|logo|icon|gallery/i', $name );

			if ( is_array( $value ) ) {
				$this->find_in_attributes( $value, $is_named || ( $in_image && ! $is_link ), $urls );
			} elseif ( is_string( $value ) && '' !== $value ) {
				if ( $is_named || ( $in_image && in_array( $name, array( 'url', 'src' ), true ) ) || ( $in_image && is_numeric( $name ) ) ) {
					$urls[] = $value;
				}
				if ( false !== strpos( $value, '<' ) || false !== stripos( $value, 'url(' ) ) {
					$this->find_in_markup( $value, $urls );
				}
			}
		}
	}

	/**
	 * The local file to use for a remote image.
	 *
	 * For a resized file (photo-300x200.jpg) the full image is copied once and serves every size: the
	 * same size WordPress made of the copy, or the copy itself when the proportions match. Only a crop
	 * this site doesn't make, or a file whose full image is not on the server, is copied on its own.
	 *
	 * @param string   $url    Normalized URL.
	 * @param string[] $hosts  Hosts images may be copied from.
	 * @param array    $images The template's images, by URL.
	 * @return array|null URL and width, or null when it could not be copied.
	 */
	private function get_local_image( $url, $hosts, $images ) {
		if ( ! $this->is_valid_image( $url, $hosts ) ) {
			return null;
		}

		if ( preg_match( '/^(.+)-(\d+)x(\d+)(\.\w+)$/', $url, $size ) ) {
			// WordPress makes the sizes of a very large photo.jpg next to a photo-scaled.jpg.
			$scaled = $size[1] . '-scaled' . $size[4];
			$id     = $this->import( array_key_exists( $scaled, $images ) ? $scaled : $size[1] . $size[4] );
			$image  = $id ? $this->get_size( $id, (int) $size[2], (int) $size[3] ) : null;

			if ( $image ) {
				return $image;
			}
		}

		$id = $this->import( $url );

		return $id ? $this->get_size( $id ) : null;
	}

	/**
	 * URL and width of a media library image, in one size or in full.
	 *
	 * @param int $id     Attachment ID.
	 * @param int $width  Width of the wanted size; 0 for the full image.
	 * @param int $height Height of the wanted size.
	 * @return array|null Null when no file of the image has these proportions.
	 */
	private function get_size( $id, $width = 0, $height = 0 ) {
		$url  = (string) wp_get_attachment_url( $id );
		$meta = wp_get_attachment_metadata( $id );
		$meta = is_array( $meta ) ? $meta : array();

		if ( '' === $url ) {
			return null;
		}

		$full_width  = absint( $meta['width'] ?? 0 );
		$full_height = absint( $meta['height'] ?? 0 );
		$full        = array(
			'url'   => $url,
			'width' => $full_width,
		);

		if ( ! $width || ! $height ) {
			return $full;
		}

		foreach ( (array) ( $meta['sizes'] ?? array() ) as $size ) {
			if ( ! empty( $size['file'] ) && absint( $size['width'] ?? 0 ) === $width && absint( $size['height'] ?? 0 ) === $height ) {
				return array(
					'url'   => str_replace( wp_basename( $url ), $size['file'], $url ),
					'width' => $width,
				);
			}
		}

		// Sizes are rounded to whole pixels.
		$same_proportions = $full_width && abs( $width * $full_height / $full_width - $height ) <= 1.5;

		return $same_proportions ? $full : null;
	}

	/**
	 * Finds an earlier copy of the same image.
	 *
	 * @param string $url Remote image URL.
	 * @return int Attachment ID, or 0.
	 */
	private function get_saved_image( $url ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- looks up an attachment by the hash it was imported with; runs only while a template is imported.
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_bicb_templates_image_hash' AND meta_value = %s ORDER BY post_id", $this->get_hash_image( $url ) ) );

		foreach ( $ids as $id ) {
			if ( 'trash' !== get_post_status( (int) $id ) && wp_attachment_is_image( (int) $id ) ) {
				return (int) $id;
			}
		}

		return 0;
	}

	/**
	 * Copies one image into the media library, or finds the earlier copy of it.
	 *
	 * @param string $url Remote image URL, on an allowed host.
	 * @return int Attachment ID, or 0 when it could not be copied.
	 */
	private function import( $url ) {
		if ( ! isset( $this->attachment_ids[ $url ] ) ) {
			$id = $this->get_saved_image( $url );

			if ( ! $id ) {
				try {
					$id = $this->sideload( $url );
				} catch ( \Throwable $th ) {
					$id = 0;
				}
			}

			$this->attachment_ids[ $url ] = $id;
		}

		return $this->attachment_ids[ $url ];
	}

	/**
	 * Downloads an image and adds it to the media library.
	 *
	 * The image is downloaded to a temporary file. It is kept only when it is complete, not too large
	 * and really an image of an allowed type; media_handle_sideload() then checks its type and
	 * extension again. On any failure the temporary file is deleted.
	 *
	 * @param string $url Remote image URL.
	 * @return int Attachment ID, or 0 when it could not be copied.
	 */
	private function sideload( $url ) {
		$filename = $this->get_file_name( $url );

		if ( '' === $filename || $this->connection_errors >= self::MAX_CONNECTION_ERRORS || ! wp_http_validate_url( $url ) ) {
			return 0;
		}

		if ( ! function_exists( 'wp_tempnam' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}
		if ( ! function_exists( 'media_handle_sideload' ) ) {
			require_once ABSPATH . 'wp-admin/includes/media.php';
		}
		if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
			require_once ABSPATH . 'wp-admin/includes/image.php';
		}

		$tmp_file = wp_tempnam( $filename );

		if ( ! $tmp_file ) {
			return 0;
		}

		try {
			// Like download_url(), but with a User-Agent that names the plugin and not the site, and no
			// redirects, so the file comes from the allowed host itself.
			$response = wp_safe_remote_get(
				$url,
				array(
					'timeout'             => 30,
					'redirection'         => 0,
					'stream'              => true,
					'filename'            => $tmp_file,
					'limit_response_size' => self::MAX_BYTES + 1,
					'user-agent'          => 'CarouselBlock/' . ( defined( 'BICB_VERSION' ) ? BICB_VERSION : '' ),
				)
			);

			if ( is_wp_error( $response ) ) {
				++$this->connection_errors;
				return 0;
			}

			$this->connection_errors = 0;

			if ( 200 !== wp_remote_retrieve_response_code( $response ) ) {
				return 0;
			}

			clearstatcache( true, $tmp_file );
			$bytes = (int) filesize( $tmp_file );

			if ( ! $bytes || $bytes > self::MAX_BYTES || ! in_array( wp_get_image_mime( $tmp_file ), self::MIME_TYPES, true ) ) {
				return 0;
			}

			$id = media_handle_sideload(
				array(
					'name'     => $filename,
					'tmp_name' => $tmp_file,
				),
				0,
				null,
				array( 'post_title' => $filename )
			);

			if ( is_wp_error( $id ) ) {
				return 0;
			}

			update_post_meta( $id, '_bicb_templates_image_hash', $this->get_hash_image( $url ) );

			return (int) $id;
		} finally {
			// A copied image has been moved out of the temporary file already.
			if ( file_exists( $tmp_file ) ) {
				wp_delete_file( $tmp_file );
			}
		}
	}

	/**
	 * Key an imported image is remembered by.
	 *
	 * @param string $attachment_url Remote image URL.
	 * @return string
	 */
	public function get_hash_image( $attachment_url ) {
		return sha1( $attachment_url );
	}

	/**
	 * A safe file name for a remote image, from its URL path.
	 *
	 * @param string $url Remote image URL.
	 * @return string
	 */
	private function get_file_name( $url ) {
		$path = (string) wp_parse_url( $url, PHP_URL_PATH );

		return sanitize_file_name( wp_basename( $path ) );
	}

	/**
	 * Whether an image may be copied: a jpg, png, gif, webp or avif over https on one of the allowed
	 * hosts, with no user name, password or port in its URL.
	 *
	 * @param string   $link  URL.
	 * @param string[] $hosts Allowed hosts, lower case.
	 * @return bool
	 */
	public function is_valid_image( $link = '', $hosts = array() ) {
		$parts = wp_parse_url( $link );

		if ( ! is_array( $parts ) || empty( $parts['host'] ) || empty( $parts['path'] ) || 'https' !== strtolower( $parts['scheme'] ?? '' ) ) {
			return false;
		}

		if ( isset( $parts['user'] ) || isset( $parts['pass'] ) || isset( $parts['port'] ) ) {
			return false;
		}

		if ( ! in_array( strtolower( $parts['host'] ), (array) $hosts, true ) ) {
			return false;
		}

		return (bool) preg_match( '/\.(jpe?g|png|gif|webp|avif)$/i', $parts['path'] );
	}
}
