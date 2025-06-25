import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import * as lc from "@test/e2e/lifecycle";
import { instanceOfSensor } from "@dto/Sensor";
import {
  expectError400,
  expectError401,
  expectError403,
  expectError404,
  expectError409,
} from "@test/e2e/e2e_utils";

describe("Sensors API E2E Tests", () => {
  const adminToken = generateToken(lc.TEST_USERS.admin);
  const operatorToken = generateToken(lc.TEST_USERS.operator);
  const viewerToken = generateToken(lc.TEST_USERS.viewer);
  const networkCode = lc.TEST_NETWORK.n1.code;
  const gatewayMac = lc.TEST_GATEWAY.g1.macAddress;
  const sensorMac = lc.TEST_SENSORS.s1.macAddress;

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withSensor: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 with the correct sensor structure according to schema", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);

      expect(res.body.length).toBeGreaterThan(0);

      res.body.forEach((sensor: any) => {
        expect(instanceOfSensor(sensor)).toBe(true);
        expect(sensor).toHaveProperty("macAddress");
        expect(typeof sensor.macAddress).toBe("string");
        expect(sensor.macAddress).not.toBe("");
        // Optional checks for other fields
        expect(sensor).toHaveProperty("name");
        expect(sensor).toHaveProperty("description");
        expect(sensor).toHaveProperty("variable");
        expect(sensor).toHaveProperty("unit");
      });
    });
    it("should return 200 and an array of sensors for any authenticated user", async () => {
      for (const token of [adminToken, operatorToken, viewerToken]) {
        const res = await request(app)
          .get(url)
          .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);

        expect(res.body.length).toBeGreaterThanOrEqual(1);
        res.body.forEach((sensor: any) => {
          expect(instanceOfSensor(sensor)).toBe(true);
          expect(sensor).toHaveProperty("macAddress");
        });
      }
    });
    it("should return 200 and empty array if gateway has no sensors", async () => {
      const empty_gateway = lc.TEST_GATEWAY.g2.macAddress;
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${empty_gateway}/sensors`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer invalid_token`);
      expectError401(res);
    });

    it("should return 404 if network not found", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/notfound/gateways/${gatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);
      expectError404(res);
    });
    it("should return 404 if gateway not found", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/notfound/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);
      expectError404(res);
    });
    it("should return 404 if network and gateway not found", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/notfound/gateways/notfound/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);
      expectError404(res);
    });
    it("should return 404 if network and gateway not found", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${lc.TEST_NETWORK.n2}/gateways/${gatewayMac}/sensors`
        )
        .set("Authorization", `Bearer ${adminToken}`);
      expectError404(res);
    });
  });

  describe("POST /networks/{networkCode}/gateways/{gatewayMac}/sensors", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withGateway: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 201 and create a new sensor for admin", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:66",
        name: "TH03",
        description: "External thermometer",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(201);
    });
    it("should return 201 and create a new sensor for operator", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:77",
        name: "TH04",
        description: "Internal thermometer",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(newSensor);

      expect(res.status).toBe(201);
    });

    it("should return 401 if token is invalid", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:99",
        name: "TH06",
        description: "Internal hygrometer",
        variable: "humidity",
        unit: "%",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", "Bearer invalid_token")
        .send(newSensor);

      expectError401(res);
    });

    it("should return 403 if user is viewer (not admin or operator)", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:AA",
        name: "TH07",
        description: "External barometer",
        variable: "pressure",
        unit: "hPa",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(newSensor);

      expectError403(res);
    });

    it("should return 404 if network does not exist", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:BB",
        name: "TH08",
        description: "Internal barometer",
        variable: "pressure",
        unit: "hPa",
      };
      const res = await request(app)
        .post(`/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:CC",
        name: "TH09",
        description: "External anemometer",
        variable: "wind",
        unit: "m/s",
      };
      const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expectError404(res);
    });

    it("should return 400 if macAddress is missing", async () => {
      const newSensor = {
        name: "TH10",
        description: "Internal anemometer",
        variable: "wind",
        unit: "m/s",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expectError400(res);
    });
    it("should return 400 if macAddress is empty", async () => {
      const newSensor = {
        macAddress: "",
        name: "TH11",
        description: "External rain gauge",
        variable: "rain",
        unit: "mm",
      };
      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expectError400(res);
    });

    it("should return 409 if sensor mac address already exists", async () => {
      const newSensor = {
        macAddress: "00:11:22:33:44:DD",
        name: "TH12",
        description: "Internal rain gauge",
        variable: "rain",
        unit: "mm",
      };
      await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      const res = await request(app)
        .post(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expectError409(res);
    });
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withSensor: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 200 with the correct sensor structure according to schema", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const sensor = res.body;
      expect(instanceOfSensor(sensor)).toBe(true);
      expect(sensor).toHaveProperty("macAddress");
      expect(typeof sensor.macAddress).toBe("string");
      expect(sensor.macAddress).not.toBe("");
      expect(sensor.macAddress).toBe(sensorMac);
      // Optional checks for other fields
      expect(sensor).toHaveProperty("name");
      expect(sensor).toHaveProperty("description");
      expect(sensor).toHaveProperty("variable");
      expect(sensor).toHaveProperty("unit");
    });
    it("should return 200 and retrieve a specific sensor for any authenticated user", async () => {
      for (const token of [adminToken, operatorToken, viewerToken]) {
        const res = await request(app)
          .get(url)
          .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        const sensor = res.body;
        expect(instanceOfSensor(sensor)).toBe(true);
        expect(sensor).toHaveProperty("macAddress");
        expect(typeof sensor.macAddress).toBe("string");
        expect(sensor.macAddress).not.toBe("");
        expect(sensor.macAddress).toBe(sensorMac);
      }
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .get(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if sensor does not exist", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if network and gateway not found", async () => {
      const res = await request(app)
        .get(
          `/api/v1/networks/${networkCode}/gateways/${lc.TEST_GATEWAY.g2.macAddress}/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`);
      expectError404(res);
    });
  });

  describe("PATCH /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`;

    beforeEach(async () => {
      await lc.beforeAllE2e({ withSensor: true });
    });

    afterEach(async () => {
      await lc.afterAllE2e();
    });

    it("should return 204 and update a sensor for admin", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });
    it("should return 204 and update a sensor for operator", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name 2",
        description: "Updated Description 2",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it("should return 401 if token is invalid", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", "Bearer invalid_token")
        .send(updateData);

      expectError401(res);
    });

    it("should return 403 if user is viewer (not admin or operator)", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(updateData);

      expectError403(res);
    });

    it("should return 404 if network does not exist", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError404(res);
    });
    it("should return 404 if sensor does not exist", async () => {
      const updateData = {
        macAddress: "4F:72:D2:6B:3B:27",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST`
        )
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError404(res);
    });

    it("should return 400 if body is missing", async () => {
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});

      expectError400(res);
    });
    it("should return 400 if macAddress is missing", async () => {
      const updateData = {
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError400(res);
    });
    it("should return 400 if macAddress is empty", async () => {
      const updateData = {
        macAddress: "",
        name: "Updated Name",
        description: "Updated Description",
        variable: "temperature",
        unit: "C",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError400(res);
    });

    it("should return 409 if sensor mac address already exists", async () => {
      const updateData = {
        macAddress: lc.TEST_SENSORS.s2.macAddress,
        name: "Updated Name",
        description: "Updated Description",
        variable: "rain",
        unit: "mm",
      };
      const res = await request(app)
        .patch(url)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expectError409(res);
    });
  });

  describe("DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    const url = `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`;

    beforeAll(async () => {
      await lc.beforeAllE2e({ withSensor: true });
    });

    afterAll(async () => {
      await lc.afterAllE2e();
    });

    it("should return 204 and delete a sensor for admin", async () => {
      const res = await request(app)
        .delete(url)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });
    it("should return 204 and delete a sensor for operator", async () => {
      const res = await request(app)
        .delete(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${lc.TEST_SENSORS.s2.macAddress}`
        )
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it("should return 401 if token is invalid", async () => {
      const res = await request(app)
        .delete(url)
        .set("Authorization", "Bearer invalid_token");

      expectError401(res);
    });

    it("should return 403 if user is viewer (not admin or operator)", async () => {
      const res = await request(app)
        .delete(url)
        .set("Authorization", `Bearer ${viewerToken}`);

      expectError403(res);
    });

    it("should return 404 if network does not exist", async () => {
      const res = await request(app)
        .delete(
          `/api/v1/networks/NOT_EXIST/gateways/${gatewayMac}/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if gateway does not exist", async () => {
      const res = await request(app)
        .delete(
          `/api/v1/networks/${networkCode}/gateways/NOT_EXIST/sensors/${sensorMac}`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
    it("should return 404 if sensor does not exist", async () => {
      const res = await request(app)
        .delete(
          `/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOT_EXIST`
        )
        .set("Authorization", `Bearer ${adminToken}`);

      expectError404(res);
    });
  });
});
