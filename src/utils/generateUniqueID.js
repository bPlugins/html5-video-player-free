/**
 * Part of HTML5 Video Player (GPL-2.0-or-later), by bPlugins.
 * Originally written by bPlugins for its shared wp-utils helpers; kept here so the
 * build needs no library outside this repository and bpl-tools.
 */
function generateUniqueID(length) {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"; // You can customize the characters here
  let randomString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    randomString += charset.charAt(randomIndex);
  }

  return randomString;
}

export default generateUniqueID;
