import jwt from "jsonwebtoken";
import User from "@/models/User";
import connectDB from "./connectDb";

export const authMiddleware = async (req) => {
  await connectDB();

  // ✅ Get token from Authorization header
  const authHeader = req.headers.get("authorization"); // lowercase is standard
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized: No token provided");
  }

  const token = authHeader.split(" ")[1];

  // ✅ Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Unauthorized: Invalid or expired token");
  }

  // ✅ Extract userId from payload
  const userId = decoded.id || decoded.userId;
  if (!userId) {
    throw new Error("Unauthorized: Invalid token payload");
  }

  // ✅ Fetch user from DB (excluding password)
  const user = await User.findById(userId).select("-password");
  if (!user) throw new Error("User not found");

  return user;
};
