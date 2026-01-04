import mongoose from "mongoose";

const JobSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    skills: { type: [String], default: [] },

    experienceLevel: { type: String, enum: ["entry", "intermediate", "expert"], default: "intermediate" },
    jobType: { type: String, enum: ["hourly", "fixed"], default: "fixed" },

    budgetMin: { type: Number, default: 50 },
    budgetMax: { type: Number, default: 300 },

    location: { type: String, default: "" },
    status: { type: String, enum: ["open", "closed"], default: "open" },

    proposalsCount: { type: Number, default: 0 },

    // Optional embedding
    embedding: { type: [Number], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Job", JobSchema);
