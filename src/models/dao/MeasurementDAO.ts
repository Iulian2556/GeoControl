import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { SensorDAO } from "./SensorDAO";

@Entity("measurements")
export class MeasurementDAO {
  @PrimaryGeneratedColumn()
  measurementId: number;

  @Column({ type: "real", nullable: false })
  value: number;

  @Column({ type: "datetime", nullable: false })
  createdAt: Date;

  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements, {
    nullable: false,
    onDelete: "CASCADE",
  })
  sensor: SensorDAO;
}
