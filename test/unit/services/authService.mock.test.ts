import jwt from "jsonwebtoken";
import { generateToken, processToken } from "@services/authService";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@errors/UnauthorizedError";
import { InsufficientRightsError } from "@errors/InsufficientRightsError";

jest.mock("jsonwebtoken");

const mockGetUserByUsername = jest.fn();
jest.mock("@repositories/UserRepository", () => {
  return {
    UserRepository: jest.fn().mockImplementation(() => {
      return { getUserByUsername: mockGetUserByUsername };
    }),
  };
});

describe("authService", () => {
  const mockSign = jwt.sign as jest.Mock;
  const mockVerify = jwt.verify as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateToken", () => {
    it("should generate a JWT token with correct parameters", () => {
      const user = { username: "john", type: UserType.Admin };
      mockSign.mockReturnValue("mocked.jwt.token");

      const token = generateToken(user);

      expect(mockSign).toHaveBeenCalledWith(
        user,
        expect.any(String), // SECRET_KEY
        expect.objectContaining({ expiresIn: expect.anything() }) // TOKEN_LIFESPAN
      );
      expect(token).toBe("mocked.jwt.token");
    });

    it("should generate token even if user object is empty", () => {
      const user = {};
      mockSign.mockReturnValue("mocked.empty.token");

      const token = generateToken(user as any);

      expect(mockSign).toHaveBeenCalledWith(
        user,
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.anything() })
      );
      expect(token).toBe("mocked.empty.token");
    });

    it("should generate token with user having null or undefined fields", () => {
      const user = { username: null, type: undefined };
      mockSign.mockReturnValue("mocked.null.token");

      const token = generateToken(user as any);

      expect(mockSign).toHaveBeenCalledWith(
        user,
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.anything() })
      );
      expect(token).toBe("mocked.null.token");
    });
  });

  describe("processToken", () => {
    const validAuthHeader = "Bearer valid.jwt.token";
    const userDTO = { username: "john", type: UserType.Admin };

    it("should pass when token is valid, user exists and role is allowed", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockResolvedValue({
        username: "john",
        type: UserType.Admin,
      });

      await expect(
        processToken(validAuthHeader, [UserType.Admin])
      ).resolves.toBeUndefined();

      expect(mockVerify).toHaveBeenCalledWith(
        "valid.jwt.token",
        expect.any(String)
      );
      expect(mockGetUserByUsername).toHaveBeenCalledWith("john");
    });

    it("should throw UnauthorizedError if user not found", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockRejectedValue(
        new UnauthorizedError("User not found")
      );

      await expect(
        processToken(validAuthHeader, [UserType.Admin])
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should throw InsufficientRightsError if role not allowed", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockResolvedValue({
        username: "john",
        type: UserType.Viewer,
      });

      await expect(
        processToken(validAuthHeader, [UserType.Admin])
      ).rejects.toThrow(InsufficientRightsError);
    });

    it("should throw UnauthorizedError if authHeader is missing", async () => {
      await expect(processToken(undefined, [UserType.Admin])).rejects.toThrow(
        UnauthorizedError
      );
    });

    it("should throw UnauthorizedError if token format is invalid", async () => {
      await expect(
        processToken("InvalidTokenFormat", [UserType.Admin])
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should throw UnauthorizedError if token verification fails", async () => {
      mockVerify.mockImplementation(() => {
        throw new Error("jwt malformed");
      });

      await expect(
        processToken(validAuthHeader, [UserType.Admin])
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should pass if allowedRoles is empty (no role restriction)", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockResolvedValue({
        username: "john",
        type: UserType.Viewer,
      });

      await expect(processToken(validAuthHeader, [])).resolves.toBeUndefined();

      expect(mockVerify).toHaveBeenCalledWith(
        "valid.jwt.token",
        expect.any(String)
      );
      expect(mockGetUserByUsername).toHaveBeenCalledWith("john");
    });

    it("should pass if allowedRoles is undefined", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockResolvedValue({
        username: "john",
        type: UserType.Viewer,
      });

      await expect(
        processToken(validAuthHeader, undefined)
      ).resolves.toBeUndefined();
    });

    it("should throw UnauthorizedError if UserRepository throws generic error", async () => {
      mockVerify.mockReturnValue(userDTO);
      mockGetUserByUsername.mockRejectedValue(
        new Error("DB connection failed")
      );

      await expect(
        processToken(validAuthHeader, [UserType.Admin])
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});
