import express from "express";
import { claimAirdrop } from "../controllers/airdrop.controller.js";

const router = express.Router();

router.post("/claim-airdrop", claimAirdrop);

export default router;
