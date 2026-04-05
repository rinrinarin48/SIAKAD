const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and check user role
 * @param {string} role - The required role (e.g., 'LECTURER' or 'STUDENT')
 */
const verifyRole = (role) => {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token is missing or invalid' });
      }

      const token = authHeader.split(' ')[1];
      const decodedInfo = jwt.verify(token, process.env.JWT_SECRET);
      
      // If a role is required, check if user has the right role
      if (role && decodedInfo.role !== role) {
        return res.status(403).json({ message: 'Access denied: Requires ' + role + ' role' });
      }

      // Attach user info to request object
      req.user = decodedInfo;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token has expired' });
      }
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
};

module.exports = {
  verifyRole
};
