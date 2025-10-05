import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from 'src/database/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { CryptoService } from 'src/shared/crypto/crypto.service';
import { PaginationHelper } from 'src/common/utils/pagination.helper';
import { PaginatedResult } from 'src/common/types/common.types';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { MongoServerError } from 'mongodb';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly cryptoService: CryptoService,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const hashedPassword = await this.cryptoService.hashPassword(dto.password);

    const createdUser = new this.userModel({
      ...dto,
      password: hashedPassword,
    });

    try {
      await createdUser.save();
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'User with this email already exists',
          'user.already.exist',
        );
      }
      throw error;
    }
    return createdUser;
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<User>> {
    return PaginationHelper.paginate(this.userModel, pagination);
  }

  async update(uuid: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userModel
      .findOneAndUpdate({ uuid }, dto, { new: true, runValidators: true })
      .exec();

    if (!user) {
      throw new NotFoundException(`User with UUID ${uuid} not found`);
    }

    return user;
  }

  async findById(uuid: string): Promise<User | null> {
    return this.userModel.findOne({ uuid }).exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }
}
