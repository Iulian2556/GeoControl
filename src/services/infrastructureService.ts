import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";

export async function findNetworkByCode(
  networkCode: string
): Promise<NetworkDAO> {
  const networkRepository = new NetworkRepository();
  return await networkRepository.getNetworkByCode(networkCode);
}

export async function findNetworkAndGateway(
  networkCode: string,
  gatewayMac: string
): Promise<{ network: NetworkDAO; gateway: GatewayDAO }> {
  const network = await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  const gateway = await gatewayRepository.getGatewayByMacAddress(
    gatewayMac,
    networkCode
  );

  return { network, gateway };
}

export async function findNetworkAndSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<{ network: NetworkDAO; sensor: SensorDAO }> {
  const { network } = await findNetworkAndGateway(networkCode, gatewayMac);

  const sensorRepository = new SensorRepository();
  const sensor = await sensorRepository.getSensorByMacAddress(
    sensorMac,
    gatewayMac,
    networkCode
  );

  return { network, sensor };
}
