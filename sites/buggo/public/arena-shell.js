if (new URLSearchParams(location.search).get("arena") === "1") {
  // The house runs one frame loop for both the simulation and WebGL.
  window.requestAnimationFrame = () => 0;
}
