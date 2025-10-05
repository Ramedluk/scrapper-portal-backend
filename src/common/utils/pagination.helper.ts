import { Model } from 'mongoose';
import { PaginatedResult } from '../types/common.types';
import { PaginationDto } from '../dto/pagination.dto';

interface SortOptions {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class PaginationHelper {
  static async paginate<T>(
    model: Model<T>,
    pagination: PaginationDto,
    options: SortOptions = {},
  ): Promise<PaginatedResult<T>> {
    const { page = 1, limit = 5 } = pagination;
    const { sortBy = 'createdAt', sortOrder = 'desc' } = options;
    const skip = (page - 1) * limit;

    const sortObj: Record<string, 1 | -1> = {
      [sortBy]: sortOrder === 'desc' ? -1 : 1,
    };

    const [items, total] = await Promise.all([
      model.find().sort(sortObj).skip(skip).limit(limit).exec(),
      model.countDocuments(),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
