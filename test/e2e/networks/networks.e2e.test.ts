import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("E2E Network Management", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const testNetworkCode = "E2ENET01";
  const updatedNetworkCode = "E2ENET01UPDATED";
  const conflictNetworkCode = "CONFLICTNET";

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
    // Cleanup
    await request(app).delete(`/api/v1/networks/${testNetworkCode}`).set("Authorization", `Bearer ${adminToken}`).catch(() => {});
    await request(app).delete(`/api/v1/networks/${updatedNetworkCode}`).set("Authorization", `Bearer ${adminToken}`).catch(() => {});
    await request(app).delete(`/api/v1/networks/${conflictNetworkCode}`).set("Authorization", `Bearer ${adminToken}`).catch(() => {});
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("Network Lifecycle (Admin/Operator)", () => {
    beforeEach(async () => {
      await request(app).delete(`/api/v1/networks/${testNetworkCode}`).set("Authorization", `Bearer ${adminToken}`).catch(() => {});
      await request(app).delete(`/api/v1/networks/${updatedNetworkCode}`).set("Authorization", `Bearer ${adminToken}`).catch(() => {});
    });

    it("should create, retrieve, update (including code), and delete a network", async () => {
      // Create
      const createRes = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${operatorToken}`)
        .send({
          code: testNetworkCode,
          name: "E2E Test Network",
          description: "Network for E2E testing",
        });
      expect(createRes.status).toBe(201);

      // GET all
      const getAllRes = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(getAllRes.status).toBe(200);
      expect(getAllRes.body.some((net: any) => net.code === testNetworkCode)).toBe(true);

      // GET specific
      const getSpecificRes = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(getSpecificRes.status).toBe(200);
      expect(getSpecificRes.body.code).toBe(testNetworkCode);

      // Update (cambiando anche il code)
      const updateRes = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send({
          code: updatedNetworkCode,
          name: "Updated E2E Test Network",
          description: "Updated description",
        });
      expect(updateRes.status).toBe(204);

      // GET con nuovo code
      const getUpdatedRes = await request(app)
        .get(`/api/v1/networks/${updatedNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(getUpdatedRes.status).toBe(200);
      expect(getUpdatedRes.body.code).toBe(updatedNetworkCode);

      // GET con code vecchio (dovrebbe fallire)
      const getOldRes = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(getOldRes.status).toBe(404);

      // Delete
      const deleteRes = await request(app)
        .delete(`/api/v1/networks/${updatedNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(deleteRes.status).toBe(204);

      // Verifica Delete
      const getDeletedRes = await request(app)
        .get(`/api/v1/networks/${updatedNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(getDeletedRes.status).toBe(404);
    });
  });

  describe("Network Error Handling", () => {
    beforeAll(async () => {
      await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: conflictNetworkCode, name: "Conflict", description: "desc" });
    });

    afterAll(async () => {
      await request(app)
        .delete(`/api/v1/networks/${conflictNetworkCode}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .catch(() => {});
    });

    it("should return 400 Bad Request when creating network with missing code", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Invalid", description: "desc" });
      expect(res.status).toBe(400);
    });

    it("should return 409 Conflict when creating a network with a duplicate code", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: conflictNetworkCode, name: "Duplicate", description: "desc" });
      expect(res.status).toBe(409);
    });

    it("should return 404 Not Found when retrieving a non-existent network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/NOTFOUND")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it("should return 404 Not Found when updating a non-existent network", async () => {
      const res = await request(app)
        .patch("/api/v1/networks/NOTFOUND")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: "NOTFOUND", name: "Attempted Update", description: "desc" });
      expect(res.status).toBe(404);
    });

    it("should return 409 Conflict when updating a network's code to an existing code", async () => {
      // Crea una rete temporanea
      await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: "TOBEUPDATED", name: "Will Conflict", description: "desc" });

      const res = await request(app)
        .patch("/api/v1/networks/TOBEUPDATED")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: conflictNetworkCode, name: "Attempted Conflict Update", description: "desc" });
      expect(res.status).toBe(409);

      // Cleanup
      await request(app)
        .delete("/api/v1/networks/TO_BE_UPDATED")
        .set("Authorization", `Bearer ${adminToken}`)
        .catch(() => {});
    });

    it("should return 404 Not Found when deleting a non-existent network", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/NOTFOUND")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe("Network Permissions", () => {
    beforeAll(async () => {
      await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ code: "VIEWERNET", name: "Viewer Accessible", description: "desc" });
    });

    afterAll(async () => {
      await request(app)
        .delete(`/api/v1/networks/VIEWERNET`)
        .set("Authorization", `Bearer ${adminToken}`)
        .catch(() => {});
    });

    it("should allow Viewer to retrieve all networks", async () => {
      const res = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.some((net: any) => net.code === "VIEWERNET")).toBe(true);
    });

    it("should allow Viewer to retrieve a specific network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/VIEWERNET")
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe("VIEWERNET");
    });

    it("should return 403 Forbidden when Viewer tries to create a network", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ code: "BLOCKEDNET", name: "Should Fail", description: "desc" });
      expect(res.status).toBe(403);
    });

    it("should return 403 Forbidden when Viewer tries to update a network", async () => {
      const res = await request(app)
        .patch("/api/v1/networks/VIEWERNET")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ name: "Attempted Update", description: "desc" });
      expect(res.status).toBe(403);
    });

    it("should return 403 Forbidden when Viewer tries to delete a network", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/VIEWERNET")
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
    });

    it("should return 401 Unauthorized for unauthenticated access to GET /networks", async () => {
      const res = await request(app).get("/api/v1/networks");
      expect(res.status).toBe(401);
    });

    it("should return 401 Unauthorized for unauthenticated access to POST /networks", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .send({ code: "UNAUTHNET", name: "Should Fail", description: "desc" });
      expect(res.status).toBe(401);
    });

    it("should return 401 Unauthorized for unauthenticated access to PATCH /networks/:code", async () => {
      const res = await request(app)
        .patch("/api/v1/networks/ANYNET")
        .send({ name: "Attempted Update", description: "desc" });
      expect(res.status).toBe(401);
    });

    it("should return 401 Unauthorized for unauthenticated access to DELETE /networks/:code", async () => {
      const res = await request(app).delete("/api/v1/networks/ANYNET");
      expect(res.status).toBe(401);
    });
  });
});