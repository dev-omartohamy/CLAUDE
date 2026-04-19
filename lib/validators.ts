import { z } from "zod";
import { LETTER_GRADES } from "./gpa";

export const roleSchema = z.enum(["admin", "professor", "student"]);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const departmentSchema = z.object({
  code: z.string().min(1).max(10).trim().toUpperCase(),
  name: z.string().min(1).max(100).trim(),
});

export const courseSchema = z.object({
  code: z.string().min(1).max(10).trim().toUpperCase(),
  title: z.string().min(1).max(200).trim(),
  creditHours: z.coerce.number().int().min(1).max(6),
  department: z.string().min(1),
  description: z.string().max(1000).optional().default(""),
  prerequisites: z.array(z.string()).default([]),
});

export const semesterSchema = z.object({
  name: z.string().min(1).max(40).trim(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  registrationOpen: z.coerce.boolean().default(false),
  isCurrent: z.coerce.boolean().default(false),
});

const meetingSchema = z.object({
  day: z.coerce.number().int().min(0).max(6),
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
  room: z.string().max(40).optional().default(""),
});

export const sectionSchema = z.object({
  course: z.string().min(1),
  semester: z.string().min(1),
  professor: z.string().min(1),
  capacity: z.coerce.number().int().min(1).max(500),
  schedule: z.array(meetingSchema).min(1),
});

export const studentSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  studentId: z.string().min(1).max(20),
  department: z.string().min(1),
  level: z.coerce.number().int().min(1).max(5),
  admissionYear: z.coerce.number().int().min(1950).max(2100),
});

export const professorSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  employeeId: z.string().min(1).max(20),
  department: z.string().min(1),
  title: z.string().max(40).optional().default("Lecturer"),
});

export const gradeSchema = z.object({
  enrollmentId: z.string().min(1),
  grade: z.enum(LETTER_GRADES),
});

export const gradesSubmitSchema = z.object({
  sectionId: z.string().min(1),
  grades: z.array(gradeSchema),
});

export type CourseInput = z.infer<typeof courseSchema>;
export type SemesterInput = z.infer<typeof semesterSchema>;
export type SectionInput = z.infer<typeof sectionSchema>;
export type StudentInput = z.infer<typeof studentSchema>;
export type ProfessorInput = z.infer<typeof professorSchema>;
export type DepartmentInput = z.infer<typeof departmentSchema>;
