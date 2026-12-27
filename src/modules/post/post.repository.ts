import { AbstractRepository } from "../../repositories/abstract.repository";
import { Post, IPost } from "./post.model";

class PostRepository extends AbstractRepository<IPost> {
  constructor() { super(Post); }
}

export const postRepository = new PostRepository();
