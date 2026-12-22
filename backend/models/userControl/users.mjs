import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import dbConnection from "../dbConnect.mjs";

const UsersSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    roles: [
      {
        role: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "roles",
        },
        customPermissions: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "permissions",
          },
        ],
      },
    ],
    lastLoginAt: Date,
    inactivityTimeout: {
      type: Number,
      default: 900, // 15 minutes in seconds
      min: 300, // 5 minutes minimum
      max: 1800, // 30 minutes maximum
    },
    // Status is no longer stored in the database
    // It is determined dynamically from activeSessions
  },
  { timestamps: true, collection: "users" },
);

UsersSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const UserModel = dbConnection.model("users", UsersSchema);

export default UserModel;
