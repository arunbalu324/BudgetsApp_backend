import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'integer', nullable: true })
  parentId: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  supplies: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  hardware: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  salary: number;

  @ManyToOne(() => Department, (department) => department.children, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parentId' })
  parent: Department;

  @OneToMany(() => Department, (department) => department.parent)
  children: Department[];
}



