import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { BadRequestError } from "@models/errors/BadRequestError";
import { NotFoundError } from "@models/errors/NotFoundError";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockMerge = jest.fn();
const mockFindOneBy = jest.fn(); // necessario per NetworkDAO

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: (entity: any) => {
      if (entity.name === "NetworkDAO") {
        return {
          findOneBy: mockFindOneBy,
        };
      }
      return {
        find: mockFind,
        findOneBy: mockFind,
        save: mockSave,
        remove: mockRemove,
        merge: mockMerge,
      };
    },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockFind.mockReset();
  mockSave.mockReset();
  mockRemove.mockReset();
  mockMerge.mockReset();
  mockFindOneBy.mockReset();
});

describe("GatewayRepository with mocks", () => {
  const repo = new GatewayRepository();

  it("should create a gateway", async () => {
    mockFind.mockResolvedValueOnce([]); // no MAC conflict
    mockFindOneBy.mockResolvedValueOnce({ code: "NET01" }); // network exists

    const input = {
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Gateway 1",
      description: "Edge node",
      network: { code: "NET01" } as NetworkDAO,
    };

    mockSave.mockResolvedValue(input);

    const result = await repo.createGateway(
      input.macAddress,
      input.network,
      input.name,
      input.description
    );

    expect(result).toEqual(input);
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining(input));
  });

  it("should throw ConflictError if mac already exists", async () => {
    mockFind.mockResolvedValueOnce([{ macAddress: "AA:BB:AA:BB:AA:BB" }]);

    await expect(
      repo.createGateway(
        "AA:BB:AA:BB:AA:BB",
        { code: "NET01" } as NetworkDAO,
        "name",
        "desc"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("should throw BadRequestError if fields are missing", async () => {
    await expect(
      repo.createGateway(
        null as any,
        { code: "NET01" } as NetworkDAO,
        "name",
        "desc"
      )
    ).rejects.toThrow(BadRequestError);
  });

  it("should return all gateways for a network", async () => {
    const gw1 = { macAddress: "11:11:11:11:11:11" } as GatewayDAO;
    const gw2 = { macAddress: "22:22:22:22:22:22" } as GatewayDAO;

    mockFind.mockResolvedValueOnce([gw1, gw2]);

    const result = await repo.getAllGateway("NET01");
    expect(result).toHaveLength(2);
    expect(result[0].macAddress).toBe("11:11:11:11:11:11");
  });

  it("should return gateway by mac address", async () => {
    const mockNetwork = { code: "NET01" } as NetworkDAO;
    const gw = { macAddress: "33:33:33:33:33:33" } as GatewayDAO;
    mockFind.mockResolvedValueOnce([gw]);

    const result = await repo.getGatewayByMacAddress("33:33:33:33:33:33",mockNetwork.code);
    expect(result.macAddress).toBe("33:33:33:33:33:33");
  });

  it("should throw NotFoundError if gateway not found by mac", async () => {
    const mockNetwork = { code: "NET01" } as NetworkDAO;
    mockFind.mockResolvedValueOnce([]);

    await expect(repo.getGatewayByMacAddress("NOT_FOUND",mockNetwork.code)).rejects.toThrow(
      NotFoundError
    );
  });

  it("should update a gateway", async () => {
    const existing = {
      macAddress: "44:44:44:44:44:44",
      name: "Old",
      description: "Old desc",
    } as GatewayDAO;

    mockFind.mockResolvedValueOnce([existing]); 
    mockFind.mockResolvedValueOnce([]); 
    mockMerge.mockImplementation((target, source) =>
      Object.assign(target, source)
    );
    mockSave.mockResolvedValue({
      ...existing,
      name: "New",
      description: "New desc",
    });

    const result = await repo.updateGateway(
      "44:44:44:44:44:44",
      "44:44:44:44:44:44",
      "New",
      "New desc"
    );

    expect(result.name).toBe("New");
  });

  it("should throw ConflictError if updating to existing MAC", async () => {
    const original = { macAddress: "00:00:00:00:00:00" } as GatewayDAO;
    const conflicting = { macAddress: "11:11:11:11:11:11" } as GatewayDAO;

    mockFind.mockResolvedValueOnce([original]); 
    mockFind.mockResolvedValueOnce([conflicting]); // conflitto

    await expect(
      repo.updateGateway(
        original.macAddress,
        conflicting.macAddress,
        "name",
        "desc"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("should delete a gateway", async () => {
    const gw = { macAddress: "66:66:66:66:66:66" } as GatewayDAO;

    mockFind.mockResolvedValueOnce([gw]);
    mockRemove.mockResolvedValue(undefined);

    await repo.deleteGateway("66:66:66:66:66:66", "NET01");
    expect(mockRemove).toHaveBeenCalledWith(gw);
  });
});
