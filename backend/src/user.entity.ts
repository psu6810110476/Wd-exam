import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryColumn()
  secret: string;

  @Column()
  displayName: string;

  @Column({ type: 'timestamp', nullable: true })
  lastCheckIn: Date; 
}