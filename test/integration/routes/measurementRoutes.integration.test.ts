import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/measurementController");

describe("MeasurementRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockStats = {
    mean: 25.5,
    variance: 4.2,
    upperThreshold: 35,
    lowerThreshold: 15,
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-01-31T00:00:00Z",
  };

  const mockMeasurementsDTO = {
    sensorMacAddress: sensorMac,
    stats: mockStats,
    measurements: [
      {
        value: 10,
        createdAt: "2024-01-01T00:00:00Z",
        isOutlier: false,
      },
    ],
  };

  it("GET /networks/:networkCode/measurements - should return measurements", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsForSensorsInNetwork as jest.Mock).mockResolvedValue([mockMeasurementsDTO]);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([mockMeasurementsDTO]);
  });

  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements - should create measurements", async () => {
    const newMeasurements = [
      { value: 42, createdAt: "2024-01-01T00:00:00Z" },
    ];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.createMeasurements as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token)
      .send(newMeasurements);

    expect(res.status).toBe(201);
    expect(measurementController.createMeasurements).toHaveBeenCalledWith(
      networkCode,
      gatewayMac,
      sensorMac,
      newMeasurements
    );
  });

  it("GET /networks/:networkCode/stats - should return stats", async () => {
    const mockStats = {
      mean: 25.5,
      variance: 4.2,
      upperThreshold: 35,
      lowerThreshold: 15,
      startDate: "2024-01-01T00:00:00Z",
      endDate: "2024-01-31T00:00:00Z",
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForSensorsInNetwork as jest.Mock).mockResolvedValue([{
      sensorMacAddress: sensorMac,
      stats: mockStats,
      measurements: []
    }]);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/stats`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{
      sensorMacAddress: sensorMac,
      stats: mockStats,
      measurements: []
    }]);
  });



  it("GET /networks/:networkCode/outliers - should return outliers", async () => {
    const outliers = [mockMeasurementsDTO];
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getOutliersForSensorsInNetwork as jest.Mock).mockResolvedValue(outliers);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/outliers`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(outliers);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements - should return sensor measurements", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getMeasurementsForSensor as jest.Mock).mockResolvedValue(mockMeasurementsDTO);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockMeasurementsDTO);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/stats - should return sensor stats", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getStatsForSensor as jest.Mock).mockResolvedValue(mockStats);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/stats`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockStats);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/outliers - should return sensor outliers", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (measurementController.getOutliersForSensor as jest.Mock).mockResolvedValue(mockMeasurementsDTO);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockMeasurementsDTO);
  });

  it("should return 401 if token is invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/measurements`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("should return 403 if user has insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token)
      .send([{ value: 10, createdAt: "2024-01-01T00:00:00Z" }]);

    expect(res.status).toBe(403);
  });
  // Aggiungi questi test nel file measurementRoutest.integration.test.ts

  describe("MeasurementRoutes error handling", () => {
    const token = "Bearer faketoken";
    const networkCode = "NET01";
    const gatewayMac = "AA:BB:CC:DD:EE:FF";
    const sensorMac = "11:22:33:44:55:66";

    it("should handle errors in GET /networks/:networkCode/measurements", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getMeasurementsForSensorsInNetwork as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/measurements`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });

    it("should handle errors in GET /networks/:networkCode/stats", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getStatsForSensorsInNetwork as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/stats`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });

    it("should handle errors in GET /networks/:networkCode/outliers", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getOutliersForSensorsInNetwork as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/outliers`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });

    it("should handle errors in GET /sensors/:sensorMac/measurements", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getMeasurementsForSensor as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });

    it("should handle errors in GET /sensors/:sensorMac/stats", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getStatsForSensor as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/stats`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });

    it("should handle errors in GET /sensors/:sensorMac/outliers", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getOutliersForSensor as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`)
        .set("Authorization", token);

      expect(res.status).toBe(500);
    });
    it("should return 500 and error message if createMeasurements throws in POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements", async () => {
      const error = new Error("Unexpected error");
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.createMeasurements as jest.Mock).mockRejectedValue(error);

      const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token)
        .send([{ value: 10, createdAt: "2024-01-01T00:00:00Z" }]);

      expect(res.status).toBe(500);
      expect(res.body).toHaveProperty("message", "Unexpected error");
    });
  });
});
