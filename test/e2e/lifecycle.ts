import {
  initializeTestDataSource,
  closeTestDataSource,
} from "@test/setup/test-datasource";
import { UserRepository } from "@repositories/UserRepository";
import { UserType } from "@models/UserType";
import {
  createTestNetwork,
  createTestGateway,
  createTestSensor,
  createTestMeasurements,
} from "@test/e2e/e2e_utils";

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator,
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer },
};

export const TEST_NETWORK = {
  n1: {
    code: "NET01",
    name: "Alp Monitor",
    description: "Alpine Weather Monitoring Network",
  },
  n2: {
    code: "NET02",
    name: "River Watch",
    description: "River Water Quality Monitoring System",
  },
};

export const TEST_GATEWAY = {
  g1: {
    macAddress: "94:3F:BE:4C:4A:79",
    name: "GW01",
    description: "on-field aggregation node",
  },
  g2: {
    macAddress: "A2:75:B3:F7:E2:35",
    name: "GW02",
    description: "Main field gateway",
  },
};

export const TEST_SENSORS = {
  s1: {
    macAddress: "71:B1:CE:01:C6:A9",
    name: "TH01",
    description: "External thermometer",
    variable: "temperature",
    unit: "C",
  },
  s2: {
    macAddress: "BB:CC:DD:EE:FF:AA",
    name: "TH02",
    description: "Internal thermometer",
    variable: "temperature",
    unit: "C",
  },
};

export const TEST_MEASUREMENTS = [
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 25 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 35 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 10 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 16 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 28 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 14 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: -50 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 21 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: -31 },
  { createdAt: new Date("2025-01-18T16:00:00+01:00"), value: 256 }, // outlier
  { createdAt: new Date("2025-02-18T16:00:00+01:00"), value: 10 },
  { createdAt: new Date("2025-02-18T16:00:00+01:00"), value: 12 },
  { createdAt: new Date("2025-02-18T16:00:00+01:00"), value: 14 },
  { createdAt: new Date("2025-02-18T16:00:00+01:00"), value: -150 }, // outlier
  { createdAt: new Date("2025-02-18T16:00:00+01:00"), value: 15 },
];

export async function beforeAllE2e(options?: {
  withNetwork?: boolean;
  withGateway?: boolean;
  withSensor?: boolean;
  withMeasurement?: boolean;
}) {
  await initializeTestDataSource();
  await createTestUsers();

  // Determine the most specific entity requested
  const needsSensor = options?.withSensor || options?.withMeasurement;
  const needsGateway = needsSensor || options?.withGateway;
  const needsNetwork = needsGateway || options?.withNetwork;

  if (!needsNetwork) return;
  const network = await createTestNetwork(TEST_NETWORK.n1);
  await createTestNetwork(TEST_NETWORK.n2);

  if (!needsGateway) return;
  const gateway = await createTestGateway(TEST_GATEWAY.g1, network);
  await createTestGateway(TEST_GATEWAY.g2, network);

  if (!needsSensor) return;
  const sensor = await createTestSensor(TEST_SENSORS.s1, gateway);
  await createTestSensor(TEST_SENSORS.s2, gateway);

  if (!options?.withMeasurement) return;
  await createTestMeasurements(TEST_MEASUREMENTS, sensor);
}

async function createTestUsers() {
  const userRepo = new UserRepository();
  await userRepo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await userRepo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await userRepo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );
}

export async function afterAllE2e() {
  await closeTestDataSource();
}
