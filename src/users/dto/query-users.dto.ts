import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class QueryUsersDto {
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  limit = 10;

  @IsString()
  @IsOptional()
  search?: string;
}
