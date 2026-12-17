/**
 * Part of HTML5 Video Player (GPL-2.0-or-later), by bPlugins.
 * Originally written by bPlugins for its shared wp-utils helpers; kept here so the
 * build needs no library outside this repository and bpl-tools.
 */
/**
 * onSelect={panelBodyController} on TabPanel component
 */

const panelBodyController = () => {
  setTimeout(() => {
    const panelBodies = document.querySelectorAll(".components-panel__body-title button");
    panelBodies.forEach((item) => {
      item.addEventListener("click", clickEveryItem);
    });

    function clickEveryItem() {
      this.removeEventListener("click", clickEveryItem);
      panelBodies.forEach((item) => {
        if (item.getAttribute("aria-expanded") === "true" && !item.isEqualNode(this)) {
          item.click();
        }
      });
      setTimeout(() => {
        this.addEventListener("click", clickEveryItem);
      }, 500);
    }
  }, 500);
};

export default panelBodyController;
