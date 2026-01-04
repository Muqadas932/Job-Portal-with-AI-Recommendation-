import mongoose from "mongoose";

const FreelancerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    title: { type: String, default: "" },
    bio: { type: String, default: "" },
    skills: { type: [String], default: [] },
    hourlyRate: { type: Number, default: 10 },
    location: { type: String, default: "" },
    languages: { type: [String], default: [] },
    portfolio: {
      type: [{ title: String, url: String }],
      default: [],
    },
    resumeUrl: { type: String, default: "" },

    // Optional embeddings (array of floats). MVP uses scoring even if embeddings are empty.
    embedding: { type: [Number], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("FreelancerProfile", FreelancerProfileSchema);
