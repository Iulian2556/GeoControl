//src/services/mapperService.ts
import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { Network as NetworkDTO } from "@dto/Network";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats as StatsDTO } from "@dto/Stats";
import { UserDAO } from "@models/dao/UserDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message,
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token,
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password,
  }) as UserDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function createNetworkDTO(
  code?: string,
  name?: string,
  description?: string,
  gateways?: Array<GatewayDTO>
): NetworkDTO {
  return removeNullAttributes({
    code,
    name,
    description,
    gateways,
  }) as NetworkDTO;
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return createNetworkDTO(
    networkDAO.code,
    networkDAO.name,
    networkDAO.description,
    networkDAO.gateways?.map(mapGatewayDAOToDTO)
  );
}

export function createGatewayDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  sensors?: Array<SensorDTO>
): GatewayDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors,
  }) as GatewayDTO;
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
  return createGatewayDTO(
    gatewayDAO.macAddress,
    gatewayDAO.name,
    gatewayDAO.description,
    gatewayDAO.sensors?.map(mapSensorDAOToDTO)
  );
}

export function createSensorDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  variable?: string,
  unit?: string
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    variable,
    unit,
  }) as SensorDTO;
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDAO.macAddress,
    sensorDAO.name,
    sensorDAO.description,
    sensorDAO.variable,
    sensorDAO.unit
  );
}

export function createMeasurementDTO(
  createdAt: Date,
  value: number,
  isOutlier?: boolean
): MeasurementDTO {
  return removeNullAttributes({
    createdAt,
    value,
    isOutlier,
  }) as MeasurementDTO;
}

export function mapMeasurementDAOToDTO(
  measurementDAO: MeasurementDAO
): MeasurementDTO {
  return createMeasurementDTO(measurementDAO.createdAt, measurementDAO.value);
}

export function createStatsDTO(
  mean: number,
  variance: number,
  upperThreshold: number,
  lowerThreshold: number,
  startDate?: Date,
  endDate?: Date
): StatsDTO {
  return removeNullAttributes({
    mean,
    variance,
    upperThreshold,
    lowerThreshold,
    startDate,
    endDate,
  }) as StatsDTO;
}

export function mapStatsToDTO(statsDTO: StatsDTO): StatsDTO {
  return createStatsDTO(
    statsDTO.mean,
    statsDTO.variance,
    statsDTO.upperThreshold,
    statsDTO.lowerThreshold,
    statsDTO.startDate,
    statsDTO.endDate
  );
}

export function createMeasurementsDTO(
  sensorMacAddress: string,
  stats?: StatsDTO,
  measurements?: MeasurementDTO[] // Expects an array of Measurement DTOs (with Date objects)
): MeasurementsDTO {
  return removeNullAttributes({
    sensorMacAddress,
    stats,
    measurements,
  }) as MeasurementsDTO;
}

export function mapMeasurementsToDTO(
  sensorMacAddress: string,
  statsDTO?: StatsDTO,
  measurements?: MeasurementDTO[]
): MeasurementsDTO {
  return createMeasurementsDTO(
    sensorMacAddress,
    statsDTO ? mapStatsToDTO(statsDTO) : undefined,
    measurements?.map((m) =>
      createMeasurementDTO(m.createdAt, m.value, m.isOutlier)
    )
  );
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}
