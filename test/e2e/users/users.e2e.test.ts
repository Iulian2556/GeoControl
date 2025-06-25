import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("GET /users (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("get all users", async () => {
    const res = await request(app)
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(3);

    const usernames = res.body.map((u: any) => u.username).sort();
    const types = res.body.map((u: any) => u.type).sort();

    expect(usernames).toEqual(["admin", "operator", "viewer"]);
    expect(types).toEqual(["admin", "operator", "viewer"]);
  });
});

describe("E2E User Management", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const newUser = {
    username: "e2e_test_user",
    password: "password123",
    type: "viewer",
  };

  const userToDelete = {
    username: "e2e_to_delete",
    password: "deletepassword",
    type: "viewer",
  };

  const conflictUser = {
    username: "e2e_conflict",
    password: "conflictpassword",
    type: "operator",
  };

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);

    await request(app)
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(userToDelete);

    await request(app)
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(conflictUser);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("User Lifecycle (Admin)", () => {
    beforeEach(async () => {
      await request(app)
        .delete(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .catch(() => {});
    });

    it("should create, retrieve, and delete a new user", async () => {
      // Crea un user
      const createRes = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newUser);
      expect(createRes.status).toBe(201);

      // GET user specifico con username
      const getSpecificRes = await request(app)
        .get(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getSpecificRes.status).toBe(200);
      expect(getSpecificRes.body.username).toBe(newUser.username);
      expect(getSpecificRes.body.type).toBe(newUser.type);
      expect(getSpecificRes.body).not.toHaveProperty("password"); // Password should not be returned

      // GET tutti
      const getAllRes = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getAllRes.status).toBe(200);
      expect(Array.isArray(getAllRes.body)).toBe(true);
      expect(
        getAllRes.body.some((user: any) => user.username === newUser.username)
      ).toBe(true);

      // DELETE
      const deleteRes = await request(app)
        .delete(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(204);

      // GET per verificare il DELETE
      await request(app)
        .get(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(404);

      // GET tutti per verificare il DELETE
      const getAllAfterDeleteRes = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(getAllAfterDeleteRes.status).toBe(200);
      expect(
        getAllAfterDeleteRes.body.some(
          (user: any) => user.username === newUser.username
        )
      ).toBe(false);
    });
  });

  describe("User Permissions", () => {
    it("should allow Admin to retrieve all users", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return 403 Forbidden for Operator trying to retrieve all users", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 403 Forbidden for Viewer trying to retrieve all users", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 401 Unauthorized for unauthenticated access to GET /users", async () => {
      const res = await request(app).get("/api/v1/users");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
    });

    it("should allow Admin to retrieve a specific user", async () => {
      const res = await request(app)
        .get(`/api/v1/users/${TEST_USERS.admin.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.username).toBe(TEST_USERS.admin.username);
    });

    it("should return 403 Forbidden for Operator trying to retrieve a specific user", async () => {
      const res = await request(app)
        .get(`/api/v1/users/${TEST_USERS.admin.username}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 403 Forbidden for Viewer trying to retrieve a specific user", async () => {
      const res = await request(app)
        .get(`/api/v1/users/${TEST_USERS.admin.username}`)
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 401 Unauthorized for unauthenticated access to GET /users/:userName", async () => {
      const res = await request(app).get(
        `/api/v1/users/${TEST_USERS.admin.username}`
      );
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
    });

    it("should allow Admin to create a user", async () => {
      const tempUser = {
        username: "e2e_temp_create",
        password: "temp_pass",
        type: "viewer",
      };
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(tempUser);
      expect(res.status).toBe(201);
      await request(app)
        .delete(`/api/v1/users/${tempUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
    });

    it("should return 403 Forbidden for Operator trying to create a user", async () => {
      const tempUser = {
        username: "e2e_temp_op_create",
        password: "temp_pass",
        type: "viewer",
      };
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(tempUser);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 403 Forbidden for Viewer trying to create a user", async () => {
      const tempUser = {
        username: "e2e_temp_view_create",
        password: "temp_pass",
        type: "viewer",
      };
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(tempUser);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 401 Unauthorized for unauthenticated access to POST /users", async () => {
      const tempUser = {
        username: "e2e_temp_unauth_create",
        password: "temp",
        type: "viewer",
      };
      const res = await request(app).post("/api/v1/users").send(tempUser);
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
    });

    it("should allow Admin to delete a user", async () => {
      //  User temponaeo
      const tempUser = {
        username: "e2e_temp_delete",
        password: "temp_pass",
        type: "viewer",
      };
      await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(tempUser);

      const res = await request(app)
        .delete(`/api/v1/users/${tempUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(204);
    });

    it("should return 403 Forbidden for Operator trying to delete a user", async () => {
      const res = await request(app)
        .delete(`/api/v1/users/${userToDelete.username}`)
        .set("Authorization", `Bearer ${operatorToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 403 Forbidden for Viewer trying to delete a user", async () => {
      const res = await request(app)
        .delete(`/api/v1/users/${userToDelete.username}`) // User creato in beforeAll
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("code", 403);
    });

    it("should return 401 Unauthorized for unauthenticated access to DELETE /users/:userName", async () => {
      const res = await request(app).delete(
        `/api/v1/users/${userToDelete.username}`
      ); // User creato in beforeAll
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("code", 401);
    });
  });

  describe("User Error Handling (Admin)", () => {
    it("should return 400 Bad Request when creating user with invalid data (missing username)", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ password: "nopassword", type: "viewer" });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("code", 400);
    });

    it("should return 400 Bad Request when creating user with invalid data (missing password)", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ username: "nopassworduser", type: "viewer" });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("code", 400);
    });

    it("should return 400 Bad Request when creating user with invalid data (invalid type)", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          username: "invalidtypeuser",
          password: "password",
          type: "invalid",
        });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("code", 400);
    });

    it("should return 409 Conflict when creating a user with a duplicate username", async () => {
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(conflictUser); // User creato in beforeAll
      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty("code", 409);
    });

    it("should return 404 Not Found when retrieving a non-existent user", async () => {
      const res = await request(app)
        .get("/api/v1/users/non_existent_user_12345")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
    });

    it("should return 404 Not Found when deleting a non-existent user", async () => {
      const res = await request(app)
        .delete("/api/v1/users/non_existent_user_12345")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("code", 404);
    });
  });
});
