import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CompanySite } from 'src/database/schemas/company-site.schema';
import { Company } from 'src/database/schemas/company.schema';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { PopulatedCompanySite } from './interfaces/populated-company-site.interface';
import { DashboardResponseDto } from './dto/dashboard-response.dto';

@Injectable()
export class CompanySitesService {
  constructor(
    @InjectModel(CompanySite.name) private companySiteModel: Model<CompanySite>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
  ) {}

  async getDashboardData(
    pagination: PaginationDto,
  ): Promise<DashboardResponseDto> {
    const { page = 1, limit = 5 } = pagination;
    const skip = (page - 1) * limit;

    const [companies, totalCompanies] = await Promise.all([
      this.companyModel.find().sort({ name: 1 }).skip(skip).limit(limit).exec(),
      this.companyModel.countDocuments(),
    ]);

    const companiesWithSites = await Promise.all(
      companies.map(async (company) => {
        const companySites = (await this.companySiteModel
          .find({ company: company._id })
          .populate('site')
          .exec()) as Omit<PopulatedCompanySite, 'company'>[];

        return {
          ...company.toObject(),
          sites: companySites.map((cs) => ({
            site: cs.site,
            fullUrl: cs.fullUrl,
            lastScrapingResult: cs.lastScrapingResult,
          })),
        };
      }),
    );

    return {
      items: companiesWithSites,
      total: totalCompanies,
      page,
      totalPages: Math.ceil(totalCompanies / limit),
    };
  }
}
