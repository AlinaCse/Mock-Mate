const cron = require('node-cron');
const UserProgress = require('../models/UserProgress');

function startCronJobs() {
  cron.schedule('0 0 * * *', async () => {
    try {
      await UserProgress.find({
        nextReviewDate: { $lte: new Date() },
        status: 'revisit'
      });
      console.log('Due review scan completed');
    } catch (err) {
      console.error('Due review scan failed:', err.message);
    }
  });
}

module.exports = { startCronJobs };
