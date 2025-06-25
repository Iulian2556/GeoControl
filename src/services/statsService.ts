import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Stats as StatsDTO } from "@dto/Stats";

export function calculateStatsAndSetOutliers(
  measurements: MeasurementDTO[],
  filterStartDate?: Date,
  filterEndDate?: Date
): StatsDTO {
  if (!measurements || measurements.length === 0) {
    return {
      mean: 0,
      variance: 0,
      upperThreshold: 0,
      lowerThreshold: 0,
      startDate: filterStartDate,
      endDate: filterEndDate,
    };
  }
  const values = measurements.map((m) => m.value);
  const n = values.length;
  const mean = n > 0 ? values.reduce((a, b) => a + b, 0) / n : 0;
  const variance =
    n > 0 ? values.reduce((sq, val) => sq + Math.pow(val - mean, 2), 0) / n : 0;
  const stdDev = Math.sqrt(variance);
  const upperThreshold = mean + 2 * stdDev;
  const lowerThreshold = mean - 2 * stdDev;

  // Modify measurements in place
  measurements.forEach((m) => {
    m.isOutlier = m.value > upperThreshold || m.value < lowerThreshold;
  });

  return {
    mean,
    variance,
    upperThreshold,
    lowerThreshold,
    startDate: filterStartDate,
    endDate: filterEndDate,
  };
}
