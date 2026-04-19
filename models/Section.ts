import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const MeetingSchema = new Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    start: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    end: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    room: { type: String, default: "" },
  },
  { _id: false }
);

const SectionSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    semester: { type: Schema.Types.ObjectId, ref: "Semester", required: true },
    professor: { type: Schema.Types.ObjectId, ref: "Professor", required: true },
    capacity: { type: Number, required: true, min: 1, default: 30 },
    schedule: { type: [MeetingSchema], default: [] },
  },
  { timestamps: true }
);

SectionSchema.index({ course: 1, semester: 1 });

export type SectionDoc = InferSchemaType<typeof SectionSchema> & { _id: mongoose.Types.ObjectId };

export const Section: Model<SectionDoc> =
  (mongoose.models.Section as Model<SectionDoc>) || mongoose.model<SectionDoc>("Section", SectionSchema);
