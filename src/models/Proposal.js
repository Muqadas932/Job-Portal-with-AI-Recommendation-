import mongoose from "mongoose";

const ProposalSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coverLetter: { type: String, default: "" },
    bidType: { type: String, enum: ["hourly", "fixed"], default: "fixed" },
    bidAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["submitted", "shortlisted", "hired", "rejected"], default: "submitted" },
    attachments: { type: [String], default: [] },
  },
  { timestamps: true }
);

ProposalSchema.index({ jobId: 1, freelancerId: 1 }, { unique: true });

export default mongoose.model("Proposal", ProposalSchema);
