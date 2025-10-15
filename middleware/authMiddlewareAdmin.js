import jwt from "jsonwebtoken";

const authMiddlewareAdmin = (req, res, next) => {
  const JWT_SECRET = process.env.JWT_SECRET;

  try {

    if (!req.session || !req.session.user || !req.session.user.token) {
      return res.status(403).json({ message: "No session or token provided!" });
    }

    const token = req.session.user.token;

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Failed to authenticate token." });
      }

     if (!decoded.role || (decoded.role !== "admin" && decoded.role !== "owner")) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      next();
    });
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export default authMiddlewareAdmin;
