(function () {
  const timer = document.getElementById('timer');
  const timeTaken = document.getElementById('timeTaken');
  if (!timer || !timeTaken) return;

  const totalSeconds = Number(timer.dataset.seconds || 1800);
  const startedAt = Date.now();

  function render() {
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    const remaining = Math.max(totalSeconds - elapsed, 0);
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    timer.textContent = `${minutes}:${seconds}`;
    timeTaken.value = elapsed;

    if (remaining <= 0) {
      timer.classList.add('text-danger');
      return;
    }

    window.setTimeout(render, 1000);
  }

  render();
})();
