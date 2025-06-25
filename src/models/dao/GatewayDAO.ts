import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm"; // <<< Ensure OneToMany is imported
import { NetworkDAO } from "./NetworkDAO";
import { SensorDAO } from "./SensorDAO"; // <<< Ensure SensorDAO is imported

@Entity("gateways")
export class GatewayDAO {
  @PrimaryGeneratedColumn()
  GatewayId: number;

  @Column({ nullable: false, unique: true })
  macAddress: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => NetworkDAO, (network) => network.gateways, {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "NetworkId" })
  network: NetworkDAO;

  @OneToMany(() => SensorDAO, (sensor) => sensor.gateway, {
    // <<< This defines the other side
    // Optional: cascade: ["insert", "update"],
    eager: true,
  })
  sensors: SensorDAO[];
}
