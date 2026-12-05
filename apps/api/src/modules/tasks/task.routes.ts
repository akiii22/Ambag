
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import {
  createTaskSchema,
  updateTaskSchema,
} from "./task.schema.js";
import {
  createTask,
  getUserTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "./task.service.js";

const router = Router();

// All task endpoints require authentication.
router.use(requireAuth);

// GET /tasks
router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const tasks = await getUserTasks(userId);

    return res.status(200).json({
      message: "Tasks retrieved successfully.",
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

// POST /tasks
router.post("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const validation = createTaskSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid task information.",
        errors: validation.error.flatten(),
      });
    }

    const task = await createTask(userId, validation.data);

    return res.status(201).json({
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    next(error);
  }
});

// GET /tasks/:id
router.get("/:id", async (req, res, next) => {
  try {
    const task = await getTaskById(req.user!.id, req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      message: "Task retrieved successfully.",
      task,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /tasks/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const validation = updateTaskSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid task information.",
        errors: validation.error.flatten(),
      });
    }

    const task = await updateTask(
      req.user!.id,
      req.params.id,
      validation.data,
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /tasks/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await deleteTask(req.user!.id, req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
