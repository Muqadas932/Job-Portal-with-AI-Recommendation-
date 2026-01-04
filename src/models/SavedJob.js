import mongoose from "mongoose";

const SavedJobSchema = new mongoose.Schema(
  {
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  },
  { timestamps: true }
);

SavedJobSchema.index({ freelancerId: 1, jobId: 1 }, { unique: true });

export default mongoose.model("SavedJob", SavedJobSchema);
