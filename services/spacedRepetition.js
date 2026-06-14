function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function calculateNextReview(progress, solved) {
  const now = new Date();
  const failureIntervals = [1, 3, 7, 14, 14];

  progress.attempts += 1;
  progress.lastAttempted = now;

  if (solved) {
    progress.solvedAttempts = (progress.solvedAttempts || 0) + 1;

    if (progress.solvedAttempts >= 2) {
      progress.status = 'solved';
      progress.isSolved = true;
      progress.nextReviewDate = null;
    } else {
      progress.status = 'revisit';
      progress.isSolved = false;
      progress.intervalDays = 14;
      progress.nextReviewDate = addDays(now, 14);
    }
    return progress;
  }

  const currentIndex = failureIntervals.indexOf(progress.intervalDays);
  const nextIndex = currentIndex === -1 ? 0 : Math.min(currentIndex + 1, failureIntervals.length - 1);
  progress.intervalDays = failureIntervals[nextIndex];
  progress.solvedAttempts = progress.solvedAttempts || 0;
  progress.status = 'revisit';
  progress.isSolved = false;
  progress.nextReviewDate = addDays(now, progress.intervalDays);
  return progress;
}

module.exports = { calculateNextReview };
