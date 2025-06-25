import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { Network as NetworkDTO } from "@dto/Network";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { Measurement as MeasurementDTO } from "@dto/Measurement";

export async function createTestNetwork(
  testNetwork: NetworkDTO
): Promise<NetworkDAO> {
  const networkRepo = new NetworkRepository();
  const network = await networkRepo.createNetwork(
    testNetwork.code,
    testNetwork.name,
    testNetwork.description
  );
  return network;
}

export async function createTestGateway(
  testGateway: GatewayDTO,
  network: NetworkDAO
): Promise<GatewayDAO> {
  const gatewayRepo = new GatewayRepository();
  const gateway = await gatewayRepo.createGateway(
    testGateway.macAddress,
    network,
    testGateway.name,
    testGateway.description
  );
  return gateway;
}

export async function createTestSensor(
  testSensor: SensorDTO,
  gateway: GatewayDAO
): Promise<SensorDAO> {
  const sensorRepo = new SensorRepository();
  const sensor = await sensorRepo.createSensor(
    testSensor.macAddress,
    gateway,
    testSensor.name,
    testSensor.description,
    testSensor.variable,
    testSensor.unit
  );
  return sensor;
}

export async function createTestMeasurements(
  testMeasurements: MeasurementDTO[],
  sensor: SensorDAO
): Promise<void> {
  const measureRepo = new MeasurementRepository();
  await Promise.all(
    testMeasurements.map((m) =>
      measureRepo.createMeasurement(m.createdAt, m.value, sensor)
    )
  );
}

function expectErrorDTO(
  res: any,
  expectedCode: number,
  expectedName?: string
): void {
  expect(res.status).toBe(expectedCode);
  expect(res.body).toHaveProperty("code", expectedCode);
  expect(res.body).toHaveProperty("name");
  if (expectedName) expect(res.body.name).toBe(expectedName);
  expect(res.body).toHaveProperty("message");
}

export function expectError400(res: any): void {
  expectErrorDTO(res, 400);
}
export function expectError401(res: any): void {
  expectErrorDTO(res, 401, "UnauthorizedError");
}
export function expectError403(res: any): void {
  expectErrorDTO(res, 403, "InsufficientRightsError");
}
export function expectError404(res: any): void {
  expectErrorDTO(res, 404, "NotFoundError");
}
export function expectError409(res: any): void {
  expectErrorDTO(res, 409, "ConflictError");
}
export function expectError500(res: any): void {
  expectErrorDTO(res, 500, "UnauthorizedError");
}
