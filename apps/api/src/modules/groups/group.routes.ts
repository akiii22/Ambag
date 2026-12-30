
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";

import {
  createGroupSchema,
  updateGroupSchema,
} from "./group.schema.js";

import {
  createGroup,
  getUserGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  acceptGroupInvitation,
  declineGroupInvitation,
  getReceivedInvitations,
} from "./group.service.js";

const router = Router();

// All group endpoints require authentication.
router.use(requireAuth);

// GET /groups
router.get("/", async (req, res, next) => {
  try {
    const groups = await getUserGroups(req.user!.id);

    return res.status(200).json({
      message: "Groups retrieved successfully.",
      groups,
    });
  } catch (error) {
    next(error);
  }
});

// POST /groups
router.post("/", async (req, res, next) => {
  try {
    const validation = createGroupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid group information.",
        errors: validation.error.flatten(),
      });
    }

    const group = await createGroup(
      req.user!.id,
      validation.data,
    );

    return res.status(201).json({
      message: "Group created successfully.",
      group,
    });
  } catch (error) {
    next(error);
  }
});

// GET /groups/:id
router.get("/:id", async (req, res, next) => {
  try {
    const group = await getGroupById(
      req.user!.id,
      req.params.id,
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    return res.status(200).json({
      message: "Group retrieved successfully.",
      group,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /groups/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const validation = updateGroupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid group information.",
        errors: validation.error.flatten(),
      });
    }

    const group = await updateGroup(
      req.user!.id,
      req.params.id,
      validation.data,
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    return res.status(200).json({
      message: "Group updated successfully.",
      group,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /groups/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await deleteGroup(
      req.user!.id,
      req.params.id,
    );

    if (!deleted) {
      return res.status(404).json({
        message: "Group not found.",
      });
    }

    return res.status(200).json({
      message: "Group deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

router.post("/invitations/:invitationId/accept", async (req, res, next) => {
  try {
    const invitationId = req.params.invitationId;

    const result = await acceptGroupInvitation(
      req.user!.id,
      invitationId
    );

    if (!result) {
      return res.status(404).json({
        message: "Invitation not found or no longer pending.",
      });
    }

    return res.status(200).json({
      message: "Group invitation accepted successfully.",
      invitation: result,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/invitations/:invitationId/decline", async (req, res, next) => {
  try {
    const invitationId = req.params.invitationId;

    const result = await declineGroupInvitation(
      req.user!.id,
      invitationId
    );

    if (!result) {
      return res.status(404).json({
        message: "Invitation not found or no longer pending.",
      });
    }

    return res.status(200).json({
      message: "Group invitation declined successfully.",
      invitation: result,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/invitations/received", async (req, res, next) => {
  try {
    const invitations = await getReceivedInvitations(req.user!.id);

    return res.status(200).json({
      message: "Received invitations retrieved successfully.",
      invitations,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
