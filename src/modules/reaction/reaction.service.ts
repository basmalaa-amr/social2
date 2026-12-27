import { Types } from "mongoose";
import { Reaction, ReactionType } from "./reaction.model";
import { Post } from "../post/post.model";
import { AppError } from "../../utils/errors";

export async function reactToPost(userId: string, postId: string, type: ReactionType) {
  if (!Types.ObjectId.isValid(postId)) throw new AppError(400, "Invalid post id");
  const post = await Post.findById(postId);
  if (!post) throw new AppError(404, "Post not found");
  const reaction = await Reaction.findOneAndUpdate(
    { user: userId, target: postId, targetModel: "Post" },
    { $set: { type } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return reaction;
}

export async function removePostReaction(userId: string, postId: string) {
  if (!Types.ObjectId.isValid(postId)) throw new AppError(400, "Invalid post id");
  await Reaction.findOneAndDelete({ user: userId, target: postId, targetModel: "Post" });
  return { message: "Reaction removed" };
}

export async function getPostReactions(postId: string) {
  if (!Types.ObjectId.isValid(postId)) throw new AppError(400, "Invalid post id");
  const reactions = await Reaction.find({ target: postId, targetModel: "Post" }).populate("user", "name username profilePicture");
  const counts = reactions.reduce<Record<string, number>>((result, item) => {
    result[item.type] = (result[item.type] || 0) + 1;
    return result;
  }, {});
  return { counts, reactions };
}
