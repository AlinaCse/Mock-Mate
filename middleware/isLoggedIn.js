const User = require('../models/User');

async function isLoggedIn(req, res, next) {
  if (!req.session.userId) {
    req.flash('error', 'Please log in first.');
    return res.redirect('/login');
  }

  try {
    res.locals.currentUser = await User.findById(req.session.userId);
    if (!res.locals.currentUser) {
      req.session.destroy(() => {});
      req.flash('error', 'Please log in again.');
      return res.redirect('/login');
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = isLoggedIn;
