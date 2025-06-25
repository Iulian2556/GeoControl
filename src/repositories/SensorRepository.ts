import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import {
  findOrThrowNotFound,
  throwConflictIfFound,
  throwBadRequestIfMissingObject,
  buildParamsObject,
} from "@utils";

export class SensorRepository {
  private repository: Repository<SensorDAO>;

  constructor() {
    this.repository = AppDataSource.getRepository(SensorDAO);
  }

  async getAllSensor(
    gatewayMac: string,
    networkCode: string
  ): Promise<SensorDAO[]> {
    return this.repository.find({
      where: {
        gateway: { macAddress: gatewayMac, network: { code: networkCode } },
      },
    });
  }

  async getSensorByMacAddress(
    macAddress: string,
    gatewayMac: string,
    networkCode: string
  ): Promise<SensorDAO> {
    return findOrThrowNotFound(
      await this.repository.find({
        where: {
          macAddress,
          gateway: { macAddress: gatewayMac, network: { code: networkCode } },
        },
      }),
      () => true,
      `Sensor with macAddress '${macAddress}' not found in gateway '${gatewayMac}' and network '${networkCode}'.`
    );
  }

  async createSensor(
    macAddress: string,
    gateway: GatewayDAO,
    name?: string,
    description?: string,
    variable?: string,
    unit?: string
  ): Promise<SensorDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject(
        { macAddress, gateway },
        { name, description, variable, unit }
      )
    );

    throwConflictIfFound(
      await this.repository.find({ where: { macAddress } }),
      () => true,
      `Sensor with macAddress '${macAddress}' already exists`
    );

    return this.repository.save({
      macAddress: macAddress,
      name: name,
      description: description,
      variable: variable,
      unit: unit,
      gateway: gateway,
    });
  }

  async updateSensor(
    originalMacAddress: string,
    gatewayMac: string,
    networkCode: string,
    macAddress: string,
    name?: string,
    description?: string
  ): Promise<SensorDAO> {
    throwBadRequestIfMissingObject(
      buildParamsObject({ macAddress }, { name, description })
    );

    const gateway = await this.getSensorByMacAddress(
      originalMacAddress,
      gatewayMac,
      networkCode
    );

    if (macAddress !== originalMacAddress) {
      throwConflictIfFound(
        await this.repository.find({ where: { macAddress } }),
        () => true,
        `Sensor with macAddress '${macAddress}' already exists`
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

  async deleteSensor(
    macAddress: string,
    gatewayMac: string,
    networkCode: string
  ): Promise<void> {
    await this.repository.remove(
      await this.getSensorByMacAddress(macAddress, gatewayMac, networkCode)
    );
  }
}
