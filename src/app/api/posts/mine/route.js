import connectDB from "@/lib/connectDb";
import { authMiddleware } from "@/lib/authMiddleware";
import Post from "@/models/Post";

export async function GET(req) {
  try {
    await connectDB();
    const loggedUser = await authMiddleware(req);

    const posts = await Post.find({ user: loggedUser._id })
      .populate("user", "name username profilePicture")
      .sort({ createdAt: -1 });

    return new Response(JSON.stringify(posts), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
