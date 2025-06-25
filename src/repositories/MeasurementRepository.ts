import { AppDataSource } from "@database";
import { Between, FindOptionsWhere, Repository } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

import { throwBadRequestIfMissingObject } from "@utils";

export class MeasurementRepository {
  private repository: Repository<MeasurementDAO>;

  constructor() {
    this.repository = AppDataSource.getRepository(MeasurementDAO);
  }

  async getMeasurementsForSensor(
    sensorMac: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDAO[]> {
    // Build the where condition dynamically
    const where: FindOptionsWhere<MeasurementDAO> = {
      sensor: { macAddress: sensorMac },
    };

    // Add date range filter if dates are provided
    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
    } else if (startDate) {
      where.createdAt = Between(startDate, new Date()); // from startDate until now
    } else if (endDate) {
      where.createdAt = Between(new Date(0), endDate); // from epoch until endDate
    }

    return this.repository.find({
      where,
      order: { createdAt: "ASC" },
    });
  }

  async createMeasurement(
    createdAt: Date,
    value: number,
    sensor: SensorDAO
  ): Promise<MeasurementDAO> {
    throwBadRequestIfMissingObject({ createdAt, value });

    return this.repository.save({
      value: value,
      createdAt: createdAt,
      sensor: sensor,
    });
  }
}
