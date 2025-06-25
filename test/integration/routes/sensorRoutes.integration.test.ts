
import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors - should return all sensors", async () => {
    const mockSensors = [{ macAddress: sensorMac, name: "Test Sensor", description: "Test" }];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockResolvedValue(mockSensors);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockSensors);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors - should return 401 if unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors - should return 404 if network/gateway not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should create a sensor", async () => {
    const newSensor = { macAddress: sensorMac, name: "New Sensor", description: "Test" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send(newSensor);

    expect(res.status).toBe(201);
    expect(sensorController.createSensor).toHaveBeenCalledWith(networkCode, gatewayMac, expect.objectContaining(newSensor));
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 400 for invalid input", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({}); // manca il campo 'macAddress'

    expect(res.status).toBe(400);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 401 if unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", "Bearer invalid")
      .send({ macAddress: sensorMac, name: "New Sensor", description: "Test" });

    expect(res.status).toBe(401);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 403 if insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "New Sensor", description: "Test" });

    expect(res.status).toBe(403);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 404 if network/gateway not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "New Sensor", description: "Test" });

    expect(res.status).toBe(404);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 409 if sensor mac address already exists", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Conflict");
      (err as any).status = 409;
      throw err;
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "New Sensor", description: "Test" });

    expect(res.status).toBe(409);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "New Sensor", description: "Test" });

    expect(res.status).toBe(500);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return a sensor", async () => {
    const sensor = { macAddress: sensorMac, name: "Sensor X", description: "Desc", network: { code: networkCode }, gateway: { macAddress: gatewayMac } };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockResolvedValue(sensor);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(sensorMac);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 401 if unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 404 if network/gateway/sensor not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should update a sensor", async () => {
    const update = { macAddress: sensorMac, name: "Updated Sensor", description: "Updated desc", network: { code: networkCode }, gateway: { macAddress: gatewayMac } };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send(update);

    expect(res.status).toBe(204);
  });


  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 400 for empty MAC address", async () => {
  (authService.processToken as jest.Mock).mockResolvedValue(undefined);

  const res = await request(app)
    .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
    .set("Authorization", token)
    .send({ macAddress: "" }); // MAC address vuoto

  expect(res.status).toBe(400);
});

  //Secondo la Issue un input vuoto va bene
  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 204 for TOTAL empty input", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send({}); // input mancante

    expect(res.status).toBe(204);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 401 if unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", "Bearer invalid")
      .send({ macAddress: sensorMac, name: "Updated Sensor", description: "Updated desc" });

    expect(res.status).toBe(401);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 403 if insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "Updated Sensor", description: "Updated desc" });

    expect(res.status).toBe(403);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 404 if network/gateway/sensor not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "Updated Sensor", description: "Updated desc" });

    expect(res.status).toBe(404);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 409 if sensor mac address already exists", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Conflict");
      (err as any).status = 409;
      throw err;
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send({ macAddress: "DUPLICATE", name: "Updated Sensor", description: "Updated desc" });

    expect(res.status).toBe(409);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send({ macAddress: sensorMac, name: "Updated Sensor", description: "Updated desc" });

    expect(res.status).toBe(500);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should delete a sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 401 if unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 403 if insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(403);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 404 if network/gateway/sensor not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });
});
