import { getSchemaPath } from '@nestjs/swagger';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';

export function createPaginatedSchema<T>(itemDtoClass: new () => T) {
  return {
    allOf: [
      { $ref: getSchemaPath(PaginatedResponseDto) },
      {
        properties: {
          items: {
            type: 'array',
            items: { $ref: getSchemaPath(itemDtoClass) },
          },
        },
      },
    ],
  };
}
