import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType"; 

import { User } from "@dto/User"; 

import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("UserRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("GET /api/v1/users - should get all users successfully", async () => {
    const mockUsersResponse: User[] = [
      { username: "admin", type: UserType.Admin, password: undefined }, // Aggiunto password: undefined, rimosso name
      { username: "viewer", type: UserType.Viewer, password: undefined } // Aggiunto password: undefined, rimosso name
    ];

    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    (userController.getAllUsers as jest.Mock).mockResolvedValue([
        { username: "admin", type: UserType.Admin }, // Controller potrebbe restituire oggetti senza password
        { username: "viewer", type: UserType.Viewer }
    ]);


    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUsersResponse);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);
    expect(userController.getAllUsers).toHaveBeenCalled();
  });

  it("GET /api/v1/users - should return 401 UnauthorizedError for invalid token", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("GET /api/v1/users - should return 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  const newUserPayload: Partial<User> = { 
    username: "newUser",
    password: "securePassword123", 
    type: UserType.Viewer
  };

  it("POST /api/v1/users - should create a new user and return 201", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    (userController.createUser as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", token)
      .send(newUserPayload);

    expect(response.status).toBe(201); 
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);

    expect(userController.createUser).toHaveBeenCalledWith(expect.objectContaining({
        username: newUserPayload.username,
        password: newUserPayload.password,
        type: newUserPayload.type
    }));
  });

  it("POST /api/v1/users - should return 401 UnauthorizedError when token is invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token");
    });

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", "Bearer invalid")
      .send(newUserPayload);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.createUser).not.toHaveBeenCalled();
  });

  it("POST /api/v1/users - should return 403 InsufficientRightsError when user is not Admin", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", token)
      .send(newUserPayload);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.createUser).not.toHaveBeenCalled();
  });

  it("POST /api/v1/users - should return 500 if createUser controller throws an error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    const controllerErrorMessage = "Errore durante la creazione dell'utente nel DB";
    (userController.createUser as jest.Mock).mockImplementation(async () => {
      throw new Error(controllerErrorMessage);
    });

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", token)
      .send(newUserPayload);

    expect(response.status).toBe(500);
    if (response.body && response.body.message) {
        expect(response.body.message).toBe(controllerErrorMessage);
    }
    expect(userController.createUser).toHaveBeenCalledWith(expect.objectContaining({
        username: newUserPayload.username,
        password: newUserPayload.password,
        type: newUserPayload.type
    }));
  });


  // --- Test per GET /api/v1/users/:userName 
  const targetGetUsername = "testUser";
  const mockUserToGetResponse: User = { 
    username: targetGetUsername,
    type: UserType.Viewer,
    password: undefined 
  };

  it("GET /api/v1/users/:userName - should get a user by username and return 200", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    (userController.getUser as jest.Mock).mockResolvedValue({
        username: targetGetUsername,
        type: UserType.Viewer
    });

    const response = await request(app)
      .get(`/api/v1/users/${targetGetUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUserToGetResponse);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);
    expect(userController.getUser).toHaveBeenCalledWith(targetGetUsername);
  });

  it("GET /api/v1/users/:userName - should return 401 UnauthorizedError when token is invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token");
    });

    const response = await request(app)
      .get(`/api/v1/users/${targetGetUsername}`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.getUser).not.toHaveBeenCalled();
  });

  it("GET /api/v1/users/:userName - should return 403 InsufficientRightsError when user is not Admin", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .get(`/api/v1/users/${targetGetUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.getUser).not.toHaveBeenCalled();
  });

  it("GET /api/v1/users/:userName - should return 500 if getUser controller throws an error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    const controllerErrorMessage = "Utente non trovato o errore DB";
    (userController.getUser as jest.Mock).mockImplementation(async () => {
      throw new Error(controllerErrorMessage);
    });

    const response = await request(app)
      .get(`/api/v1/users/${targetGetUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(500);
    if (response.body && response.body.message) {
        expect(response.body.message).toBe(controllerErrorMessage);
    }
    expect(userController.getUser).toHaveBeenCalledWith(targetGetUsername);
  });

  // --- Test x DELETE /api/v1/users/:userName 
  const targetDeleteUsername = "userToDelete";

  it("DELETE /api/v1/users/:userName - should delete a user by username and return 204", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    (userController.deleteUser as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete(`/api/v1/users/${targetDeleteUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);
    expect(userController.deleteUser).toHaveBeenCalledWith(targetDeleteUsername);
  });

  it("DELETE /api/v1/users/:userName - should return 401 UnauthorizedError when token is invalid", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token");
    });

    const response = await request(app)
      .delete(`/api/v1/users/${targetDeleteUsername}`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.deleteUser).not.toHaveBeenCalled();
  });

  it("DELETE /api/v1/users/:userName - should return 403 InsufficientRightsError when user is not Admin", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .delete(`/api/v1/users/${targetDeleteUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.deleteUser).not.toHaveBeenCalled();
  });

  it("DELETE /api/v1/users/:userName - should return 500 if deleteUser controller throws an error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue({ username: "testadmin", type: UserType.Admin });
    const controllerErrorMessage = "Errore durante l'eliminazione dell'utente";
    (userController.deleteUser as jest.Mock).mockImplementation(async () => {
      throw new Error(controllerErrorMessage);
    });

    const response = await request(app)
      .delete(`/api/v1/users/${targetDeleteUsername}`)
      .set("Authorization", token);

    expect(response.status).toBe(500);
    if (response.body && response.body.message) {
        expect(response.body.message).toBe(controllerErrorMessage);
    }
    expect(userController.deleteUser).toHaveBeenCalledWith(targetDeleteUsername);
  });
  it("get all users: calls next(error) on unexpected error", async () => {
    const mockError = new Error("Unexpected error");
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockRejectedValue(mockError);

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);
      
    expect(response.status).toBe(500);
    expect(response.body.message).toMatch(/Unexpected error/);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getAllUsers).toHaveBeenCalled();
  });
});