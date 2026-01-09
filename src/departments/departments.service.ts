import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentTreeDto } from './dto/department-tree.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  /**
   * Builds a hierarchical tree structure from flat department records
   * and calculates aggregated values for parent nodes
   */
  async getDepartmentTree(): Promise<DepartmentTreeDto[]> {
    const allDepartments = await this.departmentRepository.find({
      order: { id: 'ASC' },
    });

    // Create a map for quick lookup
    const departmentMap = new Map<number, DepartmentTreeDto>();
    const rootDepartments: DepartmentTreeDto[] = [];

    // First pass: Create DTOs for all departments
    allDepartments.forEach((dept) => {
      departmentMap.set(dept.id, {
        id: dept.id,
        name: dept.name,
        parentId: dept.parentId,
        supplies: Number(dept.supplies),
        hardware: Number(dept.hardware),
        salary: Number(dept.salary),
        children: [],
      });
    });

    // Second pass: Build tree structure
    allDepartments.forEach((dept) => {
      const deptDto = departmentMap.get(dept.id)!;
      
      if (dept.parentId === null) {
        rootDepartments.push(deptDto);
      } else {
        const parent = departmentMap.get(dept.parentId);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(deptDto);
        }
      }
    });

    // Third pass: Calculate aggregated values bottom-up
    this.calculateAggregates(rootDepartments);

    return rootDepartments;
  }

  /**
   * Recursively calculates aggregated budget values for parent nodes
   * by summing up values from all children
   */
  private calculateAggregates(nodes: DepartmentTreeDto[]): void {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        // Recursively calculate aggregates for children first
        this.calculateAggregates(node.children);

        // Aggregate values from children
        let totalSupplies = 0;
        let totalHardware = 0;
        let totalSalary = 0;

        node.children.forEach((child) => {
          totalSupplies += child.supplies;
          totalHardware += child.hardware;
          totalSalary += child.salary;
        });

        // Update parent node with aggregated values
        node.supplies = totalSupplies;
        node.hardware = totalHardware;
        node.salary = totalSalary;
      }
    }
  }

  /**
   * Updates a department's budget values and recalculates all parent aggregates
   */
  async updateDepartment(
    id: number,
    updateDto: UpdateDepartmentDto,
  ): Promise<DepartmentTreeDto> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });

    if (!department) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    // Update only provided fields
    if (updateDto.supplies !== undefined) {
      department.supplies = updateDto.supplies;
    }
    if (updateDto.hardware !== undefined) {
      department.hardware = updateDto.hardware;
    }
    if (updateDto.salary !== undefined) {
      department.salary = updateDto.salary;
    }

    await this.departmentRepository.save(department);

    // Recalculate and update all parent departments
    await this.recalculateParentAggregates(department.parentId);

    // Return the updated department in tree format
    const tree = await this.getDepartmentTree();
    return this.findDepartmentInTree(tree, id);
  }

  /**
   * Recursively recalculates and updates parent department aggregates
   */
  private async recalculateParentAggregates(
    parentId: number | null,
  ): Promise<void> {
    if (parentId === null) {
      return;
    }

    // Fetch fresh data to ensure we have the latest child values
    const parent = await this.departmentRepository
      .createQueryBuilder('department')
      .leftJoinAndSelect('department.children', 'children')
      .where('department.id = :id', { id: parentId })
      .getOne();

    if (!parent) {
      return;
    }

    // Calculate aggregated values from direct children
    let totalSupplies = 0;
    let totalHardware = 0;
    let totalSalary = 0;

    if (parent.children && parent.children.length > 0) {
      for (const child of parent.children) {
        totalSupplies += Number(child.supplies);
        totalHardware += Number(child.hardware);
        totalSalary += Number(child.salary);
      }
    }

    // Update parent with aggregated values
    parent.supplies = totalSupplies;
    parent.hardware = totalHardware;
    parent.salary = totalSalary;

    await this.departmentRepository.save(parent);

    // Recursively update the parent's parent
    await this.recalculateParentAggregates(parent.parentId);
  }

  /**
   * Helper method to find a department in the tree structure
   */
  private findDepartmentInTree(
    tree: DepartmentTreeDto[],
    id: number,
  ): DepartmentTreeDto | null {
    for (const node of tree) {
      if (node.id === id) {
        return node;
      }
      if (node.children) {
        const found = this.findDepartmentInTree(node.children, id);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  /**
   * Get a single department by ID (flat structure)
   */
  async findOne(id: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });

    if (!department) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    return department;
  }
}

