
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { searchUsers } from "./user.service.js";

const router = Router();

// All user endpoints require authentication.
router.use(requireAuth);

// GET /users/search?q=jerome
router.get("/search", async (req, res, next) => {
  try {
    const query =
      typeof req.query.q === "string"
        ? req.query.q.trim()
        : "";

    if (query.length < 2 || query.length > 100) {
      return res.status(400).json({
        message: "Search query must be between 2 and 100 characters.",
      });
    }

    const users = await searchUsers(req.user!.id, query);

    return res.status(200).json({
      message: "Students retrieved successfully.",
      users,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
