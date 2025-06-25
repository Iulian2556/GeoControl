import {
  findNetworkByCode,
  findNetworkAndGateway,
  findNetworkAndSensor,
} from "@services/infrastructureService";

import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NotFoundError } from "@errors/NotFoundError";

jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/SensorRepository");

describe("networkService", () => {
  const mockGetNetworkByCode = jest.fn();
  const mockGetGatewayByMacAddress = jest.fn();
  const mockGetSensorByMacAddress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock implementations for repository classes
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: mockGetNetworkByCode,
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: mockGetGatewayByMacAddress,
    }));

    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: mockGetSensorByMacAddress,
    }));
  });

  describe("findNetworkByCode", () => {
    it("should return network from NetworkRepository", async () => {
      const fakeNetwork = { code: "net123" };
      mockGetNetworkByCode.mockResolvedValue(fakeNetwork);

      const result = await findNetworkByCode("net123");

      expect(mockGetNetworkByCode).toHaveBeenCalledWith("net123");
      expect(result).toBe(fakeNetwork);
    });

    it("should throw NotFoundError if network does not exist", async () => {
      mockGetNetworkByCode.mockRejectedValue(
        new NotFoundError("Network not found")
      );

      await expect(findNetworkByCode("nonexistent")).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe("findNetworkAndGateway", () => {
    it("should return network and gateway", async () => {
      const fakeNetwork = { code: "net123" };
      const fakeGateway = { mac: "00:11:22:33:44:55" };

      // Mock findNetworkByCode called internally
      mockGetNetworkByCode.mockResolvedValue(fakeNetwork);
      mockGetGatewayByMacAddress.mockResolvedValue(fakeGateway);

      const result = await findNetworkAndGateway("net123", "00:11:22:33:44:55");

      expect(mockGetNetworkByCode).toHaveBeenCalledWith("net123");
      expect(mockGetGatewayByMacAddress).toHaveBeenCalledWith(
        "00:11:22:33:44:55", "net123"
      );
      expect(result).toEqual({ network: fakeNetwork, gateway: fakeGateway });
    });

    it("should throw NotFoundError if network does not exist", async () => {
      mockGetNetworkByCode.mockRejectedValue(
        new NotFoundError("Network not found")
      );

      await expect(findNetworkAndGateway("nonexistent", "any")).rejects.toThrow(
        NotFoundError
      );
    });

    it("should throw NotFoundError if gateway does not exist (when network exists)", async () => {
      mockGetNetworkByCode.mockResolvedValue({ code: "net123" });
      mockGetGatewayByMacAddress.mockRejectedValue(
        new NotFoundError("Gateway not found")
      );

      await expect(
        findNetworkAndGateway("net123", "nonexistent")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("findNetworkAndSensor", () => {
    it("should return network and sensor", async () => {
      const fakeNetwork = { code: "net123" };
      const fakeSensor = { mac: "AA:BB:CC:DD:EE:FF" };
      const fakeGatewayMac = "00:11:22:33:44:55";

      // Mock findNetworkByCode e getGatewayByMacAddress per findNetworkAndGateway
      mockGetNetworkByCode.mockResolvedValue(fakeNetwork);
      mockGetGatewayByMacAddress.mockResolvedValue({ mac: fakeGatewayMac });
      mockGetSensorByMacAddress.mockResolvedValue(fakeSensor);

      const result = await findNetworkAndSensor(
        "net123",
        fakeGatewayMac,
        "AA:BB:CC:DD:EE:FF"
      );

      expect(mockGetNetworkByCode).toHaveBeenCalledWith("net123");
      expect(mockGetGatewayByMacAddress).toHaveBeenCalledWith(fakeGatewayMac, "net123");
      expect(mockGetSensorByMacAddress).toHaveBeenCalledWith(
        "AA:BB:CC:DD:EE:FF", fakeGatewayMac, "net123"
      );
      expect(result).toEqual({ network: fakeNetwork, sensor: fakeSensor });
    });

    it("should throw NotFoundError if network does not exist", async () => {
      mockGetNetworkByCode.mockRejectedValue(
        new NotFoundError("Network not found")
      );

      await expect(
        findNetworkAndSensor("nonexistent", "any", "any")
      ).rejects.toThrow(NotFoundError);
    });

    it("should throw NotFoundError if gateway does not exist (when network exists)", async () => {
      mockGetNetworkByCode.mockResolvedValue({ code: "net123" });
      mockGetGatewayByMacAddress.mockRejectedValue(
        new NotFoundError("Gateway not found")
      );

      await expect(
        findNetworkAndSensor("net123", "nonexistent", "any")
      ).rejects.toThrow(NotFoundError);
    });

    it("should throw NotFoundError if sensor does not exist (when network and gateway exist)", async () => {
      mockGetNetworkByCode.mockResolvedValue({ code: "net123" });
      mockGetGatewayByMacAddress.mockResolvedValue({ mac: "gw123" });
      mockGetSensorByMacAddress.mockRejectedValue(
        new NotFoundError("Sensor not found")
      );

      await expect(
        findNetworkAndSensor("net123", "gw123", "nonexistent")
      ).rejects.toThrow(NotFoundError);
    });
  });
});
