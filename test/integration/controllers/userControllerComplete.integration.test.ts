import * as userController from "@controllers/userController";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";
import { UserRepository } from "@repositories/UserRepository";
import { NotFoundError } from "@errors/NotFoundError";
import { ConflictError } from "@errors/ConflictError";
import { User } from "@dto/User";

jest.mock("@repositories/UserRepository");

describe("userController integration", () => {
  const fakeUserDAO: UserDAO = {
    username: "testuser",
    password: "secret",
    type: UserType.Operator
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("getUser: should return a user DTO without password", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue(fakeUserDAO)
    }));

    const result = await userController.getUser("testuser");

    expect(result).toEqual({
      username: "testuser",
      type: UserType.Operator
    });
    expect(result).not.toHaveProperty("password");
  });

  it("getUser: should throw NotFoundError if user does not exist", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockRejectedValue(new NotFoundError("User not found"))
    }));

    await expect(userController.getUser("missinguser")).rejects.toThrow(NotFoundError);
  });

  it("getAllUsers: should return list of users mapped correctly", async () => {
    const fakeUsers: UserDAO[] = [
      { username: "user1", password: "pass1", type: UserType.Admin },
      { username: "user2", password: "pass2", type: UserType.Operator }
    ];

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getAllUsers: jest.fn().mockResolvedValue(fakeUsers)
    }));

    const result = await userController.getAllUsers();

    expect(result).toEqual([
      { username: "user1", type: UserType.Admin },
      { username: "user2", type: UserType.Operator }
    ]);
  });

  it("createUser: should call createUser on repository", async () => {
    const newUser: User = {
      username: "newuser",
      password: "securepass",
      type: UserType.Operator
    };

    const createMock = jest.fn().mockResolvedValue(undefined);

    (UserRepository as jest.Mock).mockImplementation(() => ({
      createUser: createMock
    }));

    await userController.createUser(newUser);
    expect(createMock).toHaveBeenCalledWith(newUser.username, newUser.password, newUser.type);
  });

  it("createUser: should throw ConflictError if user already exists", async () => {
    const newUser: User = {
      username: "existinguser",
      password: "pwd",
      type: UserType.Admin
    };

    (UserRepository as jest.Mock).mockImplementation(() => ({
      createUser: jest.fn().mockRejectedValue(new ConflictError("User already exists"))
    }));

    await expect(userController.createUser(newUser)).rejects.toThrow(ConflictError);
  });

  it("deleteUser: should call deleteUser on repository", async () => {
    const deleteMock = jest.fn().mockResolvedValue(undefined);

    (UserRepository as jest.Mock).mockImplementation(() => ({
      deleteUser: deleteMock
    }));

    await userController.deleteUser("todelete");
    expect(deleteMock).toHaveBeenCalledWith("todelete");
  });

  it("deleteUser: should throw NotFoundError if user does not exist", async () => {
    (UserRepository as jest.Mock).mockImplementation(() => ({
      deleteUser: jest.fn().mockRejectedValue(new NotFoundError("Not found"))
    }));

    await expect(userController.deleteUser("missinguser")).rejects.toThrow(NotFoundError);
  });
});
