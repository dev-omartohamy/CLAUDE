import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const DepartmentSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export type DepartmentDoc = InferSchemaType<typeof DepartmentSchema> & { _id: mongoose.Types.ObjectId };

export const Department: Model<DepartmentDoc> =
  (mongoose.models.Department as Model<DepartmentDoc>) ||
  mongoose.model<DepartmentDoc>("Department", DepartmentSchema);
