import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    eventType: { type: String, enum: ["view", "save", "apply", "hide"], required: true },
  },
  { timestamps: true }
);

EventSchema.index({ userId: 1, jobId: 1, eventType: 1, createdAt: -1 });

export default mongoose.model("Event", EventSchema);
