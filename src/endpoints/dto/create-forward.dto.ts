import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class CreateForwardDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @IsUrl({ require_tld: false })
  targetUrl: string;

  @IsOptional()
  @IsIn(['POST', 'PUT', 'PATCH'])
  method?: string;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;

  /** Map of outputKey -> dotted path in the incoming payload. Omit to pass through. */
  @IsOptional()
  @IsObject()
  transform?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
