import { createAppError } from "@services/errorService";
import { logError } from "@services/loggingService";
import { createErrorDTO } from "@services/mapperService";
import { AppError } from "@errors/AppError";

jest.mock("@services/loggingService");
jest.mock("@services/mapperService");

describe("createAppError", () => {
  const mockLogError = logError as jest.Mock;
  const mockCreateErrorDTO = createErrorDTO as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create default internal server error DTO and log errors when err is generic", () => {
    const genericError = new Error("Something went wrong");

    mockCreateErrorDTO.mockReturnValue({
      status: 500,
      message: "Something went wrong",
      name: "InternalServerError",
    });

    const result = createAppError(genericError);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      500,
      "Something went wrong",
      "InternalServerError"
    );

    expect(mockLogError).toHaveBeenCalledTimes(2);
    expect(mockLogError).toHaveBeenCalledWith(genericError);
    expect(mockLogError).toHaveBeenCalledWith(
      expect.stringContaining("Error: Something went wrong")
    );

    expect(result).toEqual({
      status: 500,
      message: "Something went wrong",
      name: "InternalServerError",
    });
  });

  it("should create error DTO with err properties if err is instance of AppError", () => {
    class CustomAppError extends AppError {
      constructor(message: string) {
        super(message, 400);
        this.name = "CustomAppError";
      }
    }

    const appError = new CustomAppError("Custom Error");

    mockCreateErrorDTO.mockReturnValue({
      status: 400,
      message: "Custom Error",
      name: "CustomAppError",
    });

    const result = createAppError(appError);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      400,
      "Custom Error",
      "CustomAppError"
    );

    expect(mockLogError).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      status: 400,
      message: "Custom Error",
      name: "CustomAppError",
    });
  });

  it("should create error DTO with err properties if err has numeric status", () => {
    const errorLike = {
      status: 403,
      message: "Forbidden",
      name: "ForbiddenError",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 403,
      message: "Forbidden",
      name: "ForbiddenError",
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      403,
      "Forbidden",
      "ForbiddenError"
    );

    expect(mockLogError).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      status: 403,
      message: "Forbidden",
      name: "ForbiddenError",
    });
  });

  it("should handle error without message or stack gracefully", () => {
    const errorWithoutMessage = {};

    mockCreateErrorDTO.mockReturnValue({
      status: 500,
      message: "Internal Server Error",
      name: "InternalServerError",
    });

    const result = createAppError(errorWithoutMessage);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      500,
      "Internal Server Error",
      "InternalServerError"
    );

    expect(mockLogError).toHaveBeenCalledTimes(2);
    expect(mockLogError).toHaveBeenCalledWith(errorWithoutMessage);
    expect(mockLogError).toHaveBeenCalledWith(
      expect.stringContaining("No stacktrace available")
    );

    expect(result).toEqual({
      status: 500,
      message: "Internal Server Error",
      name: "InternalServerError",
    });
  });

  it("should create default error DTO if err.status is not a number", () => {
    const errorLike = {
      status: "403", // string instead of number
      message: "Forbidden",
      name: "ForbiddenError",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 500,
      message: "Forbidden",
      name: "InternalServerError",
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      500,
      "Forbidden",
      "InternalServerError"
    );
    expect(result).toEqual({
      status: 500,
      message: "Forbidden",
      name: "InternalServerError",
    });
  });

  it("should handle error with empty string message", () => {
    const errorLike = {
      status: 400,
      message: "",
      name: "BadRequest",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 400,
      message: "",
      name: "BadRequest",
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(400, "", "BadRequest");
    expect(result.message).toBe("");
  });

  it("should handle error with null message", () => {
    const errorLike = {
      status: 400,
      message: null,
      name: "BadRequest",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 400,
      message: null,
      name: "BadRequest",
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(400, null, "BadRequest");
    expect(result.message).toBeNull();
  });

  it("should handle error with empty string name", () => {
    const errorLike = {
      status: 400,
      message: "Bad request",
      name: "",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 400,
      message: "Bad request",
      name: "",
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(400, "Bad request", "");
    expect(result.name).toBe("");
  });

  it("should handle error with undefined name", () => {
    const errorLike = {
      status: 400,
      message: "Bad request",
    };

    mockCreateErrorDTO.mockReturnValue({
      status: 400,
      message: "Bad request",
      name: undefined,
    });

    const result = createAppError(errorLike);

    expect(mockCreateErrorDTO).toHaveBeenCalledWith(
      400,
      "Bad request",
      undefined
    );
    expect(result.name).toBeUndefined();
  });
});
