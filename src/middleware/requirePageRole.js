// Use after requirePageAuth. Redirects non-matching roles away from the page.
const requirePageRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.redirect("/dashboard");
    }

    next();
  };
};

module.exports = requirePageRole;
