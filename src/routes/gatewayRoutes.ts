import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware"; // Adjust path as needed
import { UserType } from "@models/UserType"; // Adjust path as needed
import {
  getAllGateways,
  createGateway,
  getGateway,
  updateGateway,
  deleteGateway,
} from "@controllers/gatewayController";
import { GatewayFromJSON } from "@dto/Gateway";

const router = Router({ mergeParams: true });

// Get all Gateways for a Network (All Users)
router.get(
  "",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res.status(200).json(await getAllGateways(req.params.networkCode));
    } catch (error) {
      next(error);
    }
  }
);

// Create a new Gateway for a Network (Admin and Operator)
router.post(
  "",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createGateway(req.params.networkCode, GatewayFromJSON(req.body));
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Get a specific Gateway (any authenticated User)
router.get(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const gateway = await getGateway(
        req.params.networkCode,
        req.params.gatewayMac
      );
      res.status(200).json(gateway);
    } catch (error) {
      next(error);
    }
  }
);

// Update a specific Gateway (Admin and Operator)
router.patch(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await updateGateway(
        req.params.networkCode,
        req.params.gatewayMac,
        GatewayFromJSON(req.body)
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

// Delete a specific Gateway (Admin and Operator)
router.delete(
  "/:gatewayMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await deleteGateway(req.params.networkCode, req.params.gatewayMac);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
