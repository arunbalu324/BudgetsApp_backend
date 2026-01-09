import { IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateDepartmentDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  supplies?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  hardware?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  salary?: number;
}



