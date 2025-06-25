import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");

describe("GatewayRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET /networks/:networkCode/gateways - should return all gateways", async () => {
    const mockGateways: GatewayDTO[] = [
      {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Gateway 1",
        description: "Test gateway"
      }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue(mockGateways);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockGateways);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
    expect(gatewayController.getAllGateways).toHaveBeenCalledWith(networkCode);
  });

  it("POST /networks/:networkCode/gateways - should create a gateway", async () => {
    const newGateway = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "New Gateway",
        description: "Test Gateway",
        sensors: undefined
    };


    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send(newGateway);

    expect(res.status).toBe(201);
    expect(gatewayController.createGateway).toHaveBeenCalledWith(networkCode, newGateway);
  });

  it("GET /networks/:networkCode/gateways/:gatewayMac - should return a gateway", async () => {
    const gateway = {
      macAddress: gatewayMac,
      name: "Gateway X",
      description: "Description",
      network: { code: networkCode }
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockResolvedValue(gateway);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(gatewayMac);
  });

  it("PATCH /networks/:networkCode/gateways/:gatewayMac - should update gateway", async () => {
    const update = {
      macAddress: gatewayMac,
      name: "Updated Gateway",
      description: "Updated desc",
      network: { code: networkCode }
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token)
      .send(update);

    expect(res.status).toBe(204);
  });

  it("DELETE /networks/:networkCode/gateways/:gatewayMac - should delete gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(204);
    expect(gatewayController.deleteGateway).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("should return 401 if token invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("should return 403 if user has insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", token)
        .send({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Gateway Test",
        description: "Test description"
        });

    expect(res.status).toBe(403);
  });


  it("should handle errors in GET /networks/:networkCode/gateways", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockImplementation(() => {
      throw new Error("Generic error");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("message");
  });
  it("should handle errors in POST /networks/:networkCode/gateways", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockImplementation(() => {
      throw new Error("Generic error");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Gateway Test",
        description: "desc"
      });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("message");
  });

  it("should handle errors in GET /networks/:networkCode/gateways/:gatewayMac", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockImplementation(() => {
      throw new Error("Generic error");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("message");
  });

  it("should handle errors in PATCH /networks/:networkCode/gateways/:gatewayMac", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
      throw new Error("Generic error");
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token)
      .send({
        macAddress: gatewayMac,
        name: "Gateway Test",
        description: "desc"
      });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("message");
  });

  it("should handle errors in DELETE /networks/:networkCode/gateways/:gatewayMac", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
      throw new Error("Generic error");
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("message");
  });
});
