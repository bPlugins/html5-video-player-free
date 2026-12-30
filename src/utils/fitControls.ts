/** Applied one after another, only until every control fits. See "Narrow players" in Common/style.scss. */
const STEPS = ["h5vp_progressbar_up", "h5vp-controls-tight", "h5vp-controls-no-slider", "h5vp-controls-wrap"];
const MIN_PROGRESS_WIDTH = 50;

/** The bar is right-aligned, so controls that don't fit are pushed out on the left (scrollWidth can't tell). */
const isCutOff = (controls: HTMLElement): boolean => {
  const box = controls.getBoundingClientRect();
  const style = getComputedStyle(controls);
  const left = box.left + parseFloat(style.paddingLeft) - 1;
  const right = box.right - parseFloat(style.paddingRight) + 1;
  return Array.from(controls.children).some((child) => {
    // Moved above the bar, the progress bar takes no room in it.
    if (getComputedStyle(child).position === "absolute") return false;
    const item = child.getBoundingClientRect();
    return item.width > 0 && (item.left < left || item.right > right);
  });
};

/**
 * Keeps every control of a narrow player visible. A bar that already fits is left exactly as it is.
 * Returns a function that stops watching.
 */
export const fitControls = (player: any): (() => void) => {
  const container = player?.elements?.container as HTMLElement | undefined;
  if (!container) return () => {};

  const fit = () => {
    const controls = player.elements?.controls as HTMLElement | null;
    container.classList.remove(...STEPS);
    if (!controls?.offsetWidth) return;

    // A button that appears late (captions, AirPlay) or a longer time text changes what fits.
    Array.from(controls.children).forEach((child) => observer?.observe(child));

    const progress = player.elements?.progress as HTMLElement | null;
    const crowded = !!progress && progress.offsetWidth < MIN_PROGRESS_WIDTH;
    for (let i = 0; i < STEPS.length; i++) {
      if (!isCutOff(controls) && !(i === 0 && crowded)) break;
      container.classList.add(STEPS[i]);
    }
  };

  // Plyr builds the bar again after a source change.
  const events = ["ready", "loadedmetadata"];
  events.forEach((name) => container.addEventListener(name, fit));
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
  observer?.observe(container);
  fit();

  return () => {
    observer?.disconnect();
    events.forEach((name) => container.removeEventListener(name, fit));
  };
};
