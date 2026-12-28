
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";

import {
  createSubjectSchema,
  updateSubjectSchema,
} from "./subject.schema.js";

import {
  createSubject,
  getUserSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "./subject.service.js";

const router = Router();

// All subject endpoints require authentication.
router.use(requireAuth);

// GET /subjects
router.get("/", async (req, res, next) => {
  try {
    const subjects = await getUserSubjects(req.user!.id);

    return res.status(200).json({
      message: "Subjects retrieved successfully.",
      subjects,
    });
  } catch (error) {
    next(error);
  }
});

// POST /subjects
router.post("/", async (req, res, next) => {
  try {
    const validation = createSubjectSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid subject information.",
        errors: validation.error.flatten(),
      });
    }

    const subject = await createSubject(
      req.user!.id,
      validation.data,
    );

    return res.status(201).json({
      message: "Subject created successfully.",
      subject,
    });
  } catch (error) {
    next(error);
  }
});

// GET /subjects/:id
router.get("/:id", async (req, res, next) => {
  try {
    const subject = await getSubjectById(
      req.user!.id,
      req.params.id,
    );

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found.",
      });
    }

    return res.status(200).json({
      message: "Subject retrieved successfully.",
      subject,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /subjects/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const validation = updateSubjectSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid subject information.",
        errors: validation.error.flatten(),
      });
    }

    const subject = await updateSubject(
      req.user!.id,
      req.params.id,
      validation.data,
    );

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found.",
      });
    }

    return res.status(200).json({
      message: "Subject updated successfully.",
      subject,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /subjects/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await deleteSubject(
      req.user!.id,
      req.params.id,
    );

    if (!deleted) {
      return res.status(404).json({
        message: "Subject not found.",
      });
    }

    return res.status(200).json({
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
