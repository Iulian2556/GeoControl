import { CONFIG } from "@config";
import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getMeasurementsForSensorsInNetwork,
  getStatsForSensorsInNetwork,
  getOutliersForSensorsInNetwork,
  createMeasurements,
  getMeasurementsForSensor,
  getStatsForSensor,
  getOutliersForSensor,
} from "@controllers/measurementController";

const router = Router();

// --- Routes for a Network (potentially filtered by sensors) ---

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { sensorMacs, startDate, endDate } = req.query as {
        sensorMacs?: string | string[];
        startDate?: string;
        endDate?: string;
      };

      const measurementsNetwork = await getMeasurementsForSensorsInNetwork(
        networkCode,
        sensorMacs,
        startDate,
        endDate
      );
      res.status(200).json(measurementsNetwork);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { sensorMacs, startDate, endDate } = req.query as {
        sensorMacs?: string | string[];
        startDate?: string;
        endDate?: string;
      };

      const statsNetwork = await getStatsForSensorsInNetwork(
        networkCode,
        sensorMacs,
        startDate,
        endDate
      );
      res.status(200).json(statsNetwork);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { sensorMacs, startDate, endDate } = req.query as {
        sensorMacs?: string | string[];
        startDate?: string;
        endDate?: string;
      };

      const outliersNetwork = await getOutliersForSensorsInNetwork(
        networkCode,
        sensorMacs,
        startDate,
        endDate
      );
      res.status(200).json(outliersNetwork);
    } catch (error) {
      next(error);
    }
  }
);

// --- Routes for a specific sensor under a gateway ---

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createMeasurements(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        req.body
      );
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query as {
        startDate?: string;
        endDate?: string;
      };

      const measurementsSensor = await getMeasurementsForSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        startDate,
        endDate
      );
      res.status(200).json(measurementsSensor);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query as {
        startDate?: string;
        endDate?: string;
      };

      const statsSensor = await getStatsForSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        startDate,
        endDate
      );
      res.status(200).json(statsSensor);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query as {
        startDate?: string;
        endDate?: string;
      };

      const outliersSensor = await getOutliersForSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        startDate,
        endDate
      );
      res.status(200).json(outliersSensor);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
