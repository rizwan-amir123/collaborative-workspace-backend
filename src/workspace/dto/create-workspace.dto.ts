import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateWorkspaceDto {
  @ApiProperty({
    example: 'Engineering & Product HQ',
    description: 'The unique, visible display name of the collaborative workspace',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Workspace name must be at least 3 characters long' })
  name: string;
}
