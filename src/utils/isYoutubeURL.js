/**
 * Part of HTML5 Video Player (GPL-2.0-or-later), by bPlugins.
 * Originally written by bPlugins for its shared wp-utils helpers; kept here so the
 * build needs no library outside this repository and bpl-tools.
 */
// 11-character YouTube video ID
const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

// Matches watch/embed/v/shorts/live URLs on all YouTube hosts; video ID in group 1, `v=` need not be first.
const YOUTUBE_URL_REGEX =
  /^(?:https?:\/\/)?(?:(?:www\.|m\.|music\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})(?:[?&#][^\s]*)?$/;

function isYoutubeURL(input) {
  if (!input) return false;

  const value = String(input).trim();

  // Test full URL first
  const match = value.match(YOUTUBE_URL_REGEX);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }

  // Test raw ID or ID with esc_url protocol prepended
  const cleanId = value.replace(/^https?:\/\//i, '');
  if (YOUTUBE_ID_REGEX.test(cleanId)) {
    return `https://www.youtube.com/embed/${cleanId}`;
  }

  return false;
}

export default isYoutubeURL;
