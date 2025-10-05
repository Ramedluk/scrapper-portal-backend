import { ApiProperty } from '@nestjs/swagger';
import { ScrapingStatus } from 'src/database/schemas/review.schema';

export class ReviewDto {
  @ApiProperty({
    description: 'Total number of reviews found',
    example: 2432,
    required: false,
    minimum: 0,
  })
  totalReviews?: number;

  @ApiProperty({
    description: 'Average rating from all reviews',
    example: 4.8,
    required: false,
    minimum: 0,
    maximum: 5,
  })
  averageRating?: number;

  @ApiProperty({
    description: 'Status of the scraping operation',
    example: ScrapingStatus.SUCCESS,
    enum: ScrapingStatus,
  })
  status: ScrapingStatus;

  @ApiProperty({
    description: 'Error message if scraping failed',
    example: 'Connection timeout',
    required: false,
  })
  errorMessage?: string;

  @ApiProperty({
    description: 'Timestamp when scraping was completed',
    example: '2024-10-04T10:00:00.000Z',
  })
  scrapedAt: Date;
}
