require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const methodOverride = require('method-override');

const connectDB = require('./config/db');
const User = require('./models/User');
const { startCronJobs } = require('./services/cronJobs');

const authRoutes = require('./routes/auth');
const questionRoutes = require('./routes/questions');
const progressRoutes = require('./routes/progress');
const mockRoutes = require('./routes/mock');
const analyticsRoutes = require('./routes/analytics');

const app = express();

connectDB();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'mockmate_dev_secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/mockmate',
      collectionName: 'sessions'
    }),
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use(flash());

app.use(async (req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.currentUser = null;

  if (!req.session.userId) return next();

  try {
    res.locals.currentUser = await User.findById(req.session.userId);
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/', authRoutes);
app.use('/questions', questionRoutes);
app.use('/progress', progressRoutes);
app.use('/mock', mockRoutes);
app.use('/analytics', analyticsRoutes);

app.use((req, res) => {
  res.status(404).render('dashboard/index', {
    dueProgress: [],
    recentProgress: [],
    stats: { totalQuestions: 0, solvedCount: 0, dueCount: 0, streak: 0 },
    pageTitle: 'Page not found'
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  req.flash('error', 'Something went wrong. Please try again.');
  res.redirect(req.get('referer') || '/dashboard');
});

startCronJobs();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`MockMate running on http://localhost:${PORT}`);
});
