<?php
/**
 * Uninstall handler for Carousel Block.
 *
 * Cleans up plugin data when the plugin is deleted from the admin.
 * Only runs if the user has opted in via the "Delete data on uninstall" setting.
 *
 * @package b-carousel-block
 */

// Exit if not called by WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$options = get_option( 'bicb_options', [] );
$is_delete_data = isset( $options['delete_data_on_uninstall'] ) ? $options['delete_data_on_uninstall'] : false;

if ( ! $is_delete_data ) {
	return;
}

// The other edition of Carousel Block uses the same options: keep the data while it is installed.
// Both editions share the text domain.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
$this_plugin = plugin_basename( __DIR__ . '/index.php' );
foreach ( get_plugins() as $plugin_file => $plugin_data ) {
	if ( $plugin_file !== $this_plugin && 'b-carousel-block' === ( $plugin_data['TextDomain'] ?? '' ) ) {
		return;
	}
}

// 1. Delete all 'bicb' custom post type posts and their meta/revisions. Every status, since `any` skips trash.
$post_ids = get_posts( [
	'post_type'			=> 'bicb',
	'posts_per_page'	=> -1,
	'fields'			=> 'ids',
	'post_status'		=> array_keys( get_post_stati() ),
] );

if ( ! empty( $post_ids ) ) {
	foreach ( $post_ids as $post_id ) {
		wp_delete_post( $post_id, true ); // Force delete (bypass trash).
	}
}

// 2. Delete plugin options (Load Google Fonts and the uninstall choice live in bicb_options).
delete_option( 'bicb_options' );
delete_option( 'bicbFavoritesTemplates' ); // Template Library favorites.
delete_option( 'bicb_onboarding_editor' ); // Setup wizard.
delete_option( 'bicb_onboarding_completed' );
delete_option( 'bicb_template_consent' ); // Template Library connection.
foreach ( [ 'patterns', 'pages' ] as $bicb_type ) { // Cached template categories and counts.
	delete_transient( 'bicb_templates_main_' . $bicb_type );
	delete_transient( 'bicb_templates_counts_' . $bicb_type );
}
