import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Site } from 'src/database/schemas/site.schema';
import { CompanySite } from 'src/database/schemas/company-site.schema';
import { UpdateSiteDto } from './dto/update-site.dto';
import { PaginationHelper } from 'src/common/utils/pagination.helper';
import { PaginatedResult } from 'src/common/types/common.types';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { SiteDetailDto } from './dto/site-detail.dto';

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private siteModel: Model<Site>,
    @InjectModel(CompanySite.name) private companySiteModel: Model<CompanySite>,
  ) {}

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<Site>> {
    return PaginationHelper.paginate(this.siteModel, pagination);
  }

  async findOne(uuid: string): Promise<SiteDetailDto> {
    const site = await this.siteModel.findOne({ uuid }).exec();
    if (!site) {
      throw new NotFoundException(`Site with UUID ${uuid} not found`);
    }

    const companySites = await this.companySiteModel
      .find({ site: site._id })
      .populate('company')
      .exec();

    return {
      ...site.toObject(),
      companies: companySites.map((cs) => cs.company),
    };
  }

  async update(uuid: string, dto: UpdateSiteDto): Promise<Site> {
    const site = await this.siteModel
      .findOneAndUpdate({ uuid }, dto, { new: true, runValidators: true })
      .exec();

    if (!site) {
      throw new NotFoundException(`Site with UUID ${uuid} not found`);
    }
    return site;
  }

  async remove(uuid: string): Promise<void> {
    const result = await this.siteModel.deleteOne({ uuid }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Site with UUID ${uuid} not found`);
    }

    const site = await this.siteModel.findOne({ uuid }).exec();
    if (site) {
      await this.companySiteModel.deleteMany({ site: site._id }).exec();
    }
  }
}
