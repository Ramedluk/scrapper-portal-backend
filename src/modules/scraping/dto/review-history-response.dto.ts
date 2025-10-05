import { ApiProperty } from '@nestjs/swagger';
import { ReviewDto } from 'src/modules/reviews/dto/review.dto';

export class ReviewHistoryResponseDto {
  @ApiProperty({
    description: 'Array of review items',
    type: ReviewDto,
    isArray: true,
  })
  items: ReviewDto[];
}
