import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { GatewayDAO } from "./GatewayDAO";
import { MeasurementDAO } from "./MeasurementDAO";

@Entity("sensors")
export class SensorDAO {
  @PrimaryGeneratedColumn()
  SensorId: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  macAddress: string;

  @Column({ type: "varchar", nullable: true })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "varchar", nullable: true })
  variable: string;

  @Column({ type: "varchar", nullable: true })
  unit: string;

  // --- Relationship: Many Sensors to One Gateway ---
  @ManyToOne(() => GatewayDAO, (gateway) => gateway.sensors, {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "GatewayId" })
  gateway: GatewayDAO;

  @OneToMany(() => MeasurementDAO, (measurement) => measurement.sensor)
  measurements: MeasurementDAO[];
}
