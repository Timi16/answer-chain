import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  wallet: string;
  hasClaimedAirdrop: boolean;
  reputation: number;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  wallet: { type: String, required: true, unique: true, index: true },
  hasClaimedAirdrop: { type: Boolean, default: false },
  reputation: { type: Number, default: 0 },
  createdAt: { type: Date, default: () => new Date() },
});

export const UserModel = mongoose.model<IUser>("User", UserSchema);
