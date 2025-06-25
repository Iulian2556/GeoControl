import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { Stats as StatsDTO } from "@dto/Stats";
import {
  findNetworkByCode,
  findNetworkAndSensor,
} from "@services/infrastructureService";
import { calculateStatsAndSetOutliers } from "@services/statsService";
import {
  validateMeasurementNetworkParams,
  validateMeasurementSensorParams,
} from "@services/validationService";
import {
  mapMeasurementDAOToDTO,
  mapMeasurementsToDTO,
  mapStatsToDTO,
} from "@services/mapperService";
import { parseISODateParamToUTC, check_var_invalid } from "@utils";

import { logInfo } from "@services/loggingService";

export async function getMeasurementsForSensorsInNetwork(
  networkCode: string,
  sensorMacsRaw?: string | string[],
  startDateString?: string,
  endDateString?: string
): Promise<MeasurementsDTO[]> {
  const { sensorMacs, startDate, endDate } = validateMeasurementNetworkParams(
    networkCode,
    sensorMacsRaw,
    startDateString,
    endDateString
  );

  const network = await findNetworkByCode(networkCode);

  const sensorsInNetwork = network.gateways
    .flatMap((gw) => gw.sensors) // get all sensors from all gateways
    .filter((sensor) =>
      check_var_invalid(sensorMacs)
        ? true
        : sensorMacs.includes(sensor.macAddress)
    )
    .map((sensor) => sensor.macAddress); // get the MAC address

  const measurementRepository = new MeasurementRepository();

  const measures = await Promise.all(
    sensorsInNetwork.map(async (sensorMac) => {
      // Fetch measurements for the sensor
      const measurementDAOs =
        await measurementRepository.getMeasurementsForSensor(
          sensorMac,
          startDate,
          endDate
        );
      // Map DAOs to DTOs
      const measurements = measurementDAOs.map(mapMeasurementDAOToDTO);
      // Calculate stats and mark outliers
      const stats = calculateStatsAndSetOutliers(
        measurements,
        startDate,
        endDate
      );
      return mapMeasurementsToDTO(sensorMac, stats, measurements);
    })
  );

  logInfo(
    `[MeasurementController] getMeasurementsForSensorsInNetwork: ${networkCode}`
  );
  return measures;
}

export async function getStatsForSensorsInNetwork(
  networkCode: string,
  sensorMacsRaw?: string | string[],
  startDateString?: string,
  endDateString?: string
): Promise<MeasurementsDTO[]> {
  const measures = await getMeasurementsForSensorsInNetwork(
    networkCode,
    sensorMacsRaw,
    startDateString,
    endDateString
  );
  logInfo(
    `[MeasurementController] getStatsForSensorsInNetwork: ${networkCode}`
  );
  return measures.map((m) => mapMeasurementsToDTO(m.sensorMacAddress, m.stats));
}

export async function getOutliersForSensorsInNetwork(
  networkCode: string,
  sensorMacsRaw?: string | string[],
  startDateString?: string,
  endDateString?: string
): Promise<MeasurementsDTO[]> {
  const measures = await getMeasurementsForSensorsInNetwork(
    networkCode,
    sensorMacsRaw,
    startDateString,
    endDateString
  );
  logInfo(
    `[MeasurementController] getOutliersForSensorsInNetwork: ${networkCode}`
  );

  return measures.map((m) => {
    /*
    return mapMeasurementsToDTO(
      m.sensorMacAddress,
      m.stats,
      m.measurements?.filter((m) => m.isOutlier)
    );
    */
    // /*
    return {
      sensorMacAddress: m.sensorMacAddress,
      stats: m.stats,
      measurements: (m.measurements || []).filter((m) => m.isOutlier),
    };
    // */
  });
}

export async function createMeasurements(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  measurements: MeasurementDTO[]
): Promise<void> {
  const { sensor } = await findNetworkAndSensor(
    networkCode,
    gatewayMac,
    sensorMac
  );

  const measurementRepository = new MeasurementRepository();
  const createdMeasurements = await Promise.all(
    measurements.map((m) =>
      measurementRepository.createMeasurement(
        parseISODateParamToUTC(m.createdAt),
        m.value,
        sensor
      )
    )
  );
  logInfo(
    `[MeasurementController] createMeasurements for sensor: ${sensorMac}, count: ${createdMeasurements.length}`
  );
}

export async function getMeasurementsForSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDateString?: string,
  endDateString?: string
): Promise<MeasurementsDTO> {
  const { startDate, endDate } = validateMeasurementSensorParams(
    networkCode,
    gatewayMac,
    sensorMac,
    startDateString,
    endDateString
  );
  await findNetworkAndSensor(networkCode, gatewayMac, sensorMac);

  const measurementRepository = new MeasurementRepository();
  const measurementDAOs = await measurementRepository.getMeasurementsForSensor(
    sensorMac,
    startDate,
    endDate
  );
  const measurements = measurementDAOs.map(mapMeasurementDAOToDTO);
  const stats = calculateStatsAndSetOutliers(measurements, startDate, endDate);

  logInfo(`[MeasurementController] getMeasurementsForSensor: ${sensorMac}`);
  return mapMeasurementsToDTO(sensorMac, stats, measurements);
}

export async function getStatsForSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDateString?: string,
  endDateString?: string
): Promise<StatsDTO> {
  const measures = await getMeasurementsForSensor(
    networkCode,
    gatewayMac,
    sensorMac,
    startDateString,
    endDateString
  );
  logInfo(`[MeasurementController] getStatsForSensor: ${sensorMac}`);
  return mapStatsToDTO(measures.stats);
}

export async function getOutliersForSensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDateString?: string,
  endDateString?: string
): Promise<MeasurementsDTO> {
  const measures = await getMeasurementsForSensor(
    networkCode,
    gatewayMac,
    sensorMac,
    startDateString,
    endDateString
  );
  logInfo(`[MeasurementController] getOutliersForSensor: ${sensorMac}`);
  /*
  return mapMeasurementsToDTO(
    measures.sensorMacAddress,
    measures.stats,
    measures.measurements.filter((m) => m.isOutlier)
  );
  */
  // /*
  return {
    sensorMacAddress: measures.sensorMacAddress,
    stats: measures.stats,
    measurements: (measures.measurements || []).filter((m) => m.isOutlier),
  };
  // */
}
