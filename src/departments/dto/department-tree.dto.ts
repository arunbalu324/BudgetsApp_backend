export class DepartmentTreeDto {
  id: number;
  name: string;
  parentId: number | null;
  supplies: number;
  hardware: number;
  salary: number;
  children?: DepartmentTreeDto[];
}



