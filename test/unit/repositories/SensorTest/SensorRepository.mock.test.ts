import { SensorRepository } from "@repositories/SensorRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { BadRequestError } from "@models/errors/BadRequestError";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockMerge = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove,
      merge: mockMerge,
    }),
  },
}));

describe("SensorRepository: mocked", () => {
  const repo = new SensorRepository();

  beforeEach(() => {
    jest.clearAllMocks();
    mockFind.mockReset();
    mockSave.mockReset();
    mockRemove.mockReset();
    mockMerge.mockReset();
  });

  it("createSensor: should throw BadRequest if missing fields", async () => {
    const gateway = new GatewayDAO();
    await expect(
      repo.createSensor(undefined as any, gateway, "", "", "", "")
    ).rejects.toThrow(BadRequestError);
  });

  it("createSensor: should throw ConflictError if macAddress exists", async () => {
    mockFind.mockResolvedValue([{ macAddress: "AA:BB:CC" }]);
    const gateway = new GatewayDAO();
    await expect(
      repo.createSensor("AA:BB:CC", gateway, "Name", "Desc", "Temp", "°C")
    ).rejects.toThrow(ConflictError);
  });

  it("createSensor: should create a new sensor", async () => {
    mockFind.mockResolvedValue([]); // no conflict

    const saved = new SensorDAO();
    saved.macAddress = "AA:BB:CC";
    saved.name = "Sensor";
    saved.description = "Desc";
    saved.variable = "Temp";
    saved.unit = "°C";
    saved.gateway = new GatewayDAO();

    mockSave.mockResolvedValue(saved);

    const result = await repo.createSensor(
      saved.macAddress,
      saved.gateway,
      saved.name,
      saved.description,
      saved.variable,
      saved.unit
    );

    expect(result.macAddress).toBe("AA:BB:CC");
    expect(mockSave).toHaveBeenCalled();
  });

  it("createSensor: should accept valid MAC address (min length check)", async () => {
    mockFind.mockResolvedValue([]); 

    const sensor = new SensorDAO();
    sensor.macAddress = "71:B1:CE:01:C6:A9";
    sensor.name = "Temp Sensor";
    sensor.description = "Room temp";
    sensor.variable = "Temperature";
    sensor.unit = "°C";
    sensor.gateway = new GatewayDAO();

    mockSave.mockResolvedValue(sensor);

    const result = await repo.createSensor(
      sensor.macAddress,
      sensor.gateway,
      sensor.name,
      sensor.description,
      sensor.variable,
      sensor.unit
    );

    expect(typeof result.macAddress).toBe("string");
    expect(result.macAddress.length).toBeGreaterThan(0);
  });

  it("createSensor: should throw BadRequest for invalid MAC format", async () => {
    const gateway = new GatewayDAO();
    await expect(
      repo.createSensor("", gateway, "Name", "Desc", "Temp", "°C")
    ).rejects.toThrow(BadRequestError);
  });

  it("getSensorByMacAddress: should throw if not found", async () => {
    const gateway = "GATEWAY_MAC";
    const network = "NETWORK";
    mockFind.mockResolvedValue([]);
    await expect(repo.getSensorByMacAddress("MISSING",gateway,network)).rejects.toThrow(
      NotFoundError
    );
  });

  it("getAllSensor: should return all sensors linked to a gateway MAC", async () => {
    const gatewayMac = "GW123";
    const networkCode = "NETWORK";
    const gateway = new GatewayDAO();
    gateway.macAddress = gatewayMac;

    const sensor1 = new SensorDAO();
    sensor1.macAddress = "SEN01";
    sensor1.gateway = gateway;

    const sensor2 = new SensorDAO();
    sensor2.macAddress = "SEN02";
    sensor2.gateway = gateway;

    mockFind.mockResolvedValue([sensor1, sensor2]);

    const result = await repo.getAllSensor(gatewayMac, networkCode);

    expect(mockFind).toHaveBeenCalledWith({
      where: {
        gateway: {
          macAddress: gatewayMac,
          network: { code: networkCode },
        },
      },
    });

    expect(result).toHaveLength(2);
    expect(result[0].macAddress).toBe("SEN01");
    expect(result[1].macAddress).toBe("SEN02");
  });

  it("updateSensor: should throw ConflictError if new MAC already exists", async () => {
    const existing = new SensorDAO();
    existing.macAddress = "AA:BB:CC";
    mockFind.mockResolvedValueOnce([existing]); 
    mockFind.mockResolvedValueOnce([{ macAddress: "NEW" }]); // conflitto

    await expect(
      repo.updateSensor("AA:BB:CC", "NEW", "Updated", "Desc")
    ).rejects.toThrow(ConflictError);
  });

  it("deleteSensor: should call remove on found sensor", async () => {
    const sensor = new SensorDAO();
    sensor.macAddress = "AA:BB:CC";
    const gateway = "GW123";
    const network = "NETWORK";

    mockFind.mockResolvedValueOnce([sensor]);
    mockRemove.mockResolvedValue(undefined);

    await repo.deleteSensor("AA:BB:CC",gateway,network);

    expect(mockRemove).toHaveBeenCalledWith(sensor);
  });

  //getAllSensor TEST
  it("getAllSensor: should return all sensors linked to a gateway MAC", async () => {
    const gatewayMac = "GW123";
    const networkCode = "NETWORK";
    const gateway = new GatewayDAO();
    gateway.macAddress = gatewayMac;

    const sensor1 = new SensorDAO();
    sensor1.macAddress = "SEN01";
    sensor1.gateway = gateway;

    const sensor2 = new SensorDAO();
    sensor2.macAddress = "SEN02";
    sensor2.gateway = gateway;

    mockFind.mockResolvedValue([sensor1, sensor2]);

    const result = await repo.getAllSensor(gatewayMac,networkCode);

    expect(mockFind).toHaveBeenCalledWith({
      where: { gateway: { macAddress: gatewayMac, network: { code: networkCode } } },
    });

    expect(result).toHaveLength(2);
    expect(result[0].macAddress).toBe("SEN01");
    expect(result[1].macAddress).toBe("SEN02");
  });
  it("updateSensor: should update sensor without changing macAddress", async () => {
    const existingSensor = new SensorDAO();
    existingSensor.macAddress = "AA:BB:CC";
    existingSensor.name = "Old Name";
    existingSensor.description = "Old Desc";

    mockFind.mockResolvedValueOnce([existingSensor]); // getSensorByMacAddress

    mockSave.mockResolvedValue({
      ...existingSensor,
      name: "New Name",
      description: "New Desc",
    });

    const result = await repo.updateSensor(
      "AA:BB:CC",
      "GW123",
      "NET01",
      "AA:BB:CC", // same macAddress
      "New Name",
      "New Desc"
    );

    expect(result.name).toBe("New Name");
    expect(result.description).toBe("New Desc");
    expect(mockSave).toHaveBeenCalled();
  });

  
});
