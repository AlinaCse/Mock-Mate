function startOfDay(date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

async function updateStreak(user) {
  const today = startOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (!user.lastActiveDate) {
    user.streak += 1;
  } else {
    const lastActive = startOfDay(user.lastActiveDate);

    if (lastActive.getTime() === yesterday.getTime()) {
      user.streak += 1;
    } else if (lastActive.getTime() < yesterday.getTime()) {
      user.streak = 1;
    }
  }

  user.lastActiveDate = today;
  await user.save();
  return user;
}

module.exports = { updateStreak };
