(() => {
  const get = id => document.getElementById(id);
  const beats = document.querySelectorAll('.beats li');
  const cue = get('cue'), play = get('play'), speed = get('speed');
  const initial = cue.textContent;
  let beat = -1, timer = null, used = false;

  function next() {
    if (!used) {
      used = true;
      if (typeof window.gtag === 'function') window.gtag('event', 'guide_use', { guide_id: 'two_step' });
    }
    beat = (beat + 1) % 6;
    beats.forEach((el, i) => {
      if (i === beat) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    const step = ['Quick. Change feet.', 'Quick. Change feet.', 'Slow. Change feet.', 'Stay on the same foot.', 'Slow. Change feet.', 'Stay on the same foot.'][beat];
    cue.textContent = 'Beat ' + (beat + 1) + ' of 6. ' + step;
  }
  function run() {
    clearInterval(timer);
    timer = setInterval(next, 60000 / Number(speed.value));
    play.textContent = 'Pause';
    get('beat-status').textContent = 'Playing at ' + speed.value + ' beats per minute.';
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = beat === -1 ? 'Start' : 'Resume';
    get('beat-status').textContent = beat === -1 ? initial : 'Paused. ' + cue.textContent;
  }
  play.addEventListener('click', () => {
    if (timer !== null) return stop();
    next();
    run();
  });
  get('advance').addEventListener('click', () => { next(); stop(); });
  get('reset').addEventListener('click', () => {
    beat = -1;
    beats.forEach(el => el.removeAttribute('aria-current'));
    cue.textContent = initial;
    stop();
  });
  speed.addEventListener('change', () => { if (timer !== null) run(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) stop(); });
  get('counter').hidden = false;
})();
