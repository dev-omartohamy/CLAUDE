import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ProfessorSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    employeeId: { type: String, required: true, unique: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    title: { type: String, default: "Lecturer" },
  },
  { timestamps: true }
);

export type ProfessorDoc = InferSchemaType<typeof ProfessorSchema> & { _id: mongoose.Types.ObjectId };

export const Professor: Model<ProfessorDoc> =
  (mongoose.models.Professor as Model<ProfessorDoc>) ||
  mongoose.model<ProfessorDoc>("Professor", ProfessorSchema);
