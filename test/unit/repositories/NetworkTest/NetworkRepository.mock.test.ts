import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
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
      merge: mockMerge
    })
  }
}));

describe("NetworkRepository: mocked database", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
    mockFind.mockReset();
    mockSave.mockReset();
    mockRemove.mockReset();
    mockMerge.mockReset();

  });

  //CREATE NETWORK TEST
  it("createNetwork: should save and return new network", async () => {
  mockFind.mockResolvedValue([]); // Nessun conflitto

  const toSave = {
    code: "NET01",
    name: "Created",
    description: "Network created"
  };

  const saved = new NetworkDAO();
  saved.code = "NET01";
  saved.name = "Created";
  saved.description = "Network created";

  mockSave.mockResolvedValue(saved);

  
  const result = await repo.createNetwork(toSave.code, toSave.name, toSave.description);

  expect(mockSave).toHaveBeenCalledWith(toSave);
  expect(result.code).toBe("NET01");
});

  
  it("createNetwork: should throw BadRequest if fields missing", async () => {

    await expect(repo.createNetwork(undefined as any, "name", "desc")).rejects.toThrow(BadRequestError);
  });

  /*
  it("createNetwork: should throw BadRequest if code is not alphanumeric", async () => {
    const invalidCode = "DROP?TABLE#";
    const name = "Unsafe";
    const description = "Contains invalid characters";

    await expect(
      repo.createNetwork(invalidCode, name, description)
    ).rejects.toThrow(BadRequestError);
  });
  */

  it("createNetwork: should throw ConflictError if network exists", async () => {
    const existing = new NetworkDAO();
    existing.code = "NET01";

    mockFind.mockResolvedValue([existing]); // già esiste

    await expect(
      repo.createNetwork("NET01", "Name", "Desc")
    ).rejects.toThrow(ConflictError);
  });


  



// UPDATE NETWORK TEST
  it("update network", async () => {
    const existing = new NetworkDAO();
    existing.code = "NET01";
    existing.name = "Old";
    existing.description = "Old description";

    mockFind.mockResolvedValueOnce([existing]);

    mockFind.mockResolvedValueOnce([]);

    // Mock merge -< modifica l'oggetto esistente 
    mockMerge.mockImplementation((target, source) => {
      Object.assign(target, source);
      return target;
    });

    
    mockSave.mockResolvedValue(existing);

    const result = await repo.updateNetwork("NET01", "NET02", "Updated", "New");

    expect(mockMerge).toHaveBeenCalledWith(existing, {
      code: "NET02",
      name: "Updated",
      description: "New"
    });

    expect(mockSave).toHaveBeenCalledWith(existing);

    expect(result.code).toBe("NET02");
    expect(result.name).toBe("Updated");
    expect(result.description).toBe("New");
  });



  it("update network: not found", async () => {
    mockFind.mockResolvedValueOnce([]); 

    await expect(
      repo.updateNetwork("OLD", "NEW", "Name", "Desc")
    ).rejects.toThrow(NotFoundError);
  });


  it("update network: conflict with another code", async () => {
    const existing = new NetworkDAO();
    existing.code = "NET01";

    mockFind.mockResolvedValueOnce([existing]);            
    mockFind.mockResolvedValueOnce([{ code: "NET02" }]);   

    await expect(
      repo.updateNetwork("NET01", "NET02", "Dup", "Conflict")
    ).rejects.toThrow(ConflictError);
  });



  /*
  it("update network: should throw BadRequest if new code is not alphanumeric", async () => {
    const existing = new NetworkDAO();
    existing.code = "OLD";
    existing.name = "SafeName";
    existing.description = "Safe description";

    mockFind.mockResolvedValueOnce([existing]); 

    const invalidCode = "#D?ROP"; 
    const validName = "SafeName";
    const validDescription = "Safe description";

    await expect(
      repo.updateNetwork("OLD", invalidCode, validName, validDescription)
    ).rejects.toThrow(BadRequestError);
  });
  */




  // DELETE NETWORK TEST
  it("delete network", async () => {
    const toDelete = new NetworkDAO();
    toDelete.code = "NET_DEL";

    mockFind.mockResolvedValue([toDelete]);
    mockRemove.mockResolvedValue(undefined);

    await repo.deleteNetwork("NET_DEL");

    expect(mockRemove).toHaveBeenCalledWith(toDelete);
  });

  it("delete network: not found", async () => {
    mockFind.mockResolvedValue([]);

    await expect(repo.deleteNetwork("NOT_EXIST")).rejects.toThrow(NotFoundError);
  });



  // getAllNetworks TEST
  it("getAllNetworks: should return all networks", async () => {
    const net1 = new NetworkDAO();
    net1.code = "NET01";
    net1.name = "Main";
    net1.description = "First network";

    const net2 = new NetworkDAO();
    net2.code = "NET02";
    net2.name = "Backup";
    net2.description = "Second network";

    mockFind.mockResolvedValue([net1, net2]);

    const result = await repo.getAllNetworks();

    expect(result).toHaveLength(2);
    expect(result[0].code).toBe("NET01");
    expect(result[1].code).toBe("NET02");
  });


  //getNetworkByCode TEST
  it("getNetworkByCode: should return network when found", async () => {
    const found = new NetworkDAO();
    found.code = "NET01";
    found.name = "Found";
    found.description = "Description";

    mockFind.mockResolvedValue([found]);

    const result = await repo.getNetworkByCode("NET01");

    expect(result).toBe(found);
  });


  it("getNetworkByCode: should throw NotFoundError when not found", async () => {
    mockFind.mockResolvedValue([]);

    await expect(repo.getNetworkByCode("MISSING")).rejects.toThrow(NotFoundError);
  });




});


