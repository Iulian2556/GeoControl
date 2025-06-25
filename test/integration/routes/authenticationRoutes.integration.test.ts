import request from "supertest";
import { app } from "@app";
import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import * as authService from "@services/authService";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@repositories/UserRepository");
jest.mock("@services/authService");

describe("POST /auth", () => {
  const validUser = {
    username: "admin",
    password: "securepass",
    type: "admin"
  };

  const userFromDb = {
    username: "admin",
    password: "securepass",
    type: UserType.Admin
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return 200 when credentials are valid", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue(userFromDb)
    }));

    (authService.generateToken as jest.Mock).mockReturnValue("mocked-token");

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ token: "mocked-token" });
  });

  it("should return 400 for invalid input data", async () => {
    const res = await request(app).post("/api/v1/auth").send({});

    expect(res.status).toBe(400);
  });

  it("should return 401 for invalid password", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue({
        ...userFromDb,
        password: "wrongpass"
      })
    }));

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Invalid password/i);
  });

  it("should return 404 if user is not found", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockRejectedValue(
        new NotFoundError("User not found")
      )
    }));

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/User not found/i);
  });

  it("should return 500 for internal server error", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockRejectedValue(new Error("Boom"))
    }));

    const res = await request(app).post("/api/v1/auth").send(validUser);

    expect(res.status).toBe(500);
    expect(res.body.message).toMatch(/Boom/i);
  });
});
