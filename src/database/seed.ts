import { DataSource } from 'typeorm';
import { Department } from '../departments/entities/department.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'sqlite',
    database: 'budgets.db',
    entities: [Department],
    synchronize: true,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection established');

    const departmentRepository = dataSource.getRepository(Department);

    // Clear existing data
    await departmentRepository.clear();
    console.log('Cleared existing departments');

    // Seed data: Create a realistic department hierarchy
    const departments = [
      // Root level: Main divisions
      {
        name: 'Engineering Division',
        parentId: null,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Sales & Marketing Division',
        parentId: null,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Operations Division',
        parentId: null,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Finance & Administration',
        parentId: null,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
    ];

    // Insert root departments
    const savedRoots = await departmentRepository.save(departments);
    console.log(`Created ${savedRoots.length} root departments`);

    // Level 2: Sub-departments
    const subDepartments = [
      // Engineering sub-departments
      {
        name: 'Software Development',
        parentId: savedRoots[0].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Quality Assurance',
        parentId: savedRoots[0].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'DevOps',
        parentId: savedRoots[0].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      // Sales & Marketing sub-departments
      {
        name: 'Sales Team',
        parentId: savedRoots[1].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Marketing Team',
        parentId: savedRoots[1].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      // Operations sub-departments
      {
        name: 'Customer Support',
        parentId: savedRoots[2].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Logistics',
        parentId: savedRoots[2].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      // Finance & Admin sub-departments
      {
        name: 'Accounting',
        parentId: savedRoots[3].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
      {
        name: 'Human Resources',
        parentId: savedRoots[3].id,
        supplies: 0,
        hardware: 0,
        salary: 0,
      },
    ];

    const savedSubs = await departmentRepository.save(subDepartments);
    console.log(`Created ${savedSubs.length} sub-departments`);

    // Level 3: Cost codes (leaf nodes with actual budget values)
    const costCodes = [
      // Software Development cost codes
      {
        name: 'Frontend Development',
        parentId: savedSubs[0].id,
        supplies: 5000.00,
        hardware: 15000.00,
        salary: 120000.00,
      },
      {
        name: 'Backend Development',
        parentId: savedSubs[0].id,
        supplies: 3000.00,
        hardware: 12000.00,
        salary: 150000.00,
      },
      {
        name: 'Mobile Development',
        parentId: savedSubs[0].id,
        supplies: 4000.00,
        hardware: 18000.00,
        salary: 110000.00,
      },
      // Quality Assurance cost codes
      {
        name: 'Manual Testing',
        parentId: savedSubs[1].id,
        supplies: 2000.00,
        hardware: 8000.00,
        salary: 80000.00,
      },
      {
        name: 'Automated Testing',
        parentId: savedSubs[1].id,
        supplies: 3500.00,
        hardware: 10000.00,
        salary: 95000.00,
      },
      // DevOps cost codes
      {
        name: 'Infrastructure',
        parentId: savedSubs[2].id,
        supplies: 1000.00,
        hardware: 25000.00,
        salary: 130000.00,
      },
      {
        name: 'CI/CD Pipeline',
        parentId: savedSubs[2].id,
        supplies: 1500.00,
        hardware: 5000.00,
        salary: 100000.00,
      },
      // Sales Team cost codes
      {
        name: 'Enterprise Sales',
        parentId: savedSubs[3].id,
        supplies: 8000.00,
        hardware: 12000.00,
        salary: 200000.00,
      },
      {
        name: 'SMB Sales',
        parentId: savedSubs[3].id,
        supplies: 5000.00,
        hardware: 8000.00,
        salary: 140000.00,
      },
      // Marketing Team cost codes
      {
        name: 'Digital Marketing',
        parentId: savedSubs[4].id,
        supplies: 12000.00,
        hardware: 6000.00,
        salary: 110000.00,
      },
      {
        name: 'Content Marketing',
        parentId: savedSubs[4].id,
        supplies: 3000.00,
        hardware: 4000.00,
        salary: 85000.00,
      },
      // Customer Support cost codes
      {
        name: 'Technical Support',
        parentId: savedSubs[5].id,
        supplies: 4000.00,
        hardware: 15000.00,
        salary: 90000.00,
      },
      {
        name: 'Customer Success',
        parentId: savedSubs[5].id,
        supplies: 2500.00,
        hardware: 7000.00,
        salary: 105000.00,
      },
      // Logistics cost codes
      {
        name: 'Warehouse Operations',
        parentId: savedSubs[6].id,
        supplies: 15000.00,
        hardware: 30000.00,
        salary: 120000.00,
      },
      {
        name: 'Shipping & Delivery',
        parentId: savedSubs[6].id,
        supplies: 20000.00,
        hardware: 25000.00,
        salary: 95000.00,
      },
      // Accounting cost codes
      {
        name: 'Financial Reporting',
        parentId: savedSubs[7].id,
        supplies: 2000.00,
        hardware: 5000.00,
        salary: 100000.00,
      },
      {
        name: 'Accounts Payable',
        parentId: savedSubs[7].id,
        supplies: 1500.00,
        hardware: 3000.00,
        salary: 75000.00,
      },
      // Human Resources cost codes
      {
        name: 'Recruitment',
        parentId: savedSubs[8].id,
        supplies: 5000.00,
        hardware: 4000.00,
        salary: 90000.00,
      },
      {
        name: 'Employee Relations',
        parentId: savedSubs[8].id,
        supplies: 2000.00,
        hardware: 2000.00,
        salary: 85000.00,
      },
    ];

    await departmentRepository.save(costCodes);
    console.log(`Created ${costCodes.length} cost codes (leaf nodes)`);

    console.log('\n✅ Seed completed successfully!');
    console.log(`Total departments created: ${departments.length + subDepartments.length + costCodes.length}`);
    console.log('\nDepartment hierarchy:');
    console.log('- 4 Root divisions');
    console.log('- 9 Sub-departments');
    console.log('- 18 Cost codes (leaf nodes with budget values)');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await dataSource.destroy();
  }
}

seed();



