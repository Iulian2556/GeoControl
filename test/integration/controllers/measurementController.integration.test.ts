import * as measurementController from "@controllers/measurementController";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { logInfo } from "@services/loggingService";
import { findNetworkByCode } from "@services/infrastructureService";
// Mock all repositories and services
jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@services/loggingService");

describe("measurementController integration - Full Coverage", () => {
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";
  const otherSensorMac = "66:55:44:33:22:11";

  // Basic mock data
  const mockMeasurement = {
    value: 10,
    createdAt: new Date(),
    isOutlier: false,
    sensorMacAddress: sensorMac
  };

  const mockOutlierMeasurement = {
    value: 100,
    createdAt: new Date(),
    isOutlier: true,
    sensorMacAddress: sensorMac
  };


  // Setup mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mocks
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue({
        gateways: [{ sensors: [{ macAddress: sensorMac }] }],
      }),
    }));
    
    (GatewayRepository as any).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue({}),
    }));
    
    (SensorRepository as any).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue({}),
    }));
    
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([mockMeasurement]),
      createMeasurement: jest.fn().mockResolvedValue({}),
    }));
    
    (logInfo as jest.Mock).mockImplementation(() => {});
  });

  describe("Main Functions", () => {
    it("should get stats for multiple sensors", async () => {
      const result = await measurementController.getStatsForSensorsInNetwork(networkCode);
      expect(result).toHaveLength(1);
      expect(result[0].stats.mean).toBeDefined();
    });

    it("should handle date filtering in getMeasurementsForSensor", async () => {
      const startDate = "2024-01-01T00:00:00Z";
      const endDate = "2024-01-31T00:00:00Z";

      await measurementController.getMeasurementsForSensor(
        networkCode,
        gatewayMac,
        sensorMac,
        startDate,
        endDate
      );

      expect(MeasurementRepository).toHaveBeenCalled();
      expect(logInfo).toHaveBeenCalled();
    });
  });

  describe("Branch Coverage", () => {
    it("should filter sensors when sensorMacs is provided", async () => {
      (NetworkRepository as any).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue({
          gateways: [{ sensors: [
            { macAddress: sensorMac },
            { macAddress: otherSensorMac }
          ] }],
        }),
      }));

      const result = await measurementController.getMeasurementsForSensorsInNetwork(
        networkCode,
        sensorMac
      );

      expect(result).toHaveLength(1);
      expect(result[0].sensorMacAddress).toBe(sensorMac);
    });

    it("should include all sensors when sensorMacs is not provided", async () => {
      (NetworkRepository as any).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue({
          gateways: [{ sensors: [
            { macAddress: sensorMac },
            { macAddress: otherSensorMac }
          ] }],
        }),
      }));

      const result = await measurementController.getMeasurementsForSensorsInNetwork(
        networkCode
      );

      expect(result).toHaveLength(2);
    });
  });

  describe("Error Handling", () => {
    it("should return undefined when creating measurements with invalid data", async () => {
      const result = await measurementController.createMeasurements("", "", "", []);
      expect(result).toBeUndefined();
    });

    it("should handle empty sensor list in getMeasurementsForSensorsInNetwork", async () => {
      (NetworkRepository as any).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue({
          gateways: [],
        }),
      }));

      const result = await measurementController.getMeasurementsForSensorsInNetwork(networkCode);
      expect(result).toHaveLength(0);
    });

    it("should return undefined if fetchNetworkAndSensor fails in createMeasurements", async () => {
      (measurementController as any).fetchNetworkAndSensor = jest.fn().mockRejectedValue(new Error("fail"));

      const result = await measurementController.createMeasurements(
        networkCode,
        gatewayMac,
        sensorMac,
        [{ value: 1, createdAt: new Date() }]
      );
      expect(result).toBeUndefined();
    });
  });

  describe("Single Sensor Functions", () => {
    it("should throw if getMeasurementsForSensor fails in getStatsForSensor", async () => {
      (MeasurementRepository as any).mockImplementation(() => ({
        getMeasurementsForSensor: jest.fn().mockRejectedValue(new Error("fail")),
      }));

      await expect(
        measurementController.getStatsForSensor(networkCode, gatewayMac, sensorMac)
      ).rejects.toThrow("fail");
    });

    it("should throw if getMeasurementsForSensor fails in getOutliersForSensor", async () => {
      (MeasurementRepository as any).mockImplementation(() => ({
        getMeasurementsForSensor: jest.fn().mockRejectedValue(new Error("fail")),
      }));

      await expect(
        measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac)
      ).rejects.toThrow("fail");
    });

    it("should handle empty measurements in getStatsForSensor", async () => {
      (MeasurementRepository as any).mockImplementation(() => ({
        getMeasurementsForSensor: jest.fn().mockResolvedValue([]),
      }));

      const result = await measurementController.getStatsForSensor(networkCode, gatewayMac, sensorMac);
      expect(result).toBeDefined();
      expect(result.mean).toBe(0);
      expect(result.variance).toBe(0);
    });
  });

  describe("Logging Verification", () => {
    it("should call logInfo in all main functions", async () => {
      // Reset logInfo mock count before this specific test
      (logInfo as jest.Mock).mockClear();

      // Chiama tutte le funzioni principali
      await measurementController.getMeasurementsForSensorsInNetwork(networkCode);
      await measurementController.getStatsForSensorsInNetwork(networkCode);
      await measurementController.getOutliersForSensorsInNetwork(networkCode);
      await measurementController.createMeasurements(networkCode, gatewayMac, sensorMac, [mockMeasurement]);
      await measurementController.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac);
      await measurementController.getStatsForSensor(networkCode, gatewayMac, sensorMac);
      await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac);

      // Verifica che logInfo sia stato chiamato per ogni funzione
      expect(logInfo).toHaveBeenCalledTimes(11);
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty measurements array in createMeasurements", async () => {
      (measurementController as any).fetchNetworkAndSensor = jest.fn().mockResolvedValue({
        sensor: { id: 1 }
      });

      const result = await measurementController.createMeasurements(
        networkCode,
        gatewayMac,
        sensorMac,
        []
      );

      expect(result).toBeUndefined();
      expect(MeasurementRepository.prototype.createMeasurement).not.toHaveBeenCalled();
    });

    it("should throw when validation fails in getMeasurementsForSensor", async () => {
      await expect(
        measurementController.getMeasurementsForSensor("", "", "")
      ).rejects.toThrow();
    });
  });
  it("should return empty array if no sensors in network", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue({ gateways: [] }),
    }));

    const result = await measurementController.getMeasurementsForSensorsInNetwork(networkCode);
    expect(result).toEqual([]);
  });
  it("should return zero stats and undefined measurements if no data for sensor", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([]),
    }));

    const result = await
     measurementController.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac);
    expect(result.measurements).toBeUndefined();
    expect(result.stats.mean).toBe(0);
    expect(result.stats.variance).toBe(0);
  });
  it("should return all measurements as outliers if all are outliers", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 1000, createdAt: new Date(), isOutlier: false }
      ]),
    }));

    const result = await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac);
    expect(result.measurements.length).toBe(1);
    expect(result.measurements.every(m => m.isOutlier)).toBe(true);
  });
  it("should return empty array if no outliers", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date(), isOutlier: false },
        { value: 12, createdAt: new Date(), isOutlier: false }
      ]),
    }));

    const result = await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac);
    expect(result.measurements).toEqual([]);
  });
  it("should return empty measurements array if no measurements are found for sensor (getOutliersForSensor)", async () => {
  (MeasurementRepository as any).mockImplementation(() => ({
    getMeasurementsForSensor: jest.fn().mockResolvedValue([]),
  }));

  const result = await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac);

  expect(result.measurements).toEqual([]);
  expect(result.sensorMacAddress).toBe(sensorMac);
  expect(result.stats.mean).toBe(0);
  expect(result.stats.variance).toBe(0);
});

  it("should work without startDate and endDate", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date(), isOutlier: false }
      ]),
    }));

    const result = await measurementController.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac);
    expect(result.measurements.length).toBe(1);
  });
  it("should throw if repository fails", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockRejectedValue(new Error("fail")),
    }));

    await expect(
      measurementController.getMeasurementsForSensor(networkCode, gatewayMac, sensorMac)
    ).rejects.toThrow("fail");
  });
  it("should filter only requested sensors", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue({
        gateways: [{ sensors: [
          { macAddress: sensorMac },
          { macAddress: otherSensorMac }
        ] }]
      }),
    }));

    const result = await measurementController.getMeasurementsForSensorsInNetwork(networkCode, [sensorMac]);
    expect(result.length).toBe(1);
    expect(result[0].sensorMacAddress).toBe(sensorMac);
  });
  it("should handle measurements without isOutlier property", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date() } // no isOutlier
      ]),
    }));

    const result = await measurementController.getOutliersForSensor(networkCode, gatewayMac, sensorMac);
    expect(result.measurements).toEqual([]);
  });
  it("should handle edge case: getStatsForSensorsInNetwork with no sensors", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue({
        gateways: [],
      }),
    }));

    const result = await measurementController.getStatsForSensorsInNetwork(networkCode);
    expect(result).toEqual([]);
  });

  it("should handle edge case: getOutliersForSensorsInNetwork with no sensors", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue({
        gateways: [],
      }),
    }));

    const result = await measurementController.getOutliersForSensorsInNetwork(networkCode);
    expect(result).toEqual([]);
  });
  it("should return empty measurements if measurements is undefined (getOutliersForSensorsInNetwork)", async () => {
    (MeasurementRepository as any).mockImplementation(() => ({
      getMeasurementsForSensor: jest.fn().mockResolvedValue([]),
    }));
    (findNetworkByCode as any) = jest.fn().mockResolvedValue({
      gateways: [{
        sensors: [{macAddress: sensorMac}],
      }],
    });

    const result = await measurementController.getOutliersForSensorsInNetwork(
      networkCode,
      [sensorMac]
    );
    expect(result).toHaveLength(1);
    expect(result[0].sensorMacAddress).toBe(sensorMac);
    expect(result[0].measurements).toEqual([]);
  });

});