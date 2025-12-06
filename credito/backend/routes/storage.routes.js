import express from "express";
import { uploadFile } from "../controllers/storage.controller.js";
import authenticateToken  from "../middlewares/firebaseAuth.js";

const router = express.Router();

router.post("/upload", authenticateToken, uploadFile);

export default router;
