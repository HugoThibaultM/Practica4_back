import { gql } from "apollo-server";



export const typeDefs = gql`
  type User {
    _id: ID!
    name:String!
    email: String!
    password:String!
  }

  type Post {
    _id: ID
    title: String
    releasedDate: String
    platform: String
  }

  type Query {
    me: User
    getPosts: [Post]!
    getPost(id: ID!): Post
  }

  type Mutation {
    addPost(name: String!, platform: String!, releasedDate: String!): Post!
    updatePost(id:ID!,title:String,content:String,author:String,releasedDate:String): Post!
    deletePost(id:ID!): Boolean
    register(email: String!, password: String!): String!
    login(email: String!, password: String!): String!
  }
`;