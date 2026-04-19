import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CourseSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    creditHours: { type: Number, required: true, min: 1, max: 6 },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    description: { type: String, default: "" },
    prerequisites: [{ type: Schema.Types.ObjectId, ref: "Course" }],
  },
  { timestamps: true }
);

export type CourseDoc = InferSchemaType<typeof CourseSchema> & { _id: mongoose.Types.ObjectId };

export const Course: Model<CourseDoc> =
  (mongoose.models.Course as Model<CourseDoc>) || mongoose.model<CourseDoc>("Course", CourseSchema);
