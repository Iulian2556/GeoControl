import { calculateStatsAndSetOutliers } from "@services/statsService";
import { Measurement } from "@dto/Measurement";

describe("calculateStatsAndSetOutliers", () => {
  const Measurements: Measurement[] = [
    { createdAt: new Date(), value: 25 },
    { createdAt: new Date(), value: 35 },
    { createdAt: new Date(), value: 10 },
    { createdAt: new Date(), value: 16 },
    { createdAt: new Date(), value: 28 },
    { createdAt: new Date(), value: 14 },
    { createdAt: new Date(), value: -50 },
    { createdAt: new Date(), value: 21 },
    { createdAt: new Date(), value: -31 },
    { createdAt: new Date(), value: 256 }, // outlier
    { createdAt: new Date(), value: 10 },
    { createdAt: new Date(), value: 12 },
    { createdAt: new Date(), value: 14 },
    { createdAt: new Date(), value: -150 }, // outlier
    { createdAt: new Date(), value: 15 },
  ];
  // Manual calculations:
  // L = [25,35,10,16,28,14,-50,21,-31,256,10,12,14,-150,15]
  // n = len(L)
  // mean = sum(L)/n = 15
  // variance = sum((x-mean)^2)/n = 6160.93
  // stdDev = sqrt(variance) = 78.49
  // upperThreshold = mean + 2*stdDev = 171.98
  // lowerThreshold = mean - 2*stdDev = -141.98
  const Stats = calculateStatsAndSetOutliers(Measurements);

  it("should return zeros and set dates if measurements array is empty", () => {
    const startDate = new Date(2025, 0, 1);
    const endDate = new Date(2025, 0, 31);

    expect(calculateStatsAndSetOutliers([], startDate, endDate)).toEqual({
      mean: 0,
      variance: 0,
      upperThreshold: 0,
      lowerThreshold: 0,
      startDate,
      endDate,
    });
  });

  it("should calculate correct stats", () => {
    expect(Stats.mean).toBeCloseTo(15, 0.1);
    expect(Stats.variance).toBeCloseTo(6160.93, 0.1);
    expect(Stats.upperThreshold).toBeCloseTo(171.98, 0.1);
    expect(Stats.lowerThreshold).toBeCloseTo(-141.98, 0.1);
  });

  it("should mark values above upperThreshold as outliers", () => {
    expect(Measurements[9].isOutlier).toBe(true);
  });

  it("should mark values below lowerThreshold as outliers", () => {
    expect(Measurements[13].isOutlier).toBe(true);
  });

  it("should handle single measurement (variance zero)", () => {
    const measurements: Measurement[] = [{ createdAt: new Date(), value: 42 }];

    const stats = calculateStatsAndSetOutliers(measurements);

    expect(stats.mean).toBe(42);
    expect(stats.variance).toBe(0);
    expect(stats.upperThreshold).toBe(42);
    expect(stats.lowerThreshold).toBe(42);
    expect(measurements[0].isOutlier).toBe(false);
  });

  it("should handle all measurements with same value (no outliers)", () => {
    const measurements: Measurement[] = [
      { createdAt: new Date(), value: 50 },
      { createdAt: new Date(), value: 50 },
      { createdAt: new Date(), value: 50 },
    ];

    const stats = calculateStatsAndSetOutliers(measurements);

    expect(stats.mean).toBe(50);
    expect(stats.variance).toBe(0);
    expect(stats.upperThreshold).toBe(50);
    expect(stats.lowerThreshold).toBe(50);

    measurements.forEach((m) => {
      expect(m.isOutlier).toBe(false);
    });
  });

  it("should preserve filterStartDate and filterEndDate in result", () => {
    const startDate = new Date(2025, 0, 1);
    const endDate = new Date(2025, 0, 31);
    const measurements: Measurement[] = [
      { createdAt: new Date(), value: 10 },
      { createdAt: new Date(), value: 20 },
    ];

    const stats = calculateStatsAndSetOutliers(
      measurements,
      startDate,
      endDate
    );

    expect(stats.startDate).toBe(startDate);
    expect(stats.endDate).toBe(endDate);
  });

  it("should handle measurements with zero values", () => {
    const measurements: Measurement[] = [
      { createdAt: new Date(), value: 0 },
      { createdAt: new Date(), value: 0 },
      { createdAt: new Date(), value: 0 },
    ];

    const stats = calculateStatsAndSetOutliers(measurements);

    expect(stats.mean).toBe(0);
    expect(stats.variance).toBe(0);
    expect(stats.upperThreshold).toBe(0);
    expect(stats.lowerThreshold).toBe(0);

    measurements.forEach((m) => {
      expect(m.isOutlier).toBe(false);
    });
  });
});
