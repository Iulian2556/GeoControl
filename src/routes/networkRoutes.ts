import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getAllNetworks,
  createNetwork,
  getNetwork,
  updateNetwork,
  deleteNetwork,
} from "@controllers/networkController";
import { NetworkFromJSON } from "@dto/Network";

const router = Router();

// Get All Networks (any authenticated User)
router.get(
  "",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res.status(200).json(await getAllNetworks());
    } catch (error) {
      next(error);
    }
  }
);

// Create a new Network (Admin and Operator)
router.post(
  "",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createNetwork(NetworkFromJSON(req.body));
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Get a specific Network (any authenticated  Users)
router.get(
  "/:networkCode",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res.status(200).json(await getNetwork(req.params.networkCode));
    } catch (error) {
      next(error);
    }
  }
);

// Update a specific Network (Admin and Operator)
router.patch(
  "/:networkCode",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await updateNetwork(req.params.networkCode, NetworkFromJSON(req.body));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

// Delete Network (Admin and Operator)
router.delete(
  "/:networkCode",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await deleteNetwork(req.params.networkCode);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
