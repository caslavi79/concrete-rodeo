// Adapt the public hours for the group chat. No personal information or network requests.
(function () {
  'use strict';
  const planner = document.getElementById('text-planner');
  const choice = document.getElementById('night');
  const plan = document.getElementById('plan');
  const copy = document.getElementById('copy-plan');
  const status = document.getElementById('copy-status');
  const morning = { Thursday: 'Friday', Friday: 'Saturday', Saturday: 'Sunday' };

  function update() {
    const night = choice.value;
    plan.textContent = night
      ? `${night} night at Concrete Rodeo, 201 W 26th St, Bryan, upstairs above Mr. G’s. Regular hours are 8 PM to 2 AM. Bring valid ID. It’s 18+ after 9 PM. Guests 21+ pay no cover. Ages 18–20, check that night’s cover with @concrete_rodeo_. After midnight our pickup day is ${morning[night]}. What time should we meet? https://concreterodeobcs.com/downtown-bryan-parking/`
      : '';
    copy.hidden = !night || !navigator.clipboard || !navigator.clipboard.writeText;
    status.textContent = night && copy.hidden ? 'Select the message to copy it.' : '';
  }

  choice.addEventListener('change', update);
  copy.addEventListener('click', async function () {
    const message = plan.textContent;
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      if (plan.textContent === message) status.textContent = 'Copied. Paste it in your chat and add the date.';
    } catch {
      if (plan.textContent === message) status.textContent = 'Select the message above and copy it manually.';
    }
  });
  update();
  planner.hidden = false;
})();
