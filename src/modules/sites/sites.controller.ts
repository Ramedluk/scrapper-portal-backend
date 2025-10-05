import {
  Controller,
  Get,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { SitesService } from './sites.service';
import { UpdateSiteDto } from './dto/update-site.dto';
import { SiteDto } from './dto/site.dto';
import { PaginatedResult } from 'src/common/types/common.types';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { createPaginatedSchema } from 'src/common/utils/swagger.helper';
import { SiteDetailDto } from './dto/site-detail.dto';

@ApiTags('sites')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all sites with pagination' })
  @ApiResponse({ status: 200, schema: createPaginatedSchema(SiteDto) })
  async findAll(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<SiteDto>> {
    return this.sitesService.findAll(pagination);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get site with associated companies' })
  @ApiParam({ name: 'uuid', description: 'Site UUID' })
  @ApiResponse({ status: 200, type: SiteDetailDto })
  @ApiResponse({ status: 404, description: 'Site not found' })
  async findOne(@Param('uuid') uuid: string): Promise<SiteDetailDto> {
    return this.sitesService.findOne(uuid);
  }

  @Put(':uuid')
  @ApiOperation({ summary: 'Update site' })
  @ApiParam({ name: 'uuid', description: 'Site UUID' })
  @ApiResponse({ status: 200, type: SiteDto })
  @ApiResponse({ status: 404, description: 'Site not found' })
  async update(
    @Param('uuid') uuid: string,
    @Body() updateSiteDto: UpdateSiteDto,
  ) {
    return this.sitesService.update(uuid, updateSiteDto);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete site' })
  @ApiParam({ name: 'uuid', description: 'Site UUID' })
  @ApiResponse({ status: 200, description: 'Site deleted successfully' })
  @ApiResponse({ status: 404, description: 'Site not found' })
  async remove(@Param('uuid') uuid: string) {
    return this.sitesService.remove(uuid);
  }
}
