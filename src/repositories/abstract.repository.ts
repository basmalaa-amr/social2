import { FilterQuery, Model, UpdateQuery, Types } from "mongoose";

export abstract class AbstractRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  create(data: Partial<T>) {
    return this.model.create(data as any);
  }

  findById(id: string | Types.ObjectId) {
    return this.model.findById(id);
  }

  findOne(filter: FilterQuery<T>) {
    return this.model.findOne(filter);
  }

  findMany(filter: FilterQuery<T> = {}) {
    return this.model.find(filter);
  }

  updateById(id: string, update: UpdateQuery<T>) {
    return this.model.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  }

  deleteById(id: string) {
    return this.model.findByIdAndDelete(id);
  }
}
