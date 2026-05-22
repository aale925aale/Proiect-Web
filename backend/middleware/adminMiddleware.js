const jwt = require("jsonwebtoken");

function adminMiddleware(req, res, next) {
  const token = req.cookies?.token;
  if (!token)
    return res.status(401).json({ error: "Neautentificat." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin")
      return res.status(403).json({ error: "Acces interzis." });
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token invalid sau expirat." });
  }
}

module.exports = adminMiddleware;