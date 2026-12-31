
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import {
  searchUsers,
  isUsernameAvailable,
  updateUserDiscoverability,
  getUserDiscoverability,
} from "./user.service.js";

import {
  updateDiscoverabilitySchema,
} from "./user.schema.js";

const router = Router();

// Public username availability check.
// GET /users/username-availability?username=jerome_dev
router.get("/username-availability", async (req, res, next) => {
  try {
    const username =
      typeof req.query.username === "string"
        ? req.query.username.trim().toLowerCase()
        : "";

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return res.status(400).json({
        message: "Username must be 3–30 characters and contain only letters, numbers, and underscores.",
      });
    }

    const available = await isUsernameAvailable(username);

    return res.status(200).json({
      available,
    });
  } catch (error) {
    next(error);
  }
});

// All routes below this point require authentication.
router.use(requireAuth);

// GET CURRENT USER DISCOVERABILITY
// GET /users/me/discoverability
router.get("/me/discoverability", async (req, res, next) => {
  try {
    const user = await getUserDiscoverability(req.user!.id);

    if (!user) {
      return res.status(404).json({
        message: "User profile not found.",
      });
    }

    return res.status(200).json({
      discoverability: user.discoverability,
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE USER DISCOVERABILITY
// PATCH /users/me/discoverability
router.patch("/me/discoverability", async (req, res, next) => {
  try {
    const validation = updateDiscoverabilitySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid discoverability setting.",
        errors: validation.error.flatten(),
      });
    }

    const user = await updateUserDiscoverability(
      req.user!.id,
      validation.data.discoverability,
    );

    return res.status(200).json({
      message: "Privacy settings updated successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
});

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
