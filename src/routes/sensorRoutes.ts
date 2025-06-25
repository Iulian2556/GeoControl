import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getAllSensors,
  createSensor,
  getSensor,
  updateSensor,
  deleteSensor,
} from "@controllers/sensorController";
import { SensorFromJSON } from "@dto/Sensor";

const router = Router({ mergeParams: true });

router.get(
  "",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const sensors = await getAllSensors(
        req.params.networkCode,
        req.params.gatewayMac
      );
      res.status(200).json(sensors);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        SensorFromJSON(req.body)
      );
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:sensorMac",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const sensor = await getSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac
      );
      res.status(200).json(sensor);
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  "/:sensorMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await updateSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        SensorFromJSON(req.body)
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/:sensorMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await deleteSensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
