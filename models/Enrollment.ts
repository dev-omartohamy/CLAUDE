import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { LETTER_GRADES } from "@/lib/gpa";

const EnrollmentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    section: { type: Schema.Types.ObjectId, ref: "Section", required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    semester: { type: Schema.Types.ObjectId, ref: "Semester", required: true, index: true },
    creditHours: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["enrolled", "dropped", "completed"],
      default: "enrolled",
      required: true,
    },
    grade: { type: String, enum: [...LETTER_GRADES, null], default: null },
    gradePoints: { type: Number, default: null },
  },
  { timestamps: true }
);

EnrollmentSchema.index({ student: 1, section: 1 }, { unique: true });
EnrollmentSchema.index({ student: 1, course: 1, status: 1 });

export type EnrollmentDoc = InferSchemaType<typeof EnrollmentSchema> & { _id: mongoose.Types.ObjectId };

export const Enrollment: Model<EnrollmentDoc> =
  (mongoose.models.Enrollment as Model<EnrollmentDoc>) ||
  mongoose.model<EnrollmentDoc>("Enrollment", EnrollmentSchema);
