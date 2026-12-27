import { Schema, model, Document, Types } from "mongoose";

export type ReactionType = "like" | "love" | "haha" | "sad" | "angry";
export interface IReaction extends Document {
  user: Types.ObjectId;
  target: Types.ObjectId;
  targetModel: "Post" | "User";
  type: ReactionType;
}

const reactionSchema = new Schema<IReaction>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  target: { type: Schema.Types.ObjectId, required: true, refPath: "targetModel" },
  targetModel: { type: String, required: true, enum: ["Post", "User"] },
  type: { type: String, required: true, enum: ["like", "love", "haha", "sad", "angry"] }
}, { timestamps: true });
reactionSchema.index({ user: 1, target: 1, targetModel: 1 }, { unique: true });
export const Reaction = model<IReaction>("Reaction", reactionSchema);
