import { Types } from "mongoose";
import { postRepository } from "./post.repository";
import { User } from "../user/user.model";
import { AppError } from "../../utils/errors";

function validId(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid id");
}

async function canView(post: any, viewerId?: string) {
  if (post.visibility === "public") return true;
  if (!viewerId) return false;
  if (post.author._id.toString() === viewerId) return true;
  if (post.visibility === "private") return false;
  const author = await User.findById(post.author._id).select("followers");
  return Boolean(author?.followers.some((id) => id.toString() === viewerId));
}

export async function createPost(authorId: string, data: { content?: string; visibility?: "public" | "followers" | "private"; image?: string }) {
  if (!data.content?.trim() && !data.image) throw new AppError(400, "Post content or image is required");
  const post = await postRepository.create({ author: new Types.ObjectId(authorId), content: data.content?.trim() || "", visibility: data.visibility || "public", image: data.image } as any);
  return post.populate("author", "name username profilePicture");
}

export async function getPosts(viewerId?: string) {
  const posts = await postRepository.findMany().populate("author", "name username profilePicture").sort({ createdAt: -1 });
  const visible = [];
  for (const post of posts) if (await canView(post, viewerId)) visible.push(post);
  return visible;
}

export async function getPost(id: string, viewerId?: string) {
  validId(id);
  const post = await postRepository.findById(id).populate("author", "name username profilePicture");
  if (!post) throw new AppError(404, "Post not found");
  if (!(await canView(post, viewerId))) throw new AppError(403, "You cannot view this post");
  return post;
}

export async function updatePost(id: string, userId: string, data: { content?: string; visibility?: "public" | "followers" | "private" }) {
  validId(id);
  const post = await postRepository.findById(id);
  if (!post) throw new AppError(404, "Post not found");
  if (post.author.toString() !== userId) throw new AppError(403, "You can only update your own posts");
  if (data.content !== undefined && !data.content.trim()) throw new AppError(400, "Post content cannot be empty");
  Object.assign(post, data);
  await post.save();
  return post.populate("author", "name username profilePicture");
}

export async function deletePost(id: string, userId: string) {
  validId(id);
  const post = await postRepository.findById(id);
  if (!post) throw new AppError(404, "Post not found");
  if (post.author.toString() !== userId) throw new AppError(403, "You can only delete your own posts");
  await post.deleteOne();
  return { message: "Post deleted successfully" };
}
