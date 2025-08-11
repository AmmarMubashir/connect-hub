"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function MyPostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/posts/mine", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setPosts(data);
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading...
      </div>
    );
  }

  if (!posts.length) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        You haven't posted anything yet.
      </div>
    );
  }

  const deletePost = async (postId) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("You must be logged in");
      return;
    }

    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      } else {
        const { error } = await res.json();
        alert(error || "Failed to delete post");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting post");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">My Posts</h1>
      <div className="space-y-6">
        {posts.map((post) => (
          <div
            key={post._id}
            className="bg-white p-4 rounded-lg shadow border border-black"
          >
            <div className="flex justify-between">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={post.user?.profilePicture || "/default-avatar.png"}
                  alt={post.user?.name}
                  className="w-10 h-10 rounded-full border"
                />
                <div>
                  <p className="font-semibold">{post.user?.name}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div>
                <button onClick={() => deletePost(post._id)}>Delete</button>
              </div>
            </div>
            <p className="mb-3">{post.text}</p>
            {post.image && (
              <img
                src={post.image}
                alt="Post"
                className="w-full rounded-lg border"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
