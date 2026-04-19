import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SemesterSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    registrationOpen: { type: Boolean, default: false },
    isCurrent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type SemesterDoc = InferSchemaType<typeof SemesterSchema> & { _id: mongoose.Types.ObjectId };

export const Semester: Model<SemesterDoc> =
  (mongoose.models.Semester as Model<SemesterDoc>) ||
  mongoose.model<SemesterDoc>("Semester", SemesterSchema);
