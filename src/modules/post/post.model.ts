import { Schema, model, Document, Types } from "mongoose";

export type PostVisibility = "public" | "followers" | "private";

export interface IPost extends Document {
  author: Types.ObjectId;
  content: string;
  image?: string;
  visibility: PostVisibility;
}

const postSchema = new Schema<IPost>({
  author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  content: { type: String, trim: true, maxlength: 2000, default: "" },
  image: String,
  visibility: { type: String, enum: ["public", "followers", "private"], default: "public" }
}, { timestamps: true });

postSchema.index({ createdAt: -1 });
export const Post = model<IPost>("Post", postSchema);
