// import connectDB from "@/lib/connectDb";
// import User from "@/models/User";
// import bcrypt from "bcrypt";

// export async function POST(req) {
//   try {
//     await connectDB();

//     const body = await req.json();
//     const { username, password, interests, name, bio, profilePicture } = body;

//     if (!username || !password) {
//       return new Response(
//         JSON.stringify({ error: "Missing username or password" }),
//         {
//           status: 400,
//         }
//       );
//     }

//     const existingUser = await User.findOne({ username });
//     if (existingUser) {
//       return new Response(JSON.stringify({ error: "Username already taken" }), {
//         status: 400,
//       });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     const newUser = await User.create({
//       username,
//       password: hashedPassword,
//       interests,
//       name,
//       bio,
//       profilePicture,
//     });

//     return new Response(
//       JSON.stringify({ message: "User registered", user: newUser }),
//       {
//         status: 201,
//       }
//     );
//   } catch (error) {
//     return new Response(JSON.stringify({ error: error.message }), {
//       status: 500,
//     });
//   }
// }

import connectDB from "@/lib/connectDb";
import User from "@/models/User";
import bcrypt from "bcrypt";
import cloudinary from "cloudinary";
import jwt from "jsonwebtoken";

// Cloudinary config
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    await connectDB();

    // Get form data
    const formData = await req.formData();
    const username = formData.get("username");
    const password = formData.get("password");
    const name = formData.get("name");
    const bio = formData.get("bio");
    const interests = formData.get("interests");
    const profilePicture = formData.get("profilePicture"); // File or null

    // Validate
    if (!username || !password) {
      return new Response(
        JSON.stringify({ error: "Missing username or password" }),
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return new Response(JSON.stringify({ error: "Username already taken" }), {
        status: 400,
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Upload image if provided
    let imageUrl = "";
    if (profilePicture && profilePicture.size > 0) {
      const buffer = Buffer.from(await profilePicture.arrayBuffer());

      const uploadRes = await new Promise((resolve, reject) => {
        cloudinary.v2.uploader
          .upload_stream({ folder: "profiles" }, (error, result) => {
            if (error) reject(error);
            else resolve(result);
          })
          .end(buffer);
      });

      imageUrl = uploadRes.secure_url;
    }

    // Create user
    const newUser = await User.create({
      username,
      password: hashedPassword,
      interests: interests ? interests.split(",").map((i) => i.trim()) : [],
      name,
      bio,
      profilePicture: imageUrl,
    });

    // ✅ Generate JWT
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return new Response(
      JSON.stringify({
        message: "User registered successfully",
        token,
        user: newUser,
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
