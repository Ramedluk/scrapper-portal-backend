import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CompanySitesService } from './company-sites.service';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { DashboardResponseDto } from './dto/dashboard-response.dto';

@ApiTags('company sites')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('company-sites')
export class CompanySitesController {
  constructor(private readonly companySitesService: CompanySitesService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Get dashboard data',
    description:
      'Returns paginated list of companies with their sites and last scraping results',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (starting from 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of companies per page',
    example: 5,
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved dashboard data',
    type: DashboardResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  getDashboardData(
    @Query() pagination: PaginationDto,
  ): Promise<DashboardResponseDto> {
    return this.companySitesService.getDashboardData(pagination);
  }
}
