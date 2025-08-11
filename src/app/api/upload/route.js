import path from "path";
import fs from "fs/promises";
import connectDB from "@/lib/connectDb";
import { authMiddleware } from "@/lib/authMiddleware";
import Post from "@/models/Post";

export async function POST(req) {
  try {
    await connectDB();
    const loggedUser = await authMiddleware(req);

    const formData = await req.formData();
    const text = formData.get("text");
    const image = formData.get("image"); // File object

    if (!text || text.trim() === "") {
      return new Response(JSON.stringify({ error: "Text is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    let imageUrl = null;
    if (image && image.name) {
      const uploadDir = path.join(process.cwd(), "public/uploads");
      await fs.mkdir(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, image.name);
      const arrayBuffer = await image.arrayBuffer();
      await fs.writeFile(filePath, Buffer.from(arrayBuffer));

      imageUrl = `/uploads/${image.name}`;
    }

    const newPost = await Post.create({
      user: loggedUser._id,
      text,
      image: imageUrl,
    });

    return new Response(JSON.stringify(newPost), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Post creation error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
