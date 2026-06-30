import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

/** All fields optional — used for toggling `active` or editing a forward. */
export class UpdateForwardDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  targetUrl?: string;

  @IsOptional()
  @IsIn(['POST', 'PUT', 'PATCH'])
  method?: string;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;

  @IsOptional()
  @IsObject()
  transform?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
