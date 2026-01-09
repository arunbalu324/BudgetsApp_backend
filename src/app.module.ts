import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from './departments/entities/department.entity';
import { DepartmentsModule } from './departments/departments.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'budgets.db',
      entities: [Department],
      synchronize: true, // Auto-create tables (disable in production)
      logging: false,
    }),
    DepartmentsModule,
  ],
})
export class AppModule {}



