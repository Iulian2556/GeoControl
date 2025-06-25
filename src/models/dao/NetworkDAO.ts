import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";

@Entity("networks")
export class NetworkDAO {
  @PrimaryGeneratedColumn()
  NetworkId: number;

  @Column({ nullable: false, unique: true })
  code: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => GatewayDAO, (gateway) => gateway.network, { eager: true })
  gateways: GatewayDAO[];
}
