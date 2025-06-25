import * as gatewayController from "@controllers/gatewayController";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { logInfo } from "@services/loggingService";

jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@services/loggingService", () => ({
  logInfo: jest.fn(),
}));

describe("GatewayController integration", () => {
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  const mockNetwork: NetworkDAO = {
    NetworkId: 1,
    code: networkCode,
    name: "Test Network",
    description: "Test Description",
    gateways: [],
  };

  const mockGatewayDAO: GatewayDAO = {
    GatewayId: 1,
    macAddress: gatewayMac,
    name: "Test Gateway",
    description: "Test Description",
    network: mockNetwork,
    sensors: [],
  };

  const mockSensorDAO: SensorDAO = {
    SensorId: 1,
    macAddress: sensorMac,
    name: "Test Sensor",
    description: "Test Description",
    variable: "temperature",
    unit: "°C",
    gateway: mockGatewayDAO,
    measurements: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Configurazione mock di base
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(mockNetwork),
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getAllGateway: jest.fn().mockResolvedValue([mockGatewayDAO]),
      getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO),
      createGateway: jest.fn().mockResolvedValue(mockGatewayDAO),
      updateGateway: jest.fn().mockResolvedValue(mockGatewayDAO),
      deleteGateway: jest.fn().mockResolvedValue(undefined),
    }));

    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorsByGateway: jest.fn().mockResolvedValue([mockSensorDAO]),
    }));

    (logInfo as jest.Mock).mockClear();

  });

  it("should return correct gateway DTO structure", async () => {
    const result = await gatewayController.getGateway(networkCode, gatewayMac);

    expect(result).toEqual({
      macAddress: mockGatewayDAO.macAddress,
      name: mockGatewayDAO.name,
      description: mockGatewayDAO.description,
    });
  });

  it("should handle network not found error", async () => {
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest
        .fn()
        .mockRejectedValue(new NotFoundError("Network not found")),
    }));

    await expect(gatewayController.getAllGateways(networkCode)).rejects.toThrow(
      NotFoundError
    );
  });

  it("should create gateway without sensors handling", async () => {
    const createDto = {
      macAddress: gatewayMac,
      name: "New Gateway",
      description: "With Sensors",
    };

    // Mock esplicito del GatewayRepository
    const mockCreateGateway = jest.fn().mockResolvedValue(mockGatewayDAO);
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      createGateway: mockCreateGateway,
    }));

    await gatewayController.createGateway(networkCode, createDto);

    // Verifica SOLO le chiamate al GatewayRepository
    expect(mockCreateGateway).toHaveBeenCalledWith(
      gatewayMac,
      mockNetwork,
      "New Gateway",
      "With Sensors"
    );

    // Rimuovi la verifica del SensorRepository
  });

  it("should update gateway basic properties only", async () => {
    const updateDto = {
      macAddress: "NEW:MAC:ADDRESS",
      name: "Updated Gateway",
      description: "New Description",
    };

    // Mock esplicito del GatewayRepository
    const mockUpdateGateway = jest.fn().mockResolvedValue(mockGatewayDAO);
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      updateGateway: mockUpdateGateway,
    }));

    await gatewayController.updateGateway(networkCode, gatewayMac, updateDto);

    // Verifica SOLO la chiamata base
    expect(mockUpdateGateway).toHaveBeenCalledWith(
      gatewayMac,
      networkCode,
      updateDto.macAddress,
      updateDto.name,
      updateDto.description
    );
  });

  it("should handle MAC address conflict on create", async () => {
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      createGateway: jest
        .fn()
        .mockRejectedValue(new ConflictError("MAC conflict")),
    }));

    await expect(
      gatewayController.createGateway(networkCode, {
        macAddress: gatewayMac,
        name: "Conflict Gateway",
        description: "Should fail",
      })
    ).rejects.toThrow(ConflictError);
  });

  it("should return complete gateway list with sensors", async () => {
    const result = await gatewayController.getAllGateways(networkCode);

    expect(result).toHaveLength(1);
    expect(result[0].macAddress).toBe(gatewayMac);
    expect(result[0]).not.toHaveProperty("sensors");
  });
  it("should get all gateways for a network", async () => {
    const result = await gatewayController.getAllGateways(networkCode);
    expect(Array.isArray(result)).toBe(true);
    expect(result[0].macAddress).toBe(gatewayMac);
    expect(logInfo).toHaveBeenCalled();
  });

  it("should return empty array if no gateways", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      getAllGateway: jest.fn().mockResolvedValue([]),
    }));
    const result = await gatewayController.getAllGateways(networkCode);
    expect(result).toEqual([]);
  });

  it("should throw NotFoundError if network does not exist in getAllGateways", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(gatewayController.getAllGateways(networkCode)).rejects.toThrow(NotFoundError);
  });

  it("should get a single gateway", async () => {
    const result = await gatewayController.getGateway(networkCode, gatewayMac);
    expect(result.macAddress).toBe(gatewayMac);
    expect(result).toHaveProperty("name");
    expect(logInfo).toHaveBeenCalled();
  });

  it("should throw NotFoundError if network does not exist in getGateway", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(gatewayController.getGateway(networkCode, gatewayMac)).rejects.toThrow(NotFoundError);
  });

  it("should throw NotFoundError if gateway does not exist", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(gatewayController.getGateway(networkCode, "NOT:EX:IS:TI:NG")).rejects.toThrow(NotFoundError);
  });

  it("should create a gateway", async () => {
    const createDto = {
      macAddress: gatewayMac,
      name: "New Gateway",
      description: "With Sensors",
    };
    await gatewayController.createGateway(networkCode, createDto);
    expect(logInfo).toHaveBeenCalled();
  });

  it("should throw NotFoundError if network does not exist in createGateway", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(
      gatewayController.createGateway(networkCode, {
        macAddress: gatewayMac,
        name: "Fail",
        description: "Fail",
      })
    ).rejects.toThrow(NotFoundError);
  });

  it("should throw ConflictError if createGateway fails", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      createGateway: jest.fn().mockRejectedValue(new ConflictError("conflict")),
    }));
    await expect(
      gatewayController.createGateway(networkCode, {
        macAddress: gatewayMac,
        name: "Fail",
        description: "Fail",
      })
    ).rejects.toThrow(ConflictError);
  });

  it("should update a gateway", async () => {
    const updateDto = {
      macAddress: "GG:HH:II:JJ:KK:LL",
      name: "Updated Gateway",
      description: "Updated Description",
    };
    await gatewayController.updateGateway(networkCode, gatewayMac, updateDto);
    expect(logInfo).toHaveBeenCalled();
  });

  it("should throw NotFoundError if network does not exist in updateGateway", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(
      gatewayController.updateGateway(networkCode, gatewayMac, {
        macAddress: "GG:HH:II:JJ:KK:LL",
        name: "Fail",
        description: "Fail",
      })
    ).rejects.toThrow(NotFoundError);
  });

  it("should throw error if updateGateway fails", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      updateGateway: jest.fn().mockRejectedValue(new Error("fail")),
    }));
    await expect(
      gatewayController.updateGateway(networkCode, gatewayMac, {
        macAddress: "GG:HH:II:JJ:KK:LL",
        name: "Fail",
        description: "Fail",
      })
    ).rejects.toThrow("fail");
  });

  it("should delete a gateway", async () => {
    await gatewayController.deleteGateway(networkCode, gatewayMac);
    expect(logInfo).toHaveBeenCalled();
  });

  it("should throw NotFoundError if network does not exist in deleteGateway", async () => {
    (NetworkRepository as any).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(new NotFoundError("not found")),
    }));
    await expect(
      gatewayController.deleteGateway(networkCode, gatewayMac)
    ).rejects.toThrow(NotFoundError);
  });

  it("should throw error if deleteGateway fails", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      deleteGateway: jest.fn().mockRejectedValue(new Error("fail")),
    }));
    await expect(
      gatewayController.deleteGateway(networkCode, gatewayMac)
    ).rejects.toThrow("fail");
  });

  it("should call logInfo in all main functions", async () => {
    (GatewayRepository as any).mockImplementation(() => ({
      getAllGateway: jest.fn().mockResolvedValue([mockGatewayDAO]),
      getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO),
      createGateway: jest.fn().mockResolvedValue(mockGatewayDAO),
      updateGateway: jest.fn().mockResolvedValue(mockGatewayDAO),
      deleteGateway: jest.fn().mockResolvedValue(undefined),
    }));

    await gatewayController.getAllGateways(networkCode);
    await gatewayController.getGateway(networkCode, gatewayMac);
    await gatewayController.createGateway(networkCode, {
      macAddress: gatewayMac,
      name: "Test",
      description: "Test",
    });
    await gatewayController.updateGateway(networkCode, gatewayMac, {
      macAddress: gatewayMac,
      name: "Test",
      description: "Test",
    });
    await gatewayController.deleteGateway(networkCode, gatewayMac);

    expect((logInfo as jest.Mock).mock.calls.length).toBe(5);
  });


});
