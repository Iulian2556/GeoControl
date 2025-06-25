import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import {
  findOrThrowNotFound,
  throwConflictIfFound,
  throwBadRequestIfMissingObject,
  buildParamsObject,
} from "@utils";

export class GatewayRepository {
  private repository: Repository<GatewayDAO>;

  constructor() {
    this.repository = AppDataSource.getRepository(GatewayDAO);
  }

  async getAllGateway(networkCode: string): Promise<GatewayDAO[]> {
    return this.repository.find({
      where: { network: { code: networkCode } },
    });
  }

  async getGatewayByMacAddress(
    macAddress: string,
    networkCode: string
  ): Promise<GatewayDAO> {
    return findOrThrowNotFound(
      await this.repository.find({
        where: { macAddress, network: { code: networkCode } },
      }),
      () => true,
      `Gateway with macAddress '${macAddress}' not found`
    );
  }

  async createGateway(
    macAddress: string,
    network: NetworkDAO,
    name?: string,
    description?: string
  ): Promise<GatewayDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject({ macAddress, network }, { name, description })
    );

    throwConflictIfFound(
      await this.repository.find({ where: { macAddress } }),
      () => true,
      `Gateway with macAddress '${macAddress}' already exists`
    );

    return this.repository.save({
      macAddress: macAddress,
      name: name,
      description: description,
      network: network,
    });
  }

  async updateGateway(
    originalMacAddress: string,
    networkCode: string,
    macAddress: string,
    name?: string,
    description?: string
  ): Promise<GatewayDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject({ macAddress }, { name, description })
    );

    const gateway = await this.getGatewayByMacAddress(
      originalMacAddress,
      networkCode
    );

    if (macAddress !== originalMacAddress) {
      throwConflictIfFound(
        await this.repository.find({ where: { macAddress } }),
        () => true,
        `Gateway with macAddress '${macAddress}' already exists`
      );
    }

    // Merge the new fields into the fetched gateway entity.
    this.repository.merge(gateway, {
      macAddress: macAddress,
      name: name,
      description: description,
    });

    // Save the updated gateway entity.
    return this.repository.save(gateway);
  }

  async deleteGateway(macAddress: string, networkCode: string): Promise<void> {
    await this.repository.remove(
      await this.getGatewayByMacAddress(macAddress, networkCode)
    );
  }
}
