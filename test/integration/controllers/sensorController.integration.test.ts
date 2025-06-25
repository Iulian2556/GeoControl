
import * as sensorController from "@controllers/sensorController";
import { SensorRepository } from "@repositories/SensorRepository";
import { findNetworkAndGateway } from "@services/infrastructureService";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { mapSensorDAOToDTO } from "@services/mapperService";

jest.mock("@repositories/SensorRepository");
jest.mock("@services/infrastructureService");
jest.mock("@services/mapperService");

describe("SensorController integration", () => {
  const networkCode = "NET01";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("getAllSensors: should return mapped DTOs from DAOs", async () => {
    const fakeSensorsDAO = [
      { macAddress: sensorMac, name: "Sensor 1", description: "Desc 1", variable: "Temperature", unit: "Celsius" }
    ];

    const expectedDTOs: SensorDTO[] = [
      { macAddress: sensorMac, name: "Sensor 1", description: "Desc 1", variable: "Temperature", unit: "Celsius" }
    ];

    (findNetworkAndGateway as jest.Mock).mockResolvedValue({ gateway: { macAddress: gatewayMac, name: "Gateway 1" } });
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getAllSensor: jest.fn().mockResolvedValue(fakeSensorsDAO)
    }));
    (mapSensorDAOToDTO as jest.Mock).mockImplementation((dao) => dao);

    const result = await sensorController.getAllSensors(networkCode, gatewayMac);

    expect(result).toEqual(expectedDTOs);
  });

  it("createSensor: should call repository with correct parameters", async () => {
    const fakeSensorDTO: SensorDTO = {
      macAddress: sensorMac,
      name: "New Sensor",
      description: "New Sensor Description",
      variable: "Temperature",
      unit: "Celsius"
    };

    const fakeGateway = { macAddress: gatewayMac, name: "Gateway 1" };

    const mockCreateSensor = jest.fn().mockResolvedValue(undefined);

    (findNetworkAndGateway as jest.Mock).mockResolvedValue({ gateway: fakeGateway });
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      createSensor: mockCreateSensor
    }));

    await sensorController.createSensor(networkCode, gatewayMac, fakeSensorDTO);

    expect(mockCreateSensor).toHaveBeenCalledWith(
      fakeSensorDTO.macAddress,
      fakeGateway,
      fakeSensorDTO.name,
      fakeSensorDTO.description,
      fakeSensorDTO.variable,
      fakeSensorDTO.unit
    );
  });

  it("getSensor: should return mapped DTO from DAO", async () => {
    const fakeSensorDAO = {
      macAddress: sensorMac,
      name: "Sensor 1",
      description: "Desc 1",
      variable: "Temperature",
      unit: "Celsius"
    };

    const expectedDTO: SensorDTO = {
      macAddress: sensorMac,
      name: "Sensor 1",
      description: "Desc 1",
      variable: "Temperature",
      unit: "Celsius"
    };

    (findNetworkAndGateway as jest.Mock).mockResolvedValue({ gateway: { macAddress: gatewayMac, name: "Gateway 1" } });
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensorDAO)
    }));
    (mapSensorDAOToDTO as jest.Mock).mockImplementation((dao) => dao);

    const result = await sensorController.getSensor(networkCode, gatewayMac, sensorMac);

    expect(result).toEqual(expectedDTO);
  });

  it("updateSensor: should call repository with correct parameters", async () => {
    const fakeSensorDTO: SensorDTO = {
      macAddress: sensorMac,
      name: "Updated Sensor",
      description: "Updated Description",
      variable: "Temperature",
      unit: "Celsius"
    };

    const mockUpdateSensor = jest.fn().mockResolvedValue(undefined);

    (findNetworkAndGateway as jest.Mock).mockResolvedValue({ gateway: { macAddress: gatewayMac, name: "Gateway 1" } });
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      updateSensor: mockUpdateSensor
    }));

    await sensorController.updateSensor(networkCode, gatewayMac, sensorMac, fakeSensorDTO);

    expect(mockUpdateSensor).toHaveBeenCalledWith(
      sensorMac,
      gatewayMac,
      networkCode, 
      fakeSensorDTO.macAddress,
      fakeSensorDTO.name,
      fakeSensorDTO.description
    );
  });

  it("deleteSensor: should call repository with correct parameters", async () => {
    const mockDeleteSensor = jest.fn().mockResolvedValue(undefined);

    (findNetworkAndGateway as jest.Mock).mockResolvedValue({ gateway: { macAddress: gatewayMac, name: "Gateway 1" } });
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      deleteSensor: mockDeleteSensor
    }));

    await sensorController.deleteSensor(networkCode, gatewayMac, sensorMac);

    expect(mockDeleteSensor).toHaveBeenCalledWith(sensorMac, gatewayMac, networkCode);
  });
});
