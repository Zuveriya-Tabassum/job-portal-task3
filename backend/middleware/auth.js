import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "supersecretkey123";

export default function (req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) return res.status(401).json({ success: false, msg: "No token provided" });

  try {
    const decoded = jwt.verify(token, SECRET); 
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, msg: "Invalid token" });
  }
}
