import mongoose, { Schema, Document } from "mongoose";

export interface ITransaction extends Document {
  type: string;
  from?: string;
  to?: string;
  amount: number;
  mint: string;
  txsig: string;
  meta?: any;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  type: { type: String, required: true }, // e.g., 'airdrop' | 'fund_bounty' | 'payout'
  from: String,
  to: String,
  amount: { type: Number, required: true },
  mint: { type: String, required: true },
  txsig: { type: String, required: true, index: true },
  meta: Schema.Types.Mixed,
  createdAt: { type: Date, default: () => new Date() },
});

export const TransactionModel = mongoose.model<ITransaction>("Transaction", TransactionSchema);
