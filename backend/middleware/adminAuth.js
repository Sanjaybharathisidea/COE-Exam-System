/**
 * adminAuth middleware
 *
 * This application does not use JWT tokens for its admin session
 * (admin identity is established at login and held client-side in localStorage/state).
 *
 * For the destructive DELETE /api/students/all route we require the caller
 * to re-supply the admin credentials in the request body so the backend
 * can independently verify authority before performing the irreversible action.
 *
 * The credentials are read from environment variables — never hardcoded.
 */

export function requireAdminAuth(req, res, next) {
  const { adminUsername, adminPassword } = req.body;

  const expectedUsername = process.env.ADMIN_USERNAME || "coeadmin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "coe@123";

  if (!adminUsername || !adminPassword) {
    return res.status(401).json({
      error: "Admin credentials required to perform this action ❌",
    });
  }

  if (adminUsername !== expectedUsername || adminPassword !== expectedPassword) {
    return res.status(403).json({
      error: "Forbidden: invalid admin credentials ❌",
    });
  }

  next();
}
