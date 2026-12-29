/** Taps animate. Dragging, typing and keyboard use don't. */
export const setMotion = (on: boolean) => {
  document.documentElement.dataset.motion = on ? "on" : "off";
};
export const motionOn = () =>
  document.documentElement.dataset.motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
