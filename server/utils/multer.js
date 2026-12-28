import multer from "multer";

const upload = multer({dest: process.env.VERCEL ? "/tmp/meropathshala-uploads" : "uploads/"});
export default upload
