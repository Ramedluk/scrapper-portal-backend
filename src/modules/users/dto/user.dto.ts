import { ApiProperty } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({ example: '8b6a91f8-ef38-4c7b-9ef3-4b2c7e9d6c88' })
  uuid: string;

  @ApiProperty({ example: 'John' })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  lastName: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({ example: '2025-10-03T08:42:44.992Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-10-03T08:42:44.992Z' })
  updatedAt: Date;
}
