import 'dotenv/config';
import mongoose from 'mongoose';
import Career from '../models/Career.js';
import careers from './careers.js';

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge');
await Career.deleteMany({});
await Career.insertMany(careers);
console.log(`Seeded ${careers.length} careers`);
await mongoose.disconnect();
