
import * as networkController from "@controllers/networkController";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Network as NetworkDTO } from "@dto/Network";

jest.mock("@repositories/NetworkRepository");

describe("NetworkController integration", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("getAllNetworks: should return mapped DTOs from DAOs", async () => {
    const fakeNetworksDAO = [
      { code: "NET01", name: "Network 1", description: "Description 1" },
      { code: "NET02", name: "Network 2", description: "Description 2" }
    ];

    const expectedDTOs: NetworkDTO[] = fakeNetworksDAO.map(dao => ({
      code: dao.code,
      name: dao.name,
      description: dao.description
    }));

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getAllNetworks: jest.fn().mockResolvedValue(fakeNetworksDAO)
    }));

    const result = await networkController.getAllNetworks();

    expect(result).toEqual(expectedDTOs);
  });

  it("createNetwork: should call repository with correct parameters", async () => {
    const newNetwork: NetworkDTO = {
      code: "NET03",
      name: "New Network",
      description: "New Description"
    };

    const mockCreateNetwork = jest.fn().mockResolvedValue(undefined);
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      createNetwork: mockCreateNetwork
    }));

    await networkController.createNetwork(newNetwork);

    expect(mockCreateNetwork).toHaveBeenCalledWith(
      newNetwork.code,
      newNetwork.name,
      newNetwork.description
    );
  });

  it("getNetwork: should return mapped DTO from DAO", async () => {
    const fakeNetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test Description"
    };

    const expectedDTO: NetworkDTO = {
      code: "NET01",
      name: "Test Network",
      description: "Test Description"
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(fakeNetworkDAO)
    }));

    const result = await networkController.getNetwork("NET01");

    expect(result).toEqual(expectedDTO);
  });

  it("updateNetwork: should call repository with correct parameters", async () => {
    const updatedNetwork: NetworkDTO = {
      code: "NET01",
      name: "Updated Network",
      description: "Updated Description"
    };

    const mockUpdateNetwork = jest.fn().mockResolvedValue(undefined);
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      updateNetwork: mockUpdateNetwork
    }));

    await networkController.updateNetwork("NET01", updatedNetwork);

    expect(mockUpdateNetwork).toHaveBeenCalledWith(
      "NET01",
      updatedNetwork.code,
      updatedNetwork.name,
      updatedNetwork.description
    );
  });

  it("deleteNetwork: should call repository with correct parameters", async () => {
    const mockDeleteNetwork = jest.fn().mockResolvedValue(undefined);
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      deleteNetwork: mockDeleteNetwork
    }));

    await networkController.deleteNetwork("NET01");

    expect(mockDeleteNetwork).toHaveBeenCalledWith("NET01");
  });
});
