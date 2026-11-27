import mongoose from 'mongoose';
const skillSchema = new mongoose.Schema(
  {
    skill: String,
    level: { type: Number, min: 1, max: 5 }, // level the career expects
    importance: { type: Number, min: 1, max: 3 }, // 3 = core skill
    prerequisites: [String],
    resource: { title: String, url: String },
  },
  { _id: false }
);
const careerSchema = new mongoose.Schema({
  slug: { type: String, unique: true },
  name: String,
  icon: String,
  tagline: String,
  description: String,
  dayToDay: String,
  tags: [String],
  requiredSkills: [skillSchema],
  projects: [{ _id: false, title: String, skills: [String] }],
});
export default mongoose.model('Career', careerSchema);
