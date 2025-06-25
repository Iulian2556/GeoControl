import {
  validateMeasurementNetworkParams,
  validateMeasurementSensorParams,
} from "@services/validationService";

import {
  parseISODateParamToUTC,
  parseStringArrayParam,
  throwBadRequestIfMissingObject,
} from "@utils";

jest.mock("@utils");

describe("validationService", () => {
  const mockParseISODateParamToUTC = parseISODateParamToUTC as jest.Mock;
  const mockParseStringArrayParam = parseStringArrayParam as jest.Mock;
  const mockThrowBadRequestIfMissingObject =
    throwBadRequestIfMissingObject as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("validateMeasurementNetworkParams", () => {
    it("should parse dates and sensorMacs, call validation and return parsed values", () => {
      mockParseISODateParamToUTC.mockImplementation((dateStr) => {
        if (!dateStr) return undefined;
        return new Date(dateStr);
      });
      mockParseStringArrayParam.mockImplementation((input) => {
        if (!input) return undefined;
        return Array.isArray(input) ? input : [input];
      });
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {});

      const networkCode = "net123";
      const sensorMacsRaw = encodeURIComponent("mac1,mac2");
      const startDateString = "2025-01-01T00:00:00Z";
      const endDateString = "2025-01-31T23:59:59Z";

      const result = validateMeasurementNetworkParams(
        networkCode,
        sensorMacsRaw,
        startDateString,
        endDateString
      );

      expect(mockParseISODateParamToUTC).toHaveBeenCalledWith(startDateString);
      expect(mockParseISODateParamToUTC).toHaveBeenCalledWith(endDateString);
      expect(mockParseStringArrayParam).toHaveBeenCalledWith("mac1,mac2");

      expect(mockThrowBadRequestIfMissingObject).toHaveBeenCalledWith(
        expect.objectContaining({
          networkCode,
          sensorMacs: expect.any(Array),
          startDate: expect.any(Date),
          endDate: expect.any(Date),
        })
      );

      expect(result.sensorMacs).toEqual(["mac1,mac2"]); // this is because parseStringArrayParam mocked like this
      expect(result.startDate).toBeInstanceOf(Date);
      expect(result.endDate).toBeInstanceOf(Date);
    });

    it("should handle missing optional parameters gracefully", () => {
      mockParseISODateParamToUTC.mockReturnValue(undefined);
      mockParseStringArrayParam.mockReturnValue(undefined);
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {});

      const networkCode = "net123";

      const result = validateMeasurementNetworkParams(networkCode);

      expect(mockThrowBadRequestIfMissingObject).toHaveBeenCalledWith(
        expect.objectContaining({ networkCode })
      );
      expect(result.sensorMacs).toBeUndefined();
      expect(result.startDate).toBeUndefined();
      expect(result.endDate).toBeUndefined();
    });

    it("should decode URI component if sensorMacsRaw is string", () => {
      mockParseISODateParamToUTC.mockReturnValue(undefined);
      mockParseStringArrayParam.mockReturnValue(["mac1", "mac2"]);
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {});

      const sensorMacsRaw = encodeURIComponent("mac1,mac2");

      validateMeasurementNetworkParams("net123", sensorMacsRaw);

      expect(mockParseStringArrayParam).toHaveBeenCalledWith("mac1,mac2");
    });

    it("should throw if throwBadRequestIfMissingObject throws", () => {
      mockParseISODateParamToUTC.mockReturnValue(undefined);
      mockParseStringArrayParam.mockReturnValue(undefined);
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {
        throw new Error("Bad request");
      });

      expect(() => validateMeasurementNetworkParams("net123")).toThrow(
        "Bad request"
      );
    });
  });

  describe("validateMeasurementSensorParams", () => {
    it("should parse dates, call validation and return parsed dates", () => {
      mockParseISODateParamToUTC.mockImplementation((dateStr) => {
        if (!dateStr) return undefined;
        return new Date(dateStr);
      });
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {});

      const networkCode = "net123";
      const gatewayMac = "00:11:22:33:44:55";
      const sensorMac = "AA:BB:CC:DD:EE:FF";
      const startDateString = "2025-01-01T00:00:00Z";
      const endDateString = "2025-01-31T23:59:59Z";

      const result = validateMeasurementSensorParams(
        networkCode,
        gatewayMac,
        sensorMac,
        startDateString,
        endDateString
      );

      expect(mockParseISODateParamToUTC).toHaveBeenCalledWith(startDateString);
      expect(mockParseISODateParamToUTC).toHaveBeenCalledWith(endDateString);

      expect(mockThrowBadRequestIfMissingObject).toHaveBeenCalledWith(
        expect.objectContaining({
          networkCode,
          gatewayMac,
          sensorMac,
          startDate: expect.any(Date),
          endDate: expect.any(Date),
        })
      );

      expect(result.startDate).toBeInstanceOf(Date);
      expect(result.endDate).toBeInstanceOf(Date);
    });

    it("should handle missing optional dates gracefully", () => {
      mockParseISODateParamToUTC.mockReturnValue(undefined);
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {});

      const result = validateMeasurementSensorParams(
        "net123",
        "00:11:22:33:44:55",
        "AA:BB:CC:DD:EE:FF"
      );

      expect(mockThrowBadRequestIfMissingObject).toHaveBeenCalledWith(
        expect.objectContaining({
          networkCode: "net123",
          gatewayMac: "00:11:22:33:44:55",
          sensorMac: "AA:BB:CC:DD:EE:FF",
        })
      );

      expect(result.startDate).toBeUndefined();
      expect(result.endDate).toBeUndefined();
    });

    it("should throw if throwBadRequestIfMissingObject throws", () => {
      mockThrowBadRequestIfMissingObject.mockImplementation(() => {
        throw new Error("Bad request");
      });

      expect(() =>
        validateMeasurementSensorParams("net123", "gwMac", "sensorMac")
      ).toThrow("Bad request");
    });
  });
});
