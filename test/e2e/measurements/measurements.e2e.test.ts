import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import * as lc from "@test/e2e/lifecycle";
import { instanceOfMeasurements } from "@dto/Measurements";
import { instanceOfMeasurement } from "@dto/Measurement";
import { instanceOfStats } from "@dto/Stats";
import {
  expectError400,
  expectError401,
  expectError404,
} from "@test/e2e/e2e_utils";

describe("Measurements API E2E Tests", () => {
  const adminToken = generateToken(lc.TEST_USERS.admin);
  const operatorToken = generateToken(lc.TEST_USERS.operator);
  const viewerToken = generateToken(lc.TEST_USERS.viewer);
  const networkCode = lc.TEST_NETWORK.n1.code;
  const gatewayMac = lc.TEST_GATEWAY.g1.macAddress;
  const sensorMac = lc.TEST_SENSORS.s1.macAddress;

  describe("GET /networks/{networkCode}/measurements", () => {
    const url = `/api/v1/networks/${networkCode}/measurements`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve all measurements for the network when no sensorMacs filter is applied", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");
      });
    });
    it("should return 200 and retrieve measurements filtered by sensorMacs", async () => {
      const sensorMacs = [
        lc.TEST_SENSORS.s1.macAddress,
        lc.TEST_SENSORS.s2.macAddress,
      ];
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");
        expect([
          lc.TEST_SENSORS.s1.macAddress,
          lc.TEST_SENSORS.s2.macAddress,
        ]).toContain(measure.sensorMacAddress);
      });
    });
    it("should return 200 and retrieve measurements filtered by startDate and endDate", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";
      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");
      });
    });
    it("should return 200 and retrieve measurements filtered by sensorMacs and date range", async () => {
      const sensorMacs = [
        lc.TEST_SENSORS.s1.macAddress,
        lc.TEST_SENSORS.s2.macAddress,
      ];
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";
      const res = await request(app)
        .get(url)
        .query({ sensorMacs, startDate, endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");
        expect([
          lc.TEST_SENSORS.s1.macAddress,
          lc.TEST_SENSORS.s2.macAddress,
        ]).toContain(measure.sensorMacAddress);
      });
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 400 if startDate format is invalid", async () => {
      const startDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate format is invalid", async () => {
      const endDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if sensorMacs query parameter is malformed", async () => {
      const sensorMacs = { invalid: "format" };
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NOT_EXIST/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });

  describe("GET /networks/{networkCode}/stats", () => {
    const url = `/api/v1/networks/${networkCode}/stats`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve statistics for all sensors without filters", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
      });
    });
    it("should return 200 and retrieve statistics filtered by sensorMacs", async () => {
      const sensorMacs = [
        lc.TEST_SENSORS.s1.macAddress,
        lc.TEST_SENSORS.s2.macAddress,
      ];
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");
        expect([
          lc.TEST_SENSORS.s1.macAddress,
          lc.TEST_SENSORS.s2.macAddress,
        ]).toContain(measure.sensorMacAddress);

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
      });
    });
    it("should return 200 and retrieve statistics filtered by startDate and endDate", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";
      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
        expect(measure.stats).toHaveProperty("startDate");
        expect(measure.stats).toHaveProperty("endDate");
      });
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 400 if startDate format is invalid", async () => {
      const startDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate format is invalid", async () => {
      const endDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if sensorMacs query parameter is malformed", async () => {
      const sensorMacs = { invalid: "format" };
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NOT_EXIST/stats`)
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });

  describe("GET /networks/{networkCode}/outliers", () => {
    const url = `/api/v1/networks/${networkCode}/outliers`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve outlier measurements for all sensors without filters", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
      });
      const outliers = res.body[0];
      expect(outliers).toHaveProperty("measurements");
      expect(Array.isArray(outliers.measurements)).toBe(true);
      expect(outliers.measurements.length).toBeGreaterThan(0);
      outliers.measurements.forEach((m: any) => {
        expect(instanceOfMeasurement(m)).toBe(true);
        expect(m).toHaveProperty("createdAt");
        expect(m).toHaveProperty("value");
        expect(m).toHaveProperty("isOutlier", true);
      });
    });
    it("should return 200 and retrieve outlier measurements filtered by sensorMacs", async () => {
      const sensorMacs = [
        lc.TEST_SENSORS.s1.macAddress,
        lc.TEST_SENSORS.s2.macAddress,
      ];
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
        expect([
          lc.TEST_SENSORS.s1.macAddress,
          lc.TEST_SENSORS.s2.macAddress,
        ]).toContain(measure.sensorMacAddress);
      });

      const outliers = res.body[0];
      expect(outliers).toHaveProperty("measurements");
      expect(Array.isArray(outliers.measurements)).toBe(true);
      expect(outliers.measurements.length).toBeGreaterThan(0);
      expect(outliers.measurements.length).toBe(2);
      outliers.measurements.forEach((m: any) => {
        expect(instanceOfMeasurement(m)).toBe(true);
        expect(m).toHaveProperty("createdAt");
        expect(m).toHaveProperty("value");
        expect(m).toHaveProperty("isOutlier", true);
      });
    });
    it("should return 200 and retrieve outlier measurements filtered by startDate and endDate (200)", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";
      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((measure: any) => {
        expect(instanceOfMeasurements(measure)).toBe(true);
        expect(measure).toHaveProperty("sensorMacAddress");
        expect(typeof measure.sensorMacAddress).toBe("string");
        expect(measure.sensorMacAddress).not.toBe("");

        expect(measure).toHaveProperty("stats");
        expect(instanceOfStats(measure.stats)).toBe(true);
        expect(measure.stats).toHaveProperty("startDate");
        expect(measure.stats).toHaveProperty("endDate");
      });

      const outliers = res.body[0];
      // expect(outliers).not.toHaveProperty("measurements");
      expect(outliers).toHaveProperty("measurements", []);
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 400 if startDate format is invalid", async () => {
      const startDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate format is invalid", async () => {
      const endDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if sensorMacs query parameter is malformed", async () => {
      const sensorMacs = { invalid: "format" };
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NOT_EXIST/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });

  describe("POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 201 and create measurements for admin", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
        { createdAt: "2025-02-18T18:00:00+01:00", value: 2.3456 },
      ];

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      expect(res.status).toBe(201);
    });
    it("should return 201 and create measurements for operator", async () => {
      const measurements = [
        { createdAt: "2025-02-18T19:00:00+01:00", value: 3.1415 },
      ];

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(measurements);

      expect(res.status).toBe(201);
    });

    it("should return 401 if token is invalid", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
      ];

      const res = await request(app)
        .post(url)
        .set("Authorization", "Bearer invalid_token")
        .send(measurements);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
      expect(res.body).toHaveProperty("name", "UnauthorizedError");
    });

    it("should return 403 if user is viewer (not admin or operator)", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
      ];

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(measurements);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
      expect(res.body).toHaveProperty("name", "InsufficientRightsError");
    });

    it("should return 404 if network does not exist", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
      ];

      const res = await request(app)
        .post(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });
    it("should return 404 if gateway does not exist", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
      ];

      const res = await request(app)
        .post(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });
    it("should return 404 if sensor does not exist", async () => {
      const measurements = [
        { createdAt: "2025-02-18T17:00:00+01:00", value: 1.8567 },
      ];

      const res = await request(app)
        .post(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });

    it("should return 400 if request body is not an array", async () => {
      const invalidBody = {
        createdAt: "2025-02-18T17:00:00+01:00",
        value: 1.8567,
      };

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidBody);

      expectError400(res);
    });
    it("should return 400 if required fields are missing in any measurement", async () => {
      const invalidMeasurements = [{ value: 1.8567 }];

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidMeasurements);

      expectError400(res);
    });
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve measurements without filters", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress");
      expect(typeof measure.sensorMacAddress).toBe("string");
      expect(measure.sensorMacAddress).not.toBe("");
      expect(measure.sensorMacAddress).toBe(sensorMac);
    });
    it("should return 200 and retrieve measurements with startDate and endDate filters", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";

      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress");
      expect(typeof measure.sensorMacAddress).toBe("string");
      expect(measure.sensorMacAddress).not.toBe("");
      expect(measure.sensorMacAddress).toBe(sensorMac);
      expect(measure).toHaveProperty("measurements");
      expect(Array.isArray(measure.measurements)).toBe(true);
      expect(measure.measurements.length).toBe(5);
    });
    it("should return 200 and retrieve measurements as viewer", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress", sensorMac);
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
      expect(res.body).toHaveProperty("name", "UnauthorizedError");
    });

    it("should return 400 if startDate format is invalid", async () => {
      const startDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate format is invalid", async () => {
      const endDate = "invalid-date-format";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if sensorMacs query parameter is malformed", async () => {
      const sensorMacs = { invalid: "format" };
      const res = await request(app)
        .get(url)
        .query({ sensorMacs })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });
    it("should return 404 if gateway does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });
    it("should return 404 if sensor does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST/measurements`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
      expect(res.body).toHaveProperty("name", "NotFoundError");
    });
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/stats", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/stats`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve statistics without filters", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const stats = res.body;
      expect(instanceOfStats(stats)).toBe(true);
      expect(typeof stats.mean).toBe("number");
      expect(typeof stats.variance).toBe("number");
      expect(typeof stats.upperThreshold).toBe("number");
      expect(typeof stats.lowerThreshold).toBe("number");
    });
    it("should return 200 and retrieve statistics with startDate and endDate filters", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";

      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      const stats = res.body;
      expect(instanceOfStats(stats)).toBe(true);
      expect(stats).toHaveProperty("startDate");
      expect(stats).toHaveProperty("endDate");
      expect(typeof stats.mean).toBe("number");
      expect(typeof stats.variance).toBe("number");
      expect(typeof stats.upperThreshold).toBe("number");
      expect(typeof stats.lowerThreshold).toBe("number");
    });
    it("should return 200 and retrieve statistics as viewer", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      const stats = res.body;
      expect(instanceOfStats(stats)).toBe(true);
      expect(typeof stats.mean).toBe("number");
      expect(typeof stats.variance).toBe("number");
      expect(typeof stats.upperThreshold).toBe("number");
      expect(typeof stats.lowerThreshold).toBe("number");
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
      expect(res.body).toHaveProperty("name", "UnauthorizedError");
    });

    it("should return 400 if startDate is invalid format", async () => {
      const startDate = "invalid - date";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate is invalid format", async () => {
      const endDate = "invalid - date";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}/stats`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}/stats`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if sensor does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST/stats`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/outliers", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withMeasurement: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 and retrieve outlier measurements without filters", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress", sensorMac);
      expect(measure).toHaveProperty("stats");
      expect(instanceOfStats(measure.stats)).toBe(true);
      expect(measure).toHaveProperty("measurements");
      expect(Array.isArray(measure.measurements)).toBe(true);
      expect(measure.measurements.length).toBeGreaterThan(0);
      expect(measure.measurements.length).toBe(2);
      measure.measurements.forEach((m: any) => {
        expect(instanceOfMeasurement(m)).toBe(true);
        expect(m).toHaveProperty("createdAt");
        expect(m).toHaveProperty("value");
        expect(m).toHaveProperty("isOutlier", true);
      });
    });
    it("should return 200 and retrieve outlier measurements with startDate and endDate filters", async () => {
      const startDate = "2025-02-18T16:00:00+01:00";
      const endDate = "2025-02-18T18:00:00+01:00";

      const res = await request(app)
        .get(url)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress", sensorMac);
      expect(measure).toHaveProperty("stats");
      expect(instanceOfStats(measure.stats)).toBe(true);
      expect(measure.stats).toHaveProperty(
        "startDate",
        "2025-02-18T15:00:00.000Z"
      );
      expect(measure.stats).toHaveProperty(
        "endDate",
        "2025-02-18T17:00:00.000Z"
      );
      // expect(measure).not.toHaveProperty("measurements");
      expect(measure).toHaveProperty("measurements", []);
    });
    it("should return 200 and retrieve outlier measurements as viewer", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      const measure = res.body;
      expect(instanceOfMeasurements(measure)).toBe(true);
      expect(measure).toHaveProperty("sensorMacAddress", sensorMac);
      expect(measure).toHaveProperty("stats");
      expect(instanceOfStats(measure.stats)).toBe(true);
      expect(measure).toHaveProperty("measurements");
      expect(Array.isArray(measure.measurements)).toBe(true);
      expect(measure.measurements.length).toBeGreaterThan(0);
      expect(measure.measurements.length).toBe(2);
      measure.measurements.forEach((m: any) => {
        expect(instanceOfMeasurement(m)).toBe(true);
        expect(m).toHaveProperty("createdAt");
        expect(m).toHaveProperty("value");
        expect(m).toHaveProperty("isOutlier", true);
      });
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 400 if startDate is invalid format", async () => {
      const startDate = "invalid - date";
      const res = await request(app)
        .get(url)
        .query({ startDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });
    it("should return 400 if endDate is invalid format", async () => {
      const endDate = "invalid - date";
      const res = await request(app)
        .get(url)
        .query({ endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expectError400(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}/outliers`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if sensor does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST/outliers`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });
});
