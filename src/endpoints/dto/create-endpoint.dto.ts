import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateEndpointDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;
}
