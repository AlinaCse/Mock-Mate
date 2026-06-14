(function () {
  const canvas = document.getElementById('weaknessChart');
  if (!canvas || !window.Chart) return;

  const weaknesses = JSON.parse(canvas.dataset.weaknesses || '[]');
  const labels = weaknesses.map((item) => item._id);
  const solveRates = weaknesses.map((item) => Math.round(item.solveRate || 0));

  new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Solve rate',
          data: solveRates,
          backgroundColor: '#2563eb'
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            callback: (value) => `${value}%`
          }
        }
      }
    }
  });
})();
