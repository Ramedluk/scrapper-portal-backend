import {
  Controller,
  Get,
  Post,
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
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { PaginatedResult } from 'src/common/types/common.types';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { createPaginatedSchema } from 'src/common/utils/swagger.helper';
import { CompanyDto } from './dto/company.dto';
import { CompanyDetailDto } from './dto/company-detail.dto';

@ApiTags('companies')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @ApiOperation({ summary: 'Create new company' })
  @ApiResponse({ status: 201, type: CompanyDto })
  async create(@Body() createCompanyDto: CreateCompanyDto) {
    return this.companiesService.create(createCompanyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all companies with pagination' })
  @ApiResponse({ status: 200, schema: createPaginatedSchema(CompanyDto) })
  async findAll(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<CompanyDto>> {
    return this.companiesService.findAll(pagination);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get company with associated sites' })
  @ApiParam({ name: 'uuid', description: 'Company UUID' })
  @ApiResponse({ status: 200, type: CompanyDetailDto })
  @ApiResponse({ status: 404, description: 'Company not found' })
  async findOne(@Param('uuid') uuid: string): Promise<CompanyDetailDto> {
    return this.companiesService.findOne(uuid);
  }

  @Put(':uuid')
  @ApiOperation({ summary: 'Update company' })
  @ApiParam({ name: 'uuid', description: 'Company UUID' })
  @ApiResponse({ status: 200, type: CompanyDto })
  @ApiResponse({ status: 404, description: 'Company not found' })
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(uuid, updateCompanyDto);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete company' })
  @ApiParam({ name: 'uuid', description: 'Company UUID' })
  @ApiResponse({ status: 200, description: 'Company deleted successfully' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  async remove(@Param('uuid') uuid: string) {
    return this.companiesService.remove(uuid);
  }
}
