import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import express from "express";
import upload from "../utils/multer.js";
import { uploadMedia } from "../utils/cloudinary.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

router.post("/video-signature", isAuthenticated, authorizeRoles("instructor", "admin"), (req, res) => {
  const { CLOUD_NAME, API_KEY, API_SECRET } = process.env;
  if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
    return res.status(503).json({ message: "Media uploads are not configured" });
  }
  const params = {
    timestamp: Math.floor(Date.now() / 1000),
    public_id: `lectures/${req.id}/${randomUUID()}`,
    overwrite: "false",
  };
  res.set("Cache-Control", "no-store").json({
    cloud: CLOUD_NAME,
    fields: {
      ...params,
      api_key: API_KEY,
      signature: cloudinary.utils.api_sign_request(params, API_SECRET),
    },
  });
});

router
  .route("/upload-video")
  .post(isAuthenticated, authorizeRoles("instructor", "admin"), upload.single("file"), async (req, res) => {
    try {
      const result = await uploadMedia(req.file.path);
      res.status(200).json({
        success: true,
        message: "File uploaded successfully.",
        data: result,
      });
    } catch (error) {
      console.error("Video upload error:", error);
      res.status(500).json({ message: "Error uploading file" });
    }
  });

export default router;