//src/services/NetworkRepository.ts
import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { BadRequestError } from "@errors/BadRequestError";
import {
  findOrThrowNotFound,
  throwConflictIfFound,
  throwBadRequestIfMissingObject,
  buildParamsObject,
} from "@utils";

/*
function isAlphanumeric(str: string) {
  return /^[a-zA-Z0-9]+$/.test(str);
}
*/

export class NetworkRepository {
  private repository: Repository<NetworkDAO>;

  constructor() {
    this.repository = AppDataSource.getRepository(NetworkDAO);
  }

  async getAllNetworks(): Promise<NetworkDAO[]> {
    return this.repository.find();
  }

  async getNetworkByCode(code: string): Promise<NetworkDAO> {
    return findOrThrowNotFound(
      await this.repository.find({ where: { code } }),
      () => true,
      `Network with code '${code}' not found`
    );
  }

  async createNetwork(
    code: string,
    name?: string,
    description?: string
  ): Promise<NetworkDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject({ code }, { name, description })
    );
    /*
    if (!isAlphanumeric(code)) {
      throw new BadRequestError(`Code: ${code}. Needs to be a alphanumeric!`);
    }
    */
    throwConflictIfFound(
      await this.repository.find({ where: { code } }),
      () => true,
      `Network with code '${code}' already exists`
    );

    return this.repository.save({
      code: code,
      name: name,
      description: description,
    });
  }

  async updateNetwork(
    originalCode: string,
    code?: string,
    name?: string,
    description?: string
  ): Promise<NetworkDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject({}, { code, name, description })
    );
    /*
    if (!isAlphanumeric(code)) {
      throw new BadRequestError(`Code: ${code}. Needs to be a alphanumeric!`);
    }
    */
    const network = await this.getNetworkByCode(originalCode);

    if (code !== originalCode) {
      throwConflictIfFound(
        await this.repository.find({ where: { code } }),
        () => true,
        `Network with code '${code}' already exists`
      );
    }

    // Merge the new fields into the fetched network entity.
    this.repository.merge(network, {
      code: code,
      name: name,
      description: description,
    });

    // Save the updated network entity.
    return this.repository.save(network);
  }

  async deleteNetwork(code: string): Promise<void> {
    await this.repository.remove(await this.getNetworkByCode(code));
  }
}
