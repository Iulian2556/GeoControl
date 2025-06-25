import * as utils from "@utils";

import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { BadRequestError } from "@models/errors/BadRequestError";

import { logInfo } from "@services/loggingService";
import { parseISO } from "date-fns";

jest.mock("@services/loggingService");

describe("Utils functions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("findOrThrowNotFound", () => {
    it("should return the found item", () => {
      const arr = [1, 2, 3];
      const result = utils.findOrThrowNotFound(
        arr,
        (x) => x === 2,
        "Not found"
      );
      expect(result).toBe(2);
    });

    it("should throw NotFoundError if item not found", () => {
      const arr: number[] = [];
      expect(() =>
        utils.findOrThrowNotFound(arr, (x) => x === 1, "Not found")
      ).toThrow(NotFoundError);
    });
  });

  describe("throwConflictIfFound", () => {
    it("should throw ConflictError if predicate matches", () => {
      const arr = ["a", "b"];
      expect(() =>
        utils.throwConflictIfFound(arr, (x) => x === "a", "Conflict")
      ).toThrow(ConflictError);
    });

    it("should not throw if predicate does not match", () => {
      const arr = ["a", "b"];
      expect(() =>
        utils.throwConflictIfFound(arr, (x) => x === "c", "Conflict")
      ).not.toThrow();
    });
  });

  describe("throwBadRequestIfMissing", () => {
    it("should throw BadRequestError with correct message", () => {
      const arr = ["bad", "good"];
      const errorMessage = (param: string) => `Invalid param: ${param}`;

      expect(() =>
        utils.throwBadRequestIfMissing(arr, (x) => x === "bad", errorMessage)
      ).toThrow(BadRequestError);

      expect(logInfo).toHaveBeenCalledWith(
        "[throwBadRequestIfMissing] Invalid data: bad"
      );
    });

    it("should not throw if predicate does not match", () => {
      const arr = ["good"];
      const errorMessage = (param: string) => `Invalid param: ${param}`;

      expect(() =>
        utils.throwBadRequestIfMissing(arr, (x) => x === "bad", errorMessage)
      ).not.toThrow();

      expect(logInfo).not.toHaveBeenCalled();
    });
  });

  describe("throwBadRequestIfMissingObject", () => {
    it("should throw BadRequestError if any property is invalid", () => {
      const obj = { valid: "ok", invalid: "" }; 

      expect(() => utils.throwBadRequestIfMissingObject(obj)).toThrow(
        BadRequestError
      );
      expect(logInfo).toHaveBeenCalledWith(
        expect.stringContaining("Invalid data")
      );
    });

    it("should not throw if all properties valid", () => {
      const obj = { valid: "ok", alsoValid: [1] };
      expect(() => utils.throwBadRequestIfMissingObject(obj)).not.toThrow();
      expect(logInfo).not.toHaveBeenCalled();
    });
  });

  describe("buildParamsObject", () => {
    it("should merge required and optional excluding invalid optional", () => {
      const required = { a: 1, b: 2 };
      const optional = { c: null, d: "valid", e: "", f: [1], g: [] };

      const result = utils.buildParamsObject(required, optional);

      expect(result).toEqual({ a: 1, b: 2, d: "valid", f: [1] });
      expect(result).not.toHaveProperty("c");
      expect(result).not.toHaveProperty("e");
      expect(result).not.toHaveProperty("g");
    });
  });

  describe("parseISODateParamToUTC", () => {
    it("should parse valid ISO date string", () => {
      const dateStr = "2025-02-18T15:00:00.000Z";
      const result = utils.parseISODateParamToUTC(dateStr);
      expect(result).toBeInstanceOf(Date);
      expect(result!.toISOString()).toBe(dateStr);
    });

    it("should return undefined for invalid date string", () => {
      const invalidDateStr = "not-a-date";
      const result = utils.parseISODateParamToUTC(invalidDateStr);
      expect(result).toBeUndefined();
    });

    it("should return undefined for non-string input", () => {
      expect(utils.parseISODateParamToUTC(123 as any)).toBeUndefined();
      expect(utils.parseISODateParamToUTC(null as any)).toBeUndefined();
      expect(utils.parseISODateParamToUTC(undefined)).toBeUndefined();
    });

    it("should decode URI component before parsing", () => {
      const encodedDate = encodeURIComponent("2025-02-18T12:00:00Z");
      console.log(encodedDate);
      const result = utils.parseISODateParamToUTC(encodedDate);
      expect(result).toBeInstanceOf(Date);
      expect(result!.toISOString()).toBe("2025-02-18T12:00:00.000Z");
    });
  });

  describe("parseStringArrayParam", () => {
    it("should parse comma separated string into array", () => {
      const input = "a,b,c";
      const result = utils.parseStringArrayParam(input);
      expect(result).toEqual(["a", "b", "c"]);
    });

    it("should trim spaces and ignore empty strings", () => {
      const input = " a , , b , c ,, ";
      const result = utils.parseStringArrayParam(input);
      expect(result).toEqual(["a", "b", "c"]);
    });

    it("should parse array of strings into flattened array", () => {
      const input = ["a,b", "c", " d "];
      const result = utils.parseStringArrayParam(input);
      expect(result).toEqual(["a", "b", "c", "d"]);
    });

    it("should return undefined for non-string and non-array input", () => {
      expect(utils.parseStringArrayParam(undefined)).toBeUndefined();
      expect(utils.parseStringArrayParam(null)).toBeUndefined();
      expect(utils.parseStringArrayParam(123 as any)).toBeUndefined();
      expect(utils.parseStringArrayParam({} as any)).toBeUndefined();
    });
  });
});
