import { ObjectId } from "mongodb";
import { getDB } from "./db/mongo"
import { IResolvers } from "@graphql-tools/utils";
import { User } from "./types/User";
import { createUser, validateUser } from "./collections/usersPosts";
import { signToken } from "./utils/auth";

const nameCollection = "Posts";

export const resolvers: IResolvers = {
  Query: {
    getPosts: async () => {
      const db = getDB();
      return db.collection(nameCollection).find().toArray();
    },

    getPost: async (_, { id }) => {
      const db = getDB();
      return db.collection(nameCollection).findOne({ _id: new ObjectId(id) });
    },
    me: async (_, __, { user }) => {
      if (!user) return null;
      return {
        _id: user._id.toString(),
        email: user.email,
      };
    },
  },

  Mutation: {
    addPost: async (_, { title, content, author, releasedDate }) => {
      const db = getDB();
      const result = await db.collection(nameCollection).insertOne({
        title,
        content,
        author,
        releasedDate,
      });
      return {
        _id: result.insertedId,
        title,
        content,
        author,
        releasedDate,
      };
    },
    updatePost: async (
      _,
      { _id, title, content, releasedDate }: 
      { _id: string; title?: string; content?: string; releasedDate?: string },
      { user }
    ) => {
      if (!user) {
        throw new Error("User not valid");
      }

      const db = getDB();

      const updateObj: any = {};
      if (title !== undefined) updateObj.title = title;
      if (content !== undefined) updateObj.content = content;
      if (releasedDate !== undefined) updateObj.releasedDate = releasedDate;

      const result = await db.collection(nameCollection).updateOne(
        { _id: new ObjectId(_id), userId: new ObjectId(user._id) },
        { $set: updateObj }
      );

      if (result.matchedCount === 0) {
        throw new Error("Post not found");
      }

      return await db.collection(nameCollection).findOne({
        _id: new ObjectId(_id),
      });
    },



    deletePost: async (_, { _id }: { _id: string }, { user }) => {
      if (!user) {
        throw new Error("User not valid");
      }

      const db = getDB();

      const result = await db.collection(nameCollection).deleteOne({
        _id: new ObjectId(_id),
        userId: new ObjectId(user._id),
      });

      if (result.deletedCount === 0) {
        throw new Error("Post not found");
      }

      return true;
    },
    register: async (
      _,
      { email, password }: { email: string; password: string }
    ) => {
      const userId = await createUser(email, password);
      return signToken(userId);
    },
    login: async (
      _,
      { email, password }: { email: string; password: string }
    ) => {
      const user = await validateUser(email, password);
      if (!user) throw new Error("Invalid credentials");
      return signToken(user._id.toString());
    },
  },
};