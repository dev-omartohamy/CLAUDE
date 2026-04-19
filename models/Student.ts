import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const StudentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    studentId: { type: String, required: true, unique: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    level: { type: Number, required: true, min: 1, max: 5, default: 1 },
    admissionYear: { type: Number, required: true },
    cachedCGPA: { type: Number, default: 0 },
    cachedEarnedCredits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type StudentDoc = InferSchemaType<typeof StudentSchema> & { _id: mongoose.Types.ObjectId };

export const Student: Model<StudentDoc> =
  (mongoose.models.Student as Model<StudentDoc>) || mongoose.model<StudentDoc>("Student", StudentSchema);
