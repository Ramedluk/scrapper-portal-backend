import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company } from 'src/database/schemas/company.schema';
import { CompanySite } from 'src/database/schemas/company-site.schema';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { PaginatedResult } from 'src/common/types/common.types';
import { PaginationHelper } from 'src/common/utils/pagination.helper';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { CompanyDetailDto } from './dto/company-detail.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(CompanySite.name) private companySiteModel: Model<CompanySite>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const company = new this.companyModel(createCompanyDto);
    return company.save();
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<Company>> {
    return PaginationHelper.paginate(this.companyModel, pagination);
  }

  async findOne(uuid: string): Promise<CompanyDetailDto> {
    const company = await this.companyModel.findOne({ uuid }).exec();
    if (!company) {
      throw new NotFoundException(`Company with UUID ${uuid} not found`);
    }

    const companySites = await this.companySiteModel
      .find({ company: company._id })
      .populate('site')
      .exec();

    return {
      ...company.toObject(),
      sites: companySites.map((cs) => cs.site),
    };
  }

  async update(uuid: string, dto: UpdateCompanyDto): Promise<Company> {
    const company = await this.companyModel
      .findOneAndUpdate({ uuid }, dto, { new: true, runValidators: true })
      .exec();

    if (!company) {
      throw new NotFoundException(`Company with UUID ${uuid} not found`);
    }
    return company;
  }

  async remove(uuid: string): Promise<void> {
    const result = await this.companyModel.deleteOne({ uuid }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Company with UUID ${uuid} not found`);
    }

    // Remove all CompanySite links for this company
    const company = await this.companyModel.findOne({ uuid }).exec();
    if (company) {
      await this.companySiteModel.deleteMany({ company: company._id }).exec();
    }
  }
}
