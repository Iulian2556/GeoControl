import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { findNetworkAndGateway } from "@services/infrastructureService";
import { mapSensorDAOToDTO } from "@services/mapperService";

import { logInfo } from "@services/loggingService";

export async function getAllSensors(
  networkCode: string,
  gatewayMac: string
): Promise<SensorDTO[]> {
  await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  const sensorsDAO = await sensorRepository.getAllSensor(
    gatewayMac,
    networkCode
  );

  logInfo(
    `[SensorController] Fetched ${sensorsDAO.length} sensors for Gateway='${gatewayMac}'.`
  );
  return sensorsDAO.map(mapSensorDAOToDTO);
}

export async function createSensor(
  networkCode: string,
  gatewayMac: string,
  sensorDto: SensorDTO
): Promise<void> {
  const { gateway } = await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  await sensorRepository.createSensor(
    sensorDto.macAddress,
    gateway,
    sensorDto.name,
    sensorDto.description,
    sensorDto.variable,
    sensorDto.unit
  );
  logInfo(
    `[SensorController] Created sensor: MAC='${sensorDto.macAddress}' on Gateway='${gatewayMac}'`
  );
}

export async function getSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<SensorDTO> {
  await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  const sensorDAO = await sensorRepository.getSensorByMacAddress(
    sensorMac,
    gatewayMac,
    networkCode
  );

  logInfo(
    `[SensorController] Fetched sensor: MAC='${sensorMac}' from Gateway='${gatewayMac}'`
  );
  return mapSensorDAOToDTO(sensorDAO);
}

export async function updateSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  sensorDto: SensorDTO
): Promise<void> {
  await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  const sensor = await sensorRepository.updateSensor(
    sensorMac,
    gatewayMac,
    networkCode,
    sensorDto.macAddress,
    sensorDto.name,
    sensorDto.description
  );
  logInfo(
    `[SensorController] Updated sensor: MAC='${sensorMac}' on Gateway='${gatewayMac}'`
  );
}

export async function deleteSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<void> {
  await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  const sensor = await sensorRepository.deleteSensor(
    sensorMac,
    gatewayMac,
    networkCode
  );
  logInfo(
    `[SensorController] Deleted sensor: MAC='${sensorMac}' from Gateway='${gatewayMac}'`
  );
}
