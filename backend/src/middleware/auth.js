import jwt from "jsonwebtoken";

/**
 * Verifies the JWT sent in the Authorization header.
 * Sets req.user = { id, role } on success.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

/**
 * Restricts a route to admins only.
 * Must be used AFTER the `authenticate` middleware.
 */
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin" && req.user?.role !== "teacher") {
    return res.status(403).json({ error: "Admin or Teacher access required." });
  }
  next();
}

/**
 * Restricts a route to teachers (or admins).
 */
export function requireTeacher(req, res, next) {
  if (req.user?.role !== "teacher" && req.user?.role !== "admin") {
    return res.status(403).json({ error: "Teacher access required." });
  }
  next();
}

/**
 * Restricts a route to students only.
 * Must be used AFTER the `authenticate` middleware.
 */
export function requireStudent(req, res, next) {
  if (req.user?.role !== "student") {
    return res.status(403).json({ error: "Student access required." });
  }
  next();
}
