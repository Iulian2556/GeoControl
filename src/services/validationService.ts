import {
  parseISODateParamToUTC,
  parseStringArrayParam,
  throwBadRequestIfMissingObject,
} from "@utils";

function parseDates(startDateString?: string, endDateString?: string) {
  const startDate = parseISODateParamToUTC(startDateString);
  const endDate = parseISODateParamToUTC(endDateString);

  return { startDate, endDate };
}

export function validateMeasurementNetworkParams(
  networkCode: string,
  sensorMacsRaw?: string | string[],
  startDateString?: string,
  endDateString?: string
) {
  const { startDate, endDate } = parseDates(startDateString, endDateString);

  const sensorMacs = parseStringArrayParam(
    typeof sensorMacsRaw === "string"
      ? decodeURIComponent(sensorMacsRaw)
      : sensorMacsRaw
  );

  const paramsToValidate = {
    networkCode,
    // Spread (...) parsed date if valid, else original string if present
    ...(sensorMacsRaw && sensorMacs !== undefined ? { sensorMacs } : {}),
    ...(startDateString && startDate !== undefined ? { startDate } : {}),
    ...(endDateString && endDate !== undefined ? { endDate } : {}),
  };

  throwBadRequestIfMissingObject(paramsToValidate);
  return { sensorMacs, startDate, endDate };
}

export function validateMeasurementSensorParams(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDateString?: string,
  endDateString?: string
) {
  const { startDate, endDate } = parseDates(startDateString, endDateString);
  const paramsToValidate = {
    networkCode,
    gatewayMac,
    sensorMac,
    // Spread (...) parsed date if valid, else original string if present
    ...(startDateString && startDate !== undefined ? { startDate } : {}),
    ...(endDateString && endDate !== undefined ? { endDate } : {}),
  };

  throwBadRequestIfMissingObject(paramsToValidate);
  return { startDate, endDate };
}
