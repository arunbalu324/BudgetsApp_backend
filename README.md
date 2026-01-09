# Budgets App Backend

A NestJS-based REST API for managing hierarchical department budgets with automatic aggregation.

## Overview

This application provides a backend service for an internal finance budget management system. It stores department budgets in a flat relational database structure and converts them into hierarchical responses for frontend consumption. The system supports budget updates with automatic aggregation up the hierarchy.

## Features

- **Hierarchical Department Structure**: Departments organized in a tree structure with parent-child relationships
- **Automatic Aggregation**: Parent nodes automatically aggregate budget values from their children
- **Budget Updates**: Update leaf node budgets and automatically recalculate parent totals
- **RESTful API**: Clean REST endpoints for retrieving and updating department budgets
- **SQLite Database**: Lightweight, file-based database for easy setup and portability

## Architecture

### Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts              # Root module with database configuration
├── departments/
│   ├── departments.module.ts  # Departments feature module
│   ├── departments.controller.ts  # REST API endpoints
│   ├── departments.service.ts     # Business logic and aggregation
│   ├── entities/
│   │   └── department.entity.ts   # TypeORM entity definition
│   └── dto/
│       ├── update-department.dto.ts  # DTO for PATCH requests
│       └── department-tree.dto.ts    # DTO for tree responses
└── database/
    └── seed.ts                # Database seeding script
```

### Data Model

Departments are stored with the following structure:

```typescript
{
  id: number,              // Unique identifier
  name: string,            // Department name
  parentId: number | null, // Parent department ID (null for root)
  supplies: number,        // Supplies budget
  hardware: number,        // Hardware budget
  salary: number           // Salary budget
}
```

**Key Concepts:**
- **Root Departments**: Have `parentId = null`
- **Leaf Nodes**: Departments with no children (cost codes with actual budget values)
- **Parent Nodes**: Aggregate values from all their children

### Aggregation Logic

The aggregation system works in three phases:

#### 1. Tree Building (`getDepartmentTree()`)

1. **Load all departments** from the database
2. **Create a map** for O(1) lookup
3. **Build tree structure** by linking children to parents
4. **Calculate aggregates** recursively from bottom-up

#### 2. Bottom-Up Aggregation

The `calculateAggregates()` method recursively:
- Processes children first (depth-first)
- Sums up `supplies`, `hardware`, and `salary` from all children
- Updates parent node values with aggregated totals
- Continues up the tree until all parents are updated

**Example:**
```
Engineering Division (parent)
  └── Software Development (parent)
      ├── Frontend Development (leaf: supplies=5000, hardware=15000, salary=120000)
      ├── Backend Development (leaf: supplies=3000, hardware=12000, salary=150000)
      └── Mobile Development (leaf: supplies=4000, hardware=18000, salary=110000)
```

After aggregation:
- Software Development: supplies=12000, hardware=45000, salary=380000
- Engineering Division: (aggregates from all sub-departments)

#### 3. Update Propagation (`updateDepartment()`)

When a leaf node budget is updated:

1. **Update the department** in the database
2. **Recalculate parent aggregates** using `recalculateParentAggregates()`
3. **Recursively update** all ancestors up to the root
4. **Return updated tree** structure

The recalculation ensures:
- Only direct children values are summed (not grandchildren)
- Changes propagate correctly up the hierarchy
- Data consistency is maintained

### API Endpoints

#### GET /departments

Returns the complete hierarchical department tree with aggregated budgets.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Engineering Division",
    "parentId": null,
    "supplies": 12000,
    "hardware": 45000,
    "salary": 380000,
    "children": [
      {
        "id": 5,
        "name": "Software Development",
        "parentId": 1,
        "supplies": 12000,
        "hardware": 45000,
        "salary": 380000,
        "children": [
          {
            "id": 13,
            "name": "Frontend Development",
            "parentId": 5,
            "supplies": 5000,
            "hardware": 15000,
            "salary": 120000,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### PATCH /departments/:id

Updates budget values for a specific department and recalculates parent aggregates.

**Request Body:**
```json
{
  "supplies": 6000,
  "hardware": 16000,
  "salary": 125000
}
```

**Response:**
Returns the updated department in tree format with recalculated parent values.

**Example:**
```bash
PATCH /departments/13
Content-Type: application/json

{
  "supplies": 6000,
  "hardware": 16000
}
```

This will:
1. Update Frontend Development's supplies and hardware
2. Recalculate Software Development totals
3. Recalculate Engineering Division totals
4. Return the updated Frontend Development node

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Seed the database:**
   ```bash
   npm run seed
   ```

   This will create:
   - 4 root divisions
   - 9 sub-departments
   - 18 cost codes (leaf nodes with budget values)

3. **Start the development server:**
   ```bash
   npm run start:dev
   ```

   The API will be available at `http://localhost:3000`

### Database

The application uses SQLite with a database file `budgets.db` in the project root. The database is automatically created on first run.

**Note:** `synchronize: true` is enabled for development. In production, use migrations instead.

### Available Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in watch mode (development)
- `npm run build` - Build for production
- `npm run seed` - Populate database with initial data
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## Usage Examples

### Get All Departments

```bash
curl http://localhost:3000/departments
```

### Update Department Budget

```bash
curl -X PATCH http://localhost:3000/departments/13 \
  -H "Content-Type: application/json" \
  -d '{
    "supplies": 6000,
    "hardware": 16000,
    "salary": 125000
  }'
```

## Edge Cases Handled

1. **Deep Nesting**: The recursive aggregation handles any depth of hierarchy
2. **Missing Parents**: Parent lookup checks for existence before linking
3. **Orphaned Nodes**: Departments with invalid parentId are handled gracefully
4. **Empty Children**: Parent nodes with no children maintain zero values
5. **Partial Updates**: PATCH requests only update provided fields

## Technology Stack

- **NestJS**: Progressive Node.js framework
- **TypeORM**: Object-Relational Mapping
- **SQLite**: Lightweight database
- **TypeScript**: Type-safe development
- **class-validator**: Request validation
- **class-transformer**: Data transformation

## Development Notes

### Adding New Budget Fields

To add a new budget field (e.g., `travel`):

1. Update `Department` entity:
   ```typescript
   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
   travel: number;
   ```

2. Update `UpdateDepartmentDto`:
   ```typescript
   @IsOptional()
   @IsNumber()
   @Min(0)
   @Type(() => Number)
   travel?: number;
   ```

3. Update aggregation logic in `calculateAggregates()` and `recalculateParentAggregates()`

### Database Migrations

For production, disable `synchronize` and use migrations:

```bash
npm install typeorm -g
typeorm migration:generate -n InitialMigration
typeorm migration:run
```

## License

MIT



