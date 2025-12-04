import { IsArray, IsEnum } from 'class-validator';
import { UserRole } from '../user.model';

export class UpdateUserRolesDto {
  @IsEnum(UserRole, { each: true })
  @IsArray()
  roles: UserRole[];
}
