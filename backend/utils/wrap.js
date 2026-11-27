// Sends errors from async route handlers to Express's error middleware.
export default (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
