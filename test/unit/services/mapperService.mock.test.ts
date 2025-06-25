import * as mapperService from "@services/mapperService";
import { UserType } from "@models/UserType";

describe("mapperService", () => {
  describe("createErrorDTO", () => {
    it("should create ErrorDTO with given params", () => {
      const dto = mapperService.createErrorDTO(
        404,
        "Not found",
        "NotFoundError"
      );
      expect(dto).toEqual({
        code: 404,
        message: "Not found",
        name: "NotFoundError",
      });
    });

    it("should remove undefined attributes", () => {
      const dto = mapperService.createErrorDTO(500);
      expect(dto).toEqual({ code: 500 });
    });
  });

  describe("createTokenDTO", () => {
    it("should create TokenDTO with token", () => {
      const dto = mapperService.createTokenDTO("abc123");
      expect(dto).toEqual({ token: "abc123" });
    });

    it("should handle empty token string", () => {
      const dto = mapperService.createTokenDTO("");
      expect(dto).toEqual({ token: "" });
    });
  });

  describe("createUserDTO", () => {
    it("should create a UserDTO without password if not provided", () => {
      const dto = mapperService.createUserDTO("john", UserType.Admin);
      expect(dto).toEqual({
        username: "john",
        type: UserType.Admin,
      });
      expect(dto).not.toHaveProperty("password");
    });

    it("should include password if provided", () => {
      const dto = mapperService.createUserDTO(
        "john",
        UserType.Admin,
        "pass123"
      );
      expect(dto).toEqual({
        username: "john",
        type: UserType.Admin,
        password: "pass123",
      });
    });

    it("should remove explicit null and undefined password", () => {
      const dto1 = mapperService.createUserDTO(
        "john",
        UserType.Admin,
        null as any
      );
      const dto2 = mapperService.createUserDTO(
        "john",
        UserType.Admin,
        undefined
      );
      expect(dto1).toEqual({ username: "john", type: UserType.Admin });
      expect(dto2).toEqual({ username: "john", type: UserType.Admin });
    });

    it("should handle undefined user type", () => {
      const dto = mapperService.createUserDTO("john", undefined);
      expect(dto).toEqual({ username: "john" });
    });
  });

  describe("mapUserDAOToDTO", () => {
    it("should map UserDAO to UserDTO", () => {
      const userDAO = {
        username: "alice",
        type: UserType.Operator,
        password: "secret",
      };
      const dto = mapperService.mapUserDAOToDTO(userDAO as any);
      expect(dto).toEqual({
        username: "alice",
        type: UserType.Operator,
      });
    });
  });

  describe("createNetworkDTO", () => {
    it("should remove empty gateways array", () => {
      const dto = mapperService.createNetworkDTO(
        "code1",
        "Network 1",
        "desc",
        []
      );
      expect(dto).toEqual({
        code: "code1",
        name: "Network 1",
        description: "desc",
      });
      expect(dto).not.toHaveProperty("gateways");
    });

    it("should include gateways if non-empty", () => {
      const gateways = [{ macAddress: "00:11:22:33:44:55", name: "GW1" }];
      const dto = mapperService.createNetworkDTO(
        "code1",
        "Network 1",
        "desc",
        gateways as any
      );
      expect(dto).toEqual({
        code: "code1",
        name: "Network 1",
        description: "desc",
        gateways,
      });
    });

    it("should return empty object when all params undefined", () => {
      const dto = mapperService.createNetworkDTO();
      expect(dto).toEqual({});
    });

    it("should handle null gateways", () => {
      const dto = mapperService.createNetworkDTO(
        "code",
        "name",
        "desc",
        null as any
      );
      expect(dto).toEqual({
        code: "code",
        name: "name",
        description: "desc",
      });
    });
  });

  describe("mapNetworkDAOToDTO", () => {
    it("should map NetworkDAO to NetworkDTO", () => {
      const networkDAO = {
        code: "net1",
        name: "Network 1",
        description: "desc",
        gateways: [
          {
            macAddress: "00:11:22:33:44:55",
            name: "GW1",
            description: "desc gw",
            sensors: [],
          },
        ],
      };
      const dto = mapperService.mapNetworkDAOToDTO(networkDAO as any);
      expect(dto).toEqual({
        code: "net1",
        name: "Network 1",
        description: "desc",
        gateways: [
          {
            macAddress: "00:11:22:33:44:55",
            name: "GW1",
            description: "desc gw",
            sensors: undefined, // removed because empty array
          },
        ],
      });
      expect(dto.gateways).not.toHaveProperty("gateways");
    });
  });

  describe("createGatewayDTO", () => {
    it("should remove empty sensors array", () => {
      const dto = mapperService.createGatewayDTO("mac1", "GW1", "desc", []);
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "GW1",
        description: "desc",
      });
      expect(dto).not.toHaveProperty("sensors");
    });

    it("should include sensors if non-empty", () => {
      const sensors = [{ macAddress: "AA:BB:CC:DD:EE:FF", name: "Sensor1" }];
      const dto = mapperService.createGatewayDTO(
        "mac1",
        "GW1",
        "desc",
        sensors as any
      );
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "GW1",
        description: "desc",
        sensors,
      });
    });

    it("should return empty object when all params undefined", () => {
      const dto = mapperService.createGatewayDTO();
      expect(dto).toEqual({});
    });

    it("should handle null sensors", () => {
      const dto = mapperService.createGatewayDTO(
        "mac",
        "name",
        "desc",
        null as any
      );
      expect(dto).toEqual({
        macAddress: "mac",
        name: "name",
        description: "desc",
      });
    });
  });

  describe("mapGatewayDAOToDTO", () => {
    it("should map GatewayDAO to GatewayDTO", () => {
      const gatewayDAO = {
        macAddress: "mac1",
        name: "GW1",
        description: "desc",
        sensors: [
          {
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "Sensor1",
            description: "desc sensor",
            variable: "temp",
            unit: "°C",
          },
        ],
      };
      const dto = mapperService.mapGatewayDAOToDTO(gatewayDAO as any);
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "GW1",
        description: "desc",
        sensors: [
          {
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "Sensor1",
            description: "desc sensor",
            variable: "temp",
            unit: "°C",
          },
        ],
      });
    });
  });

  describe("createSensorDTO", () => {
    it("should create SensorDTO removing undefined", () => {
      const dto = mapperService.createSensorDTO("mac1", "Sensor1");
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "Sensor1",
      });
      expect(dto).not.toHaveProperty("description");
      expect(dto).not.toHaveProperty("variable");
      expect(dto).not.toHaveProperty("unit");
    });

    it("should include all fields if provided", () => {
      const dto = mapperService.createSensorDTO(
        "mac1",
        "Sensor1",
        "desc",
        "temp",
        "°C"
      );
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "Sensor1",
        description: "desc",
        variable: "temp",
        unit: "°C",
      });
    });

    it("should return empty object when all params undefined", () => {
      const dto = mapperService.createSensorDTO();
      expect(dto).toEqual({});
    });
  });

  describe("mapSensorDAOToDTO", () => {
    it("should map SensorDAO to SensorDTO", () => {
      const sensorDAO = {
        macAddress: "mac1",
        name: "Sensor1",
        description: "desc",
        variable: "temp",
        unit: "°C",
      };
      const dto = mapperService.mapSensorDAOToDTO(sensorDAO as any);
      expect(dto).toEqual({
        macAddress: "mac1",
        name: "Sensor1",
        description: "desc",
        variable: "temp",
        unit: "°C",
      });
    });
  });

  describe("createMeasurementDTO", () => {
    it("should create MeasurementDTO and remove undefined isOutlier", () => {
      const date = new Date();
      const dto = mapperService.createMeasurementDTO(date, 42);
      expect(dto).toEqual({
        createdAt: date,
        value: 42,
      });
      expect(dto).not.toHaveProperty("isOutlier");
    });

    it("should include isOutlier if provided", () => {
      const date = new Date();
      const dto = mapperService.createMeasurementDTO(date, 42, true);
      expect(dto).toEqual({
        createdAt: date,
        value: 42,
        isOutlier: true,
      });
    });

    it("should handle edge numeric values", () => {
      const now = new Date();
      const dtoZero = mapperService.createMeasurementDTO(now, 0);
      const dtoNaN = mapperService.createMeasurementDTO(now, NaN);
      expect(dtoZero.value).toBe(0);
      expect(isNaN(dtoNaN.value)).toBe(true);
    });
  });

  describe("mapMeasurementDAOToDTO", () => {
    it("should map MeasurementDAO to MeasurementDTO", () => {
      const measurementDAO = {
        createdAt: new Date(),
        value: 42,
      };
      const dto = mapperService.mapMeasurementDAOToDTO(measurementDAO as any);
      expect(dto).toEqual({
        createdAt: measurementDAO.createdAt,
        value: 42,
      });
    });
  });

  describe("createStatsDTO", () => {
    it("should create StatsDTO removing undefined dates", () => {
      const dto = mapperService.createStatsDTO(1, 2, 3, 4);
      expect(dto).toEqual({
        mean: 1,
        variance: 2,
        upperThreshold: 3,
        lowerThreshold: 4,
      });
      expect(dto).not.toHaveProperty("startDate");
      expect(dto).not.toHaveProperty("endDate");
    });

    it("should include dates if provided", () => {
      const startDate = new Date();
      const endDate = new Date();
      const dto = mapperService.createStatsDTO(1, 2, 3, 4, startDate, endDate);
      expect(dto).toEqual({
        mean: 1,
        variance: 2,
        upperThreshold: 3,
        lowerThreshold: 4,
        startDate,
        endDate,
      });
    });

    it("should handle negative numeric values", () => {
      const dto = mapperService.createStatsDTO(-1, -2, -3, -4);
      expect(dto).toEqual({
        mean: -1,
        variance: -2,
        upperThreshold: -3,
        lowerThreshold: -4,
      });
    });

    it("should handle startDate after endDate", () => {
      const startDate = new Date(2025, 1, 2);
      const endDate = new Date(2025, 1, 1);
      const dto = mapperService.createStatsDTO(1, 2, 3, 4, startDate, endDate);
      expect(dto.startDate).toEqual(startDate);
      expect(dto.endDate).toEqual(endDate);
    });
  });

  describe("mapStatsToDTO", () => {
    it("should map StatsDTO to StatsDTO with the null attributes removed", () => {
      const statsDTO = {
        mean: 1,
        variance: 2,
        upperThreshold: 3,
        lowerThreshold: 4,
        startDate: new Date(),
        endDate: new Date(),
      };
      const dto = mapperService.mapStatsToDTO(statsDTO as any);
      expect(dto).toEqual(statsDTO);
    });
  });

  describe("createMeasurementsDTO", () => {
    it("should create MeasurementsDTO removing undefined stats and measurements", () => {
      const dto = mapperService.createMeasurementsDTO("mac1");
      expect(dto).toEqual({
        sensorMacAddress: "mac1",
      });
      expect(dto).not.toHaveProperty("stats");
      expect(dto).not.toHaveProperty("measurements");
    });

    it("should include stats and measurements if provided", () => {
      const stats = {
        mean: 1,
        variance: 2,
        upperThreshold: 3,
        lowerThreshold: 4,
      };
      const measurements = [
        { createdAt: new Date(), value: 10 },
        { createdAt: new Date(), value: 20 },
      ];
      const dto = mapperService.createMeasurementsDTO(
        "mac1",
        stats as any,
        measurements as any
      );
      expect(dto).toEqual({
        sensorMacAddress: "mac1",
        stats,
        measurements,
      });
    });

    it("should remove empty measurements array", () => {
      const dto = mapperService.createMeasurementsDTO("mac1", undefined, []);
      expect(dto).toEqual({ sensorMacAddress: "mac1" });
    });
  });

  describe("mapMeasurementsToDTO", () => {
    it("should map Measurements with nested mapping", () => {
      const sensorMacAddress = "mac1";
      const statsDTO = {
        mean: 1,
        variance: 2,
        upperThreshold: 3,
        lowerThreshold: 4,
      };
      const measurements = [
        { createdAt: new Date(), value: 10, isOutlier: false },
        { createdAt: new Date(), value: 20, isOutlier: true },
      ];
      const dto = mapperService.mapMeasurementsToDTO(
        sensorMacAddress,
        statsDTO as any,
        measurements as any
      );
      expect(dto.sensorMacAddress).toBe(sensorMacAddress);
      expect(dto.stats).toEqual(statsDTO);
      expect(dto.measurements).toHaveLength(2);
      expect(dto.measurements![0]).toEqual({
        createdAt: measurements[0].createdAt,
        value: 10,
        isOutlier: false,
      });
      expect(dto.measurements![1]).toEqual({
        createdAt: measurements[1].createdAt,
        value: 20,
        isOutlier: true,
      });
    });

    it("should return MeasurementsDTO without stats if statsDTO is undefined", () => {
      const sensorMacAddress = "AA:BB:CC:DD:EE:FF";
      const measurements = [
        { createdAt: new Date(), value: 10 },
        { createdAt: new Date(), value: 20, isOutlier: true },
      ];

      const result = mapperService.mapMeasurementsToDTO(
        sensorMacAddress,
        undefined,
        measurements
      );

      expect(result).toEqual({
        sensorMacAddress,
        stats: undefined,
        measurements: [
          {
            createdAt: measurements[0].createdAt,
            value: 10,
            isOutlier: undefined,
          },
          { createdAt: measurements[1].createdAt, value: 20, isOutlier: true },
        ],
      });
      expect(result.sensorMacAddress).toBe(sensorMacAddress);
      expect(result).not.toHaveProperty("stats");
      expect(result.measurements).toHaveLength(2);
    });
  });
});
