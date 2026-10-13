import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  donorId: mongoose.Types.ObjectId;
  donationId: mongoose.Types.ObjectId;
  ngoId?: mongoose.Types.ObjectId;
  type: "Approved" | "Rejected" | "Claimed" | "PickedUp" | "Completed";
  title: string;
  ngoName?: string;
  rewardPoints?: number;
  rejectionReason?: string;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    donorId: {
      type: Schema.Types.ObjectId,
      ref: "Donor",
      required: true,
    },
    donationId: {
      type: Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },
    ngoId: {
      type: Schema.Types.ObjectId,
      ref: "NGO",
    },
    type: {
      type: String,
      enum: ["Approved", "Rejected", "Claimed", "PickedUp", "Completed"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    ngoName: {
      type: String,
    },
    rewardPoints: {
      type: Number,
      default: 0,
    },
    rejectionReason: {
      type: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Index for efficient queries
NotificationSchema.index({ donorId: 1, createdAt: -1 });
NotificationSchema.index({ isRead: 1 });

export default mongoose.model<INotification>("Notification", NotificationSchema);
