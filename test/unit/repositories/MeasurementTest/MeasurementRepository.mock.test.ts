import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { BadRequestError } from "@models/errors/BadRequestError";

const mockFind = jest.fn();
const mockSave = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: (entity: any) => ({
      find: mockFind,
      save: mockSave
    })
  }
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockFind.mockReset();
  mockSave.mockReset();
});

describe("MeasurementRepository with mocks", () => {
  const repo = new MeasurementRepository();

  it("should create a measurement", async () => {
    const input = {
      createdAt: new Date("2024-01-01T00:00:00Z"),
      value: 42,
      sensor: { macAddress: "SENSOR123" } as SensorDAO
    };

    mockSave.mockResolvedValue(input);

    const result = await repo.createMeasurement(
      input.createdAt,
      input.value,
      input.sensor
    );

    expect(result).toEqual(input);
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining(input));
  });

  it("should throw BadRequestError if required fields are missing", async () => {
    await expect(
      repo.createMeasurement(null as any, 10, { macAddress: "SENSOR123" } as SensorDAO)
    ).rejects.toThrow(BadRequestError);

    await expect(
      repo.createMeasurement(new Date(), null as any, { macAddress: "SENSOR123" } as SensorDAO)
    ).rejects.toThrow(BadRequestError);
  });

  it("should return all measurements for a sensor with no date filters", async () => {
    const meas1 = { value: 1, createdAt: new Date("2024-01-01") } as MeasurementDAO;
    const meas2 = { value: 2, createdAt: new Date("2024-01-02") } as MeasurementDAO;

    mockFind.mockResolvedValueOnce([meas1, meas2]);

    const result = await repo.getMeasurementsForSensor("SENSOR123");

    expect(result).toHaveLength(2);
    expect(mockFind).toHaveBeenCalledWith(expect.objectContaining({
      where: { sensor: { macAddress: "SENSOR123" } },
      order: { createdAt: "ASC" }
    }));
  });

  it("should filter measurements by startDate", async () => {
    const startDate = new Date("2024-01-01");
    mockFind.mockResolvedValueOnce([]);

    await repo.getMeasurementsForSensor("SENSOR123", startDate);

    expect(mockFind).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        createdAt: expect.any(Object) 
      }),
      order: { createdAt: "ASC" }
    }));
  });

  it("should filter measurements by endDate", async () => {
    const endDate = new Date("2024-01-10");
    mockFind.mockResolvedValueOnce([]);

    await repo.getMeasurementsForSensor("SENSOR123", undefined, endDate);

    expect(mockFind).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        createdAt: expect.any(Object) 
      }),
      order: { createdAt: "ASC" }
    }));
  });

  it("should filter measurements by startDate and endDate", async () => {
    const startDate = new Date("2024-01-01");
    const endDate = new Date("2024-01-10");

    mockFind.mockResolvedValueOnce([]);

    await repo.getMeasurementsForSensor("SENSOR123", startDate, endDate);

    expect(mockFind).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        createdAt: expect.any(Object) 
      }),
      order: { createdAt: "ASC" }
    }));
  });
});
