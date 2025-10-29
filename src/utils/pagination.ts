import { Document, Model } from "mongoose";

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    total: number;
  };
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sort?: Record<string, 1 | -1>;
  filter?: Record<string, any>;
}

export const paginate = async <T extends Document>(
  model: Model<T>,
  options: PaginationOptions = {}
): Promise<PaginationResult<T>> => {
  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 10;
  const skip = (page - 1) * limit;

  const filter = options.filter || {};
  const sort = options.sort || {};

  const [data, total] = await Promise.all([
    model.find(filter).sort(sort).skip(skip).limit(limit),
    model.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total,
    },
  };
};
