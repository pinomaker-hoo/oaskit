import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMember {
  user: Types.ObjectId;
  role: "owner" | "editor" | "viewer";
}

export interface IProject extends Document {
  name: string;
  description: string;
  owner: Types.ObjectId;
  members: IMember[];
  createdAt: Date;
  updatedAt: Date;
}

const MemberSchema = new Schema<IMember>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["owner", "editor", "viewer"], default: "viewer" },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, maxlength: 50 },
    description: { type: String, default: "", maxlength: 200 },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [MemberSchema],
  },
  { timestamps: true }
);

export const Project =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
