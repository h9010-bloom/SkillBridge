import mongoose from 'mongoose';
const assessmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerSlug: String,
    careerName: String,
    education: String,
    hoursPerWeek: Number,
    interests: [String],
    skills: [{ _id: false, skill: String, level: Number }],
    result: mongoose.Schema.Types.Mixed, // readiness, verdict, analysis, roadmap, projects, narrative
    completed: [String], // roadmap skills the student has ticked off
  },
  { timestamps: true }
);
export default mongoose.model('Assessment', assessmentSchema);
