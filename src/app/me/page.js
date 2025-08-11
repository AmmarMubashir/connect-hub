"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function MePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    interests: "",
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchUser = async () => {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setFormData({
          name: data.name || "",
          bio: data.bio || "",
          interests: data.interests?.join(", ") || "",
        });
      } else {
        localStorage.removeItem("token");
        router.push("/login");
      }
      setLoading(false);
    };

    fetchUser();
  }, [router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    const fd = new FormData();
    fd.append("name", formData.name);
    fd.append("bio", formData.bio);
    fd.append(
      "interests",
      JSON.stringify(formData.interests.split(",").map((i) => i.trim()))
    );
    if (file) {
      fd.append("profilePicture", file);
    }

    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });

    if (res.ok) {
      const updatedUser = await res.json();
      setUser(updatedUser);
      setEditMode(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-6 rounded-lg shadow w-full max-w-md text-center">
        {!editMode ? (
          <>
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-24 h-24 rounded-full mx-auto mb-4 border object-cover"
            />
            <h1 className="text-xl font-bold">{user.name}</h1>
            <p className="text-gray-600">@{user.username}</p>
            <p className="mt-2">{user.bio}</p>
            <div className="mt-4">
              <h2 className="font-semibold">Interests</h2>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {user.interests?.map((interest, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={() => setEditMode(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Edit
              </button>
              <Link
                href="/posts/upload"
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Make a post
              </Link>
              <Link
                href="/posts/my-post"
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                My post
              </Link>
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  router.push("/login");
                }}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="border p-2 w-full mb-3 rounded"
              placeholder="Name"
            />
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="border p-2 w-full mb-3 rounded"
              placeholder="Bio"
            />
            <input
              type="text"
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              className="border p-2 w-full mb-3 rounded"
              placeholder="Interests (comma separated)"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="border p-2 w-full mb-3 rounded"
            />
            <div className="flex justify-center gap-3">
              <button
                onClick={handleSave}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                Save
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
