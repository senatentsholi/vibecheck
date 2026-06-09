const { createError } = require('./errorMiddleware');

function roleMiddleware(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw createError(403, 'You do not have permission for this action', 'ROLE_FORBIDDEN');
    }
    next();
  };
}

module.exports = { roleMiddleware };
