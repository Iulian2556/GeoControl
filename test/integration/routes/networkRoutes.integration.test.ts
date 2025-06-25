import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/networkController");

describe("NetworkRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET /networks - should return all networks", async () => {
    const mockNetworks = [{ code: networkCode, name: "Test Network", description: "Test" }];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockNetworks);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
  });

  it("POST /networks - should create a network", async () => {
    const newNetwork = { code: networkCode, name: "New Network", description: "Test" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send(newNetwork);

    expect(res.status).toBe(201);
    expect(networkController.createNetwork).toHaveBeenCalledWith(expect.objectContaining(newNetwork));
  });

  it("GET /networks/:networkCode - should return a network", async () => {
    const network = { code: networkCode, name: "Network X", description: "Desc" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockResolvedValue(network);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.code).toBe(networkCode);
  });

  it("PATCH /networks/:networkCode - should update a network", async () => {
    const update = { code: networkCode, name: "Updated", description: "Updated desc" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token)
      .send(update);

    expect(res.status).toBe(204);
  });

  it("DELETE /networks/:networkCode - should delete a network", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token);

    expect(res.status).toBe(204);
  });

  it("should return 401 if token is invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
  });

  it("should return 403 if user has insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({ code: "NET02", name: "Test", description: "Test" });

    expect(res.status).toBe(403);
  });

  it("should return 404 if network not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .get(`/api/v1/networks/UNKNOWN`)
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });


    it("POST /networks - should return 400 for invalid input", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({}); // manca il campo 'code'

    expect(res.status).toBe(400);
  });

  it("POST /networks - should return 409 if network code already exists", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.createNetwork as jest.Mock).mockImplementation(() => {
      const err = new Error("Conflict");
      (err as any).status = 409;
      throw err;
    });

    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", token)
      .send({ code: networkCode, name: "Duplicate", description: "Test" });

    expect(res.status).toBe(409);
  });

  it("GET /networks - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("GET /networks/:networkCode - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getNetwork as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });

  it("PATCH /networks/:networkCode - should return 400 for empty code", async () => {
  (authService.processToken as jest.Mock).mockResolvedValue(undefined);

  const res = await request(app)
    .patch(`/api/v1/networks/${networkCode}`)
    .set("Authorization", token)
    .send({ code: "" }); // code vuoto

  expect(res.status).toBe(400);
});


  //Issue input vuoto
  it("PATCH /networks/:networkCode - should return 204 for total empty input", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token)
      .send({}); // input mancante

    expect(res.status).toBe(204);
  });

  it("PATCH /networks/:networkCode - should return 404 if network not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token)
      .send({ code: networkCode, name: "Updated", description: "Updated" });

    expect(res.status).toBe(404);
  });

  it("PATCH /networks/:networkCode - should return 409 if code already in use", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
      const err = new Error("Conflict");
      (err as any).status = 409;
      throw err;
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token)
      .send({ code: "DUPLICATE", name: "Updated", description: "Updated" });

    expect(res.status).toBe(409);
  });

  it("PATCH /networks/:networkCode - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token)
      .send({ code: networkCode, name: "Updated", description: "Updated" });

    expect(res.status).toBe(500);
  });

  it("DELETE /networks/:networkCode - should return 404 if network not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
      const err = new Error("Not found");
      (err as any).status = 404;
      throw err;
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token);

    expect(res.status).toBe(404);
  });

  it("DELETE /networks/:networkCode - should return 500 on internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
      throw new Error("Internal error");
    });

    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}`)
      .set("Authorization", token);

    expect(res.status).toBe(500);
  });



});
