<?php
/*
 * Plugin Name: HTML5 Video Player – embed fast, responsive videos with ease
 * Description: You can easily integrate html5 Video player in your WordPress website using this plugin.
 * Plugin URI:  https://bplugins.com/html5-video-player/
 * Version:     2.15.2
 * Author:      bPlugins
 * Author URI:  https://bplugins.com
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Text Domain: html5-video-player
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 */

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly.
}

if (function_exists('h5vp_fs')) {
    h5vp_fs()->set_basename(false, __FILE__);
} else {

    if (file_exists(dirname(__FILE__) . '/vendor/autoload.php')) {
        require_once(dirname(__FILE__) . '/vendor/autoload.php');
    }
    if (file_exists(dirname(__FILE__) . '/inc/admin.php')) {
        require_once(dirname(__FILE__) . '/inc/admin.php');
    }

    /*Some Set-up*/
    define('H5VP_PLUGIN_DIR', plugin_dir_url(__FILE__));
    define('H5VP_PLUGIN_PATH', plugin_dir_path(__FILE__));
    define('H5VP_PLUGIN_FILE_BASENAME', plugin_basename(__FILE__));
    define('H5VP_PLUGIN_DIR_BASENAME', plugin_basename(__DIR__));
    // A fixed version so browsers can cache assets; time() under WP_DEBUG forced a re-download on every page view.
    // The block scripts/styles carry their own content-hash version (see H5VP_Block::asset_version()).
    define('H5VP_VER', '2.15.2');

    // Create a helper function for easy SDK access.
    function h5vp_fs()
    {
        global $h5vp_fs;

        if (!isset($h5vp_fs)) {
            $h5vp_fs = fs_dynamic_init(array(
                'id' => '14259',
                'slug' => 'html5-video-player',
                'type' => 'plugin',
                'public_key' => 'pk_42a72d9cdea87e78854f59cdc1293',
                'is_premium' => false,
                'menu' => array(
                    'slug' => 'edit.php?post_type=videoplayer',
                    'support' => false,
                    'affiliation' => false,
                    'contact' => false,
                    // Freemius's own pricing page loads remote scripts; the dashboard has the pricing table.
                    'pricing' => false,
                    'first-path' => 'edit.php?post_type=videoplayer&page=h5vp-setup',
                ),
            ));
        }

        return $h5vp_fs;
    }

    h5vp_fs();
    // The opt-in screen uses this local icon, so Freemius does not download one from WordPress.org.
    h5vp_fs()->add_filter('plugin_icon', function () {
        return __DIR__ . '/img/freemius-icon.png';
    });
    do_action('h5vp_fs_loaded');

    // Saved links to the old Freemius pricing page open the pricing table of the dashboard.
    add_action('admin_menu', function () {
        global $pagenow;
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only compares the page name.
        if ('edit.php' === $pagenow && isset($_GET['page']) && 'html5-video-player-pricing' === $_GET['page'] && current_user_can('manage_options')) {
            wp_safe_redirect(admin_url('edit.php?post_type=videoplayer&page=html5-video-player#/pricing'));
            exit;
        }
    }, 0);

    require_once(__DIR__ . '/includes.php');

    /*-------------------------------------------------------------------------------*/
    /* Load Text Domain
    /*-------------------------------------------------------------------------------*/
    add_action('init', function () {
        $domain = 'html5-video-player';
        $rel_path = dirname(H5VP_PLUGIN_FILE_BASENAME) . '/languages';

        // Load the current text domain first.
        // phpcs:ignore PluginCheck.CodeAnalysis.DiscouragedFunctions.load_plugin_textdomainFound
        if (load_plugin_textdomain($domain, false, $rel_path)) {
            return;
        }

        // Fall back to legacy "h5vp" .mo files, loaded into the current domain.
        $locale = determine_locale();
        $legacy = 'h5vp-' . $locale . '.mo';

        load_textdomain($domain, WP_LANG_DIR . '/plugins/' . $legacy, $locale)
            || load_textdomain($domain, H5VP_PLUGIN_PATH . 'languages/' . $legacy, $locale);
    });

    add_action('plugins_loaded', function () {
        if (class_exists('H5VP\\Init')) {
            H5VP\Init::register_services();
            H5VP\Init::register_post_type();
        }
    });

    // Install the custom DB table at activation, and run schema upgrades on
    // admin_init after a plugin update — instead of checking the schema
    // version on every front-end request.
    register_activation_hook(__FILE__, ['H5VP\\Database\\Init', 'activate']);
    add_action('wp_initialize_site', ['H5VP\\Database\\Init', 'install_new_site'], 200);
    add_action('admin_init', ['H5VP\\Database\\Init', 'maybe_upgrade']);


    /*-------------------------------------------------------------------------------*/
    /* TinyMce
    /*-------------------------------------------------------------------------------*/
    require_once __DIR__ . '/tinymce/h5vp-tinymce.php';

    // The free build does not load the bp-extension-manager library: it could install add-on code from
    // outside WordPress.org, which the plugin guidelines do not allow. Its only module was a Pro module.


}
