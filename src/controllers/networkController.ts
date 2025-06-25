//src/controllers/networkController.ts
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";

import { logInfo } from "@services/loggingService";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepository = new NetworkRepository();
  const networksDAO = await networkRepository.getAllNetworks();
  logInfo(`[NetworkController] Fetched ${networksDAO.length} networks.`);
  return networksDAO.map(mapNetworkDAOToDTO);
}

export async function createNetwork(networkDto: NetworkDTO): Promise<void> {
  const networkRepository = new NetworkRepository();
  await networkRepository.createNetwork(
    networkDto.code,
    networkDto.name,
    networkDto.description
  );
  logInfo(`[NetworkController] Created network: Code='${networkDto.code}'`);
}

export async function getNetwork(code: string): Promise<NetworkDTO> {
  const networkRepository = new NetworkRepository();
  const networkDAO = await networkRepository.getNetworkByCode(code);
  logInfo(`[NetworkController] Fetched network: Code='${code}'`);
  return mapNetworkDAOToDTO(networkDAO);
}

export async function updateNetwork(
  code: string,
  networkDto: NetworkDTO
): Promise<void> {
  const networkRepository = new NetworkRepository();
  await networkRepository.updateNetwork(
    code,
    networkDto.code,
    networkDto.name,
    networkDto.description
  );
  logInfo(`[NetworkController] Updated network: Code='${code}'`);
}

export async function deleteNetwork(code: string): Promise<void> {
  const networkRepository = new NetworkRepository();
  await networkRepository.deleteNetwork(code);
  logInfo(`[NetworkController] Deleted network: Code='${code}'`);
}
