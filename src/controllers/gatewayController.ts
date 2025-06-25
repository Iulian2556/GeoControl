import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayRepository } from "@repositories/GatewayRepository";

import { mapGatewayDAOToDTO } from "@services/mapperService";
import { findNetworkByCode } from "@services/infrastructureService";

import { logInfo } from "@services/loggingService";

export async function getAllGateways(
  networkCode: string
): Promise<GatewayDTO[]> {
  await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  const gatewaysDAO = await gatewayRepository.getAllGateway(networkCode);

  logInfo(
    `[GatewayController] Fetched ${gatewaysDAO.length} gateways for Network='${networkCode}'.`
  );
  return gatewaysDAO.map(mapGatewayDAOToDTO);
}

export async function createGateway(
  networkCode: string,
  gatewayDto: GatewayDTO
): Promise<void> {
  const network = await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  await gatewayRepository.createGateway(
    gatewayDto.macAddress,
    network,
    gatewayDto.name,
    gatewayDto.description
  );
  logInfo(
    `[GatewayController] Created gateway: MacAddress '${gatewayDto.macAddress}'.`
  );
}

export async function getGateway(
  networkCode: string,
  macAddress: string
): Promise<GatewayDTO> {
  await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  const gatewayDAO = await gatewayRepository.getGatewayByMacAddress(
    macAddress,
    networkCode
  );
  logInfo(
    `[GatewayController] Fetched gateway: MAC='${macAddress}' from Network='${networkCode}'`
  );
  return mapGatewayDAOToDTO(gatewayDAO);
}

export async function updateGateway(
  networkCode: string,
  macAddress: string,
  gatewayDto: GatewayDTO
): Promise<void> {
  await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  await gatewayRepository.updateGateway(
    macAddress,
    networkCode,
    gatewayDto.macAddress,
    gatewayDto.name,
    gatewayDto.description
  );
  logInfo(
    `[GatewayController] Updated gateway: MAC='${macAddress}' in Network='${networkCode}'`
  );
}

export async function deleteGateway(
  networkCode: string,
  macAddress: string
): Promise<void> {
  await findNetworkByCode(networkCode);

  const gatewayRepository = new GatewayRepository();
  await gatewayRepository.deleteGateway(macAddress, networkCode);
  logInfo(
    `[GatewayController] Deleted gateway: MAC='${macAddress}' from Network='${networkCode}'`
  );
}
