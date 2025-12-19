import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
 
// allow larger JSON bodies (for Base64 images & files)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// ====== SCHEMAS & MODELS ======
const userSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  username: String,
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  role: String,
  department: String,
  year: String,
  section: String,
  avatar: String,
  isActive: { type: Boolean, default: true }
});

const groupSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: String,
  description: String,
  type: String,
  createdBy: Number,
  members: [Number],
  admins: [Number],
  createdAt: String
});

const postSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  groupId: Number,
  author: {
    id: Number,
    username: String,
    firstName: String,
    lastName: String,
    email: String,
    role: String,
    department: String,
    year: String,
    section: String,
    avatar: String
  },
  title: String,
  image: String,
  description: String,
  fromDate: String,
  toDate: String,
  venue: String,
  likes: [Number],
  comments: [
    {
      id: Number,
      userId: Number,
      text: String,
      timestamp: String
    }
  ],
  savedBy: [Number],
  timestamp: String
});

const materialSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  title: String,
  subject: String,
  description: String,
  fileUrl: String,
  fileName: String,
  uploadedBy: Number,
  timestamp: String
});

const messageSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  senderId: Number,
  receiverId: Number,
  text: String,
  file: {
    name: String,
    type: String,
    url: String,
    mimeType: String
  },
  timestamp: String,
  isRead: { type: Boolean, default: false }
});

const User = mongoose.model("User", userSchema);
const Group = mongoose.model("Group", groupSchema);
const Post = mongoose.model("Post", postSchema);
const StudyMaterial = mongoose.model("StudyMaterial", materialSchema);
const Message = mongoose.model("Message", messageSchema);

const generateId = () => Date.now();

// ====== AUTH ROUTES ======
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });

    if (!user) {
      return res.status(401).json({ message: "Invalid username or password." });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "This user account has been deactivated." });
    }
    res.json(user);
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== USERS ======
app.get("/api/users", async (req, res) => {
  const users = await User.find().lean();
  res.json(users);
});

app.post("/api/users", async (req, res) => {
  try {
    const body = req.body;
    const user = new User({
      ...body,
      id: body.id || generateId(),
      isActive: body.isActive ?? true
    });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updated = await User.findOneAndUpdate({ id }, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== GROUPS ======
app.get("/api/groups", async (req, res) => {
  const groups = await Group.find().lean();
  res.json(groups);
});

app.post("/api/groups", async (req, res) => {
  try {
    const body = req.body;
    const group = new Group({
      ...body,
      id: body.id || generateId()
    });
    await group.save();
    res.status(201).json(group);
  } catch (err) {
    console.error("Create group error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/groups/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
  const updated = await Group.findOneAndUpdate({ id }, req.body, { new: true });
  res.json(updated);
  } catch (err) {
    console.error("Update group error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== POSTS ======
app.get("/api/posts", async (req, res) => {
  const posts = await Post.find().lean();
  res.json(posts);
});

app.post("/api/posts", async (req, res) => {
  try {
    const body = req.body;
    const post = new Post({
      ...body,
      id: body.id || generateId()
    });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    console.error("Create post error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/posts/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updated = await Post.findOneAndUpdate({ id }, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    console.error("Update post error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/posts/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await Post.deleteOne({ id });
    res.status(204).end();
  } catch (err) {
    console.error("Delete post error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== STUDY MATERIALS ======
app.get("/api/materials", async (req, res) => {
  const materials = await StudyMaterial.find().lean();
  res.json(materials);
});

app.post("/api/materials", async (req, res) => {
  try {
    const body = req.body;
    const material = new StudyMaterial({
      ...body,
      id: body.id || generateId()
    });
    await material.save();
    res.status(201).json(material);
  } catch (err) {
    console.error("Create material error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== MESSAGES ======
app.get("/api/messages", async (req, res) => {
  const messages = await Message.find().lean();
  res.json(messages);
});

app.post("/api/messages", async (req, res) => {
  try {
    const body = req.body;
    const message = new Message({
      ...body,
      id: body.id || generateId()
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    console.error("Create message error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.patch("/api/messages/mark-read", async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;
    await Message.updateMany(
      { senderId, receiverId, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ====== SEED ADMIN USER ======
async function seedAdmin() {
  const existing = await User.findOne({ username: "Admin" });
  if (!existing) {
    const admin = new User({
      id: generateId(),
      username: "Admin",
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com",
      password: "Admin@123",
      role: "Admin",
      department: "Administration",
      year: "",
      section: "",
      avatar: "",
      isActive: true
    });
    await admin.save();
    console.log("Seeded default Admin user (Admin / Admin@123)");
  }
}

// ====== CONNECT & START ======
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
