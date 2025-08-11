// // src/app/api/auth/me/route.js
import { authMiddleware } from "@/lib/authMiddleware";

import connectDB from "@/lib/connectDb";
import User from "@/models/User";
import formidable from "formidable";
import path from "path";
import { Readable } from "stream";

export async function GET(req) {
  try {
    const user = await authMiddleware(req);

    console.log(user);

    return new Response(JSON.stringify(user), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// import jwt from "jsonwebtoken";

// export async function applyMiddleware(req) {
//   try {
//     const authHeader = req.headers.get("authorization");

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return { error: "No token provided", status: 401 };
//     }

//     const token = authHeader.split(" ")[1];

//     // Verify token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     return { user: decoded, status: 200 };
//   } catch (error) {
//     return { error: "Invalid or expired token", status: 401 };
//   }
// }

export const config = {
  api: {
    bodyParser: false,
  },
};

// Convert Web Request → Node-like request with headers for formidable
function toNodeRequest(webReq) {
  const reader = webReq.body.getReader();
  const nodeStream = new Readable({
    async read() {
      const { done, value } = await reader.read();
      if (done) {
        this.push(null);
      } else {
        this.push(Buffer.from(value));
      }
    },
  });

  // Add headers in the format formidable expects
  nodeStream.headers = {};
  for (const [key, value] of webReq.headers.entries()) {
    nodeStream.headers[key.toLowerCase()] = value;
  }

  return nodeStream;
}

export async function PATCH(req) {
  try {
    await connectDB();
    const loggedUser = await authMiddleware(req);

    const uploadDir = path.join(process.cwd(), "public/uploads");
    const form = formidable({
      multiples: false,
      uploadDir,
      keepExtensions: true,
    });

    const nodeReq = toNodeRequest(req);

    const { fields, files } = await new Promise((resolve, reject) => {
      form.parse(nodeReq, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });

    const { name, bio, interests } = fields;
    let profilePictureUrl = loggedUser.profilePicture;

    if (files.profilePicture) {
      const filePath = `/uploads/${path.basename(
        files.profilePicture.filepath
      )}`;
      profilePictureUrl = filePath;
    }

    const updatedUser = await User.findByIdAndUpdate(
      loggedUser._id,
      {
        name,
        bio,
        interests: interests ? JSON.parse(interests) : loggedUser.interests,
        profilePicture: profilePictureUrl,
      },
      { new: true }
    );

    return new Response(JSON.stringify(updatedUser), {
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
