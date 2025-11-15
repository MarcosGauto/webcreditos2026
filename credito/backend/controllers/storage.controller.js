import { bucket } from "../firebase.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export const uploadFile = [
    upload.single("file"),
    async (req, res) => {
        if (!req.file) return res.status(400).send("No se subió ningún archivo");

        try {
            const file = bucket.file(req.file.originalname);
            const stream = file.createWriteStream({
                metadata: { contentType: req.file.mimetype },
            });

            stream.on("error", (err) => res.status(500).send(err));
            stream.on("finish", async () => {
                await file.makePublic();
                res.json({
                    url: `https://storage.googleapis.com/${bucket.name}/${file.name}`,
                });
            });

            stream.end(req.file.buffer);
        } catch (err) {
            res.status(500).send(err.message);
        }
    }
];
