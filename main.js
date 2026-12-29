/* Start. */
(() => {
  const Bx = window.Bench ||= {}; 
  try { Save.load(); Snd.on = Save.d.opts.sound !== 0; Gl.init() } catch (e) { console.error(e); $('#wait').textContent = 'This needs WebGL 2, which this browser has switched off or does not have. Chrome, Edge or Firefox on a computer should do it.'; return }
  size(); addEventListener('resize', size);
  App.name = Save.d.intro ? 'sky' : 'intro'; App.scene = App.scenes[App.name]; App.entered = 0; App.scene.enter?.(); App.pressed.length = 0; requestAnimationFrame(frame);
})();
