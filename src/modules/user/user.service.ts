import { User } from "./user.model";
import { AppError } from "../../utils/errors";

function profile(user: any, includeEmail = false) {
  const result: any = {
    id: user._id,
    name: user.name,
    username: user.username,
    bio: user.bio,
    profilePicture: user.profilePicture,
    isPrivate: user.isPrivate,
    followersCount: user.followers.length,
    followingCount: user.following.length
  };
  if (includeEmail) result.email = user.email;
  return result;
}

export async function getMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found");
  return profile(user, true);
}

export async function updateMe(userId: string, data: Record<string, unknown>) {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found");
  if (data.username && data.username !== user.username) {
    const exists = await User.exists({ username: String(data.username).toLowerCase(), _id: { $ne: userId } });
    if (exists) throw new AppError(409, "Username is already used");
  }
  Object.assign(user, data);
  await user.save();
  return profile(user, true);
}

export async function getProfile(viewerId: string | undefined, targetId: string) {
  const user = await User.findById(targetId);
  if (!user) throw new AppError(404, "User not found");
  const isFollowing = viewerId ? user.followers.some((id) => id.toString() === viewerId) : false;
  if (user.isPrivate && !isFollowing && viewerId !== targetId) {
    return {
      id: user._id, name: user.name, username: user.username,
      isPrivate: true, followersCount: user.followers.length,
      followingCount: user.following.length, isFollowing
    };
  }
  return { ...profile(user), isFollowing };
}

export async function follow(viewerId: string, targetId: string) {
  if (viewerId === targetId) throw new AppError(400, "You cannot follow yourself");
  const target = await User.findById(targetId);
  const viewer = await User.findById(viewerId);
  if (!target || !viewer) throw new AppError(404, "User not found");
  if (target.isPrivate) throw new AppError(403, "This account is private");
  await User.updateOne({ _id: targetId }, { $addToSet: { followers: viewerId } });
  await User.updateOne({ _id: viewerId }, { $addToSet: { following: targetId } });
  return { message: "User followed" };
}

export async function unfollow(viewerId: string, targetId: string) {
  await User.updateOne({ _id: targetId }, { $pull: { followers: viewerId } });
  await User.updateOne({ _id: viewerId }, { $pull: { following: targetId } });
  return { message: "User unfollowed" };
}

export async function searchUsers(viewerId: string | undefined, query: string) {
  if (!query?.trim()) throw new AppError(400, "Search query q is required");
  const users = await User.find({
    _id: { $ne: viewerId },
    isPrivate: false,
    $or: [
      { username: { $regex: query.trim(), $options: "i" } },
      { name: { $regex: query.trim(), $options: "i" } }
    ]
  }).limit(20);
  return users.map((user) => profile(user));
}

export async function suggestions(userId: string) {
  const me = await User.findById(userId);
  if (!me) throw new AppError(404, "User not found");
  const excluded = [userId, ...me.following.map((id) => id.toString())];
  const users = await User.find({ _id: { $nin: excluded }, isPrivate: false }).limit(10);
  return users.map((user) => profile(user));
}

export async function updatePrivacy(userId: string, isPrivate: boolean) {
  const user = await User.findByIdAndUpdate(userId, { isPrivate }, { new: true });
  if (!user) throw new AppError(404, "User not found");
  return { isPrivate: user.isPrivate };
}
