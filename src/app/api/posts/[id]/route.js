import connectDB from "@/lib/connectDb";
import { authMiddleware } from "@/lib/authMiddleware";
import Post from "@/models/Post";

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const loggedUser = await authMiddleware(req);

    const post = await Post.findById(params.id);
    if (!post) {
      return new Response(JSON.stringify({ error: "Post not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (post.user.toString() !== loggedUser._id.toString()) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    await Post.findByIdAndDelete(params.id);

    return new Response(
      JSON.stringify({ message: "Post deleted successfully" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
