const passport = require('passport');
const AppError = require('../utils/AppError');

const authenticate = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) return next(err);
    if (!user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    req.user = user;
    next();
  })(req, res, next);
};

module.exports = authenticate;
