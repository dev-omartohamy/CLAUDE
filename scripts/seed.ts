import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Department } from "../models/Department";
import { Course } from "../models/Course";
import { Student } from "../models/Student";
import { Professor } from "../models/Professor";
import { Semester } from "../models/Semester";
import { Section } from "../models/Section";

async function upsertUser(
  name: string,
  email: string,
  password: string,
  role: "admin" | "professor" | "student"
) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { name, email: email.toLowerCase(), passwordHash, role },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not set");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // Department
  const cs = await Department.findOneAndUpdate(
    { code: "CS" },
    { code: "CS", name: "Computer Science" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Admin
  await upsertUser("Admin User", "admin@chms.local", "Admin@123", "admin");

  // Professor
  const profUser = await upsertUser("Prof. Alex Carter", "prof1@chms.local", "Prof@123", "professor");
  const professor = await Professor.findOneAndUpdate(
    { userId: profUser._id },
    {
      userId: profUser._id,
      employeeId: "P-1001",
      department: cs._id,
      title: "Associate Professor",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Students
  const studentPayloads = [
    { name: "Sara Ahmed", email: "student1@chms.local", password: "Student@123", studentId: "S-24001" },
    { name: "Omar Youssef", email: "student2@chms.local", password: "Student@123", studentId: "S-24002" },
    { name: "Lina Hassan", email: "student3@chms.local", password: "Student@123", studentId: "S-24003" },
  ];
  for (const p of studentPayloads) {
    const u = await upsertUser(p.name, p.email, p.password, "student");
    await Student.findOneAndUpdate(
      { userId: u._id },
      {
        userId: u._id,
        studentId: p.studentId,
        department: cs._id,
        level: 1,
        admissionYear: new Date().getFullYear(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  // Courses
  const csIntro = await Course.findOneAndUpdate(
    { code: "CS101" },
    { code: "CS101", title: "Intro to Computer Science", creditHours: 3, department: cs._id, prerequisites: [] },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const mathCalc = await Course.findOneAndUpdate(
    { code: "MA101" },
    { code: "MA101", title: "Calculus I", creditHours: 3, department: cs._id, prerequisites: [] },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Course.findOneAndUpdate(
    { code: "CS201" },
    {
      code: "CS201",
      title: "Data Structures",
      creditHours: 3,
      department: cs._id,
      prerequisites: [csIntro._id],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Course.findOneAndUpdate(
    { code: "CS301" },
    {
      code: "CS301",
      title: "Algorithms",
      creditHours: 4,
      department: cs._id,
      prerequisites: [csIntro._id, mathCalc._id],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Current semester
  const today = new Date();
  const end = new Date(today);
  end.setMonth(end.getMonth() + 4);
  await Semester.updateMany({ isCurrent: true }, { isCurrent: false });
  const semester = await Semester.findOneAndUpdate(
    { name: "Fall 2026" },
    {
      name: "Fall 2026",
      startDate: today,
      endDate: end,
      registrationOpen: true,
      isCurrent: true,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Sections
  await Section.findOneAndUpdate(
    { course: csIntro._id, semester: semester._id },
    {
      course: csIntro._id,
      semester: semester._id,
      professor: professor._id,
      capacity: 30,
      schedule: [
        { day: 1, start: "09:00", end: "10:30", room: "R-101" },
        { day: 3, start: "09:00", end: "10:30", room: "R-101" },
      ],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Section.findOneAndUpdate(
    { course: mathCalc._id, semester: semester._id },
    {
      course: mathCalc._id,
      semester: semester._id,
      professor: professor._id,
      capacity: 30,
      schedule: [
        { day: 2, start: "11:00", end: "12:30", room: "R-205" },
        { day: 4, start: "11:00", end: "12:30", room: "R-205" },
      ],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Seed complete.");
  console.log("Login credentials:");
  console.log("  admin@chms.local    / Admin@123");
  console.log("  prof1@chms.local    / Prof@123");
  console.log("  student1@chms.local / Student@123");

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
