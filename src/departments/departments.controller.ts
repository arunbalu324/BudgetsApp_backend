import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DepartmentsService } from './departments.service';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentTreeDto } from './dto/department-tree.dto';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  /**
   * GET /departments
   * Returns hierarchical department tree with aggregated budgets
   */
  @Get()
  async getDepartments(): Promise<DepartmentTreeDto[]> {
    return this.departmentsService.getDepartmentTree();
  }

  /**
   * PATCH /departments/:id
   * Update budget values for a department and recalculate parent aggregates
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updateDepartment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateDepartmentDto,
  ): Promise<DepartmentTreeDto> {
    return this.departmentsService.updateDepartment(id, updateDto);
  }
}



