const Design = require("../models/Design");
const User = require("../models/User");
const Notification = require("../models/Notification");
const Jimp = require("jimp");

// --- AI SUPPORT FUNCTION ---
const calculateImageHash = async (imageData) => {
  try {
    let imageBuffer;
    if (imageData.startsWith("http")) {
      imageBuffer = imageData;
    } else {
      imageBuffer = Buffer.from(
        imageData.replace(/^data:image\/\w+;base64,/, ""),
        "base64",
      );
    }

    const image = await Jimp.read(imageBuffer);
    image.resize(16, 16).grayscale();

    let hash = "";
    let totalPixelVal = 0;

    image.scan(0, 0, 16, 16, function (x, y, idx) {
      totalPixelVal += this.bitmap.data[idx];
    });
    const avgVal = totalPixelVal / (16 * 16);

    image.scan(0, 0, 16, 16, function (x, y, idx) {
      hash += this.bitmap.data[idx] >= avgVal ? "1" : "0";
    });

    return hash;
  } catch (error) {
    console.error("Error calculating hash:", error.message);
    return null;
  }
};

const compareHashes = (hash1, hash2) => {
  if (!hash1 || !hash2 || hash1.length !== hash2.length) return 0;

  let sameBits = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] === hash2[i]) sameBits++;
  }

  return (sameBits / hash1.length) * 100;
};

// --- PROCESSING FUNCTIONS ---
const analyzeDesignAI = async (req, res) => {
  const { image } = req.body;

  if (!image) {
    return res.status(400).json({ message: "No image provided" });
  }

  try {
    const currentHash = await calculateImageHash(image);

    if (!currentHash) {
      return res.status(500).json({ message: "Cannot process image" });
    }

    const existingDesigns = await Design.find({
      imageHash: { $exists: true, $ne: "" },
    }).select("imageHash title");

    let maxSimilarity = 0;
    let similarDesignTitle = "";

    for (const design of existingDesigns) {
      if (design.imageHash.length === 256) {
        const similarity = compareHashes(currentHash, design.imageHash);
        if (similarity > maxSimilarity) {
          maxSimilarity = similarity;
          similarDesignTitle = design.title;
        }
      }
    }

    const isDuplicate = maxSimilarity >= 90;
    const aiScore = isDuplicate ? 0 : Math.round(100 - maxSimilarity / 2);

    res.json({
      aiScore,
      isDuplicate,
      maxSimilarity: Math.round(maxSimilarity),
      similarTo: isDuplicate ? similarDesignTitle : null,
      imageHash: currentHash,
    });
  } catch (error) {
    console.error("AI Analyze error:", error);
    res.status(500).json({ message: "Server AI Error" });
  }
};

const getDesigns = async (req, res) => {
  try {
    const { search, page = 1, limit = 9, filter } = req.query;
    let query = {};

    if (search && search.trim()) {
      query = {
        $or: [
          { title: { $regex: search.trim(), $options: "i" } },
          { description: { $regex: search.trim(), $options: "i" } },
          { hashtags: { $in: [new RegExp(search.trim(), "i")] } },
        ],
      };
    }

    if (filter && req.user) {
      if (filter === "myDesigns") {
        query.authorId = req.user._id;
      } else if (filter === "likedDesigns") {
        query._id = { $in: req.user.likedDesigns || [] };
      } else if (filter === "savedDesigns") {
        query._id = { $in: req.user.savedDesigns || [] };
      }
    }

    const totalDesigns = await Design.countDocuments(query);
    const designs = await Design.find(query)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({
      designs,
      totalPages: Math.ceil(totalDesigns / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

const getDesignById = async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (design) res.json(design);
  else res.status(404).json({ message: "Design not found" });
};

const uploadDesign = async (req, res) => {
  const { title, description, image, hashtags, url, imageHash } = req.body;

  if (!title || !description || !image) {
    return res.status(400).json({ message: "Please fill all required fields" });
  }

  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  let finalHash = imageHash;
  if (!finalHash) {
    console.log("Hashing image from URL in upload...");
    finalHash = await calculateImageHash(image);
  }

  const newDesign = new Design({
    title,
    description,
    image,
    author: user.name,
    authorId: user._id,
    hashtags: hashtags || [],
    aiScore: 100,
    url: url || "",
    imageHash: finalHash || "",
  });

  const createdDesign = await newDesign.save();
  res.status(201).json(createdDesign);
};

// Update Design - Like
const updateDesign = async (req, res) => {
  const { title, description, image, likes, comments, hashtags, url } =
    req.body;
  const design = await Design.findById(req.params.id);
  if (design) {
    if (design.authorId.toString() === req.user.id.toString()) {
      design.title = title || design.title;
      design.description = description || design.description;
      design.image = image || design.image;
      design.hashtags = hashtags || design.hashtags;
      design.url = url || design.url;
    } else {
      if (likes !== undefined) {
        if (
          likes > design.likes &&
          design.authorId.toString() !== req.user.id.toString()
        ) {
          await Notification.create({
            recipient: design.authorId,
            sender: req.user.name,
            type: "like",
            designId: design._id,
            // STORE AS CODE FORMAT: LIKE|User|DesignTitle
            message: `LIKE|${req.user.name}|${design.title}`,
          });
        }
        design.likes = likes;
      }
      if (comments !== undefined) design.comments = comments;
    }
    const updatedDesign = await design.save();
    res.json(updatedDesign);
  } else {
    res.status(404).json({ message: "Design not found" });
  }
};

const deleteDesign = async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (design) {
    if (
      design.authorId.toString() !== req.user.id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }
    await design.deleteOne();
    res.json({ message: "Design removed" });
  } else {
    res.status(404).json({ message: "Not found" });
  }
};

// Add Comment
const addComment = async (req, res) => {
  const { text } = req.body;
  const design = await Design.findById(req.params.id);
  const user = await User.findById(req.user.id);

  if (design && user && text) {
    const newComment = { author: user.name, text, timestamp: new Date() };
    design.comments.push(newComment);
    await design.save();

    if (design.authorId.toString() !== user._id.toString()) {
      await Notification.create({
        recipient: design.authorId,
        sender: user.name,
        type: "comment",
        designId: design._id,
        // STORE AS CODE FORMAT: COMMENT|User|DesignTitle
        message: `COMMENT|${user.name}|${design.title}`,
      });
    }

    res.status(201).json(design.comments[design.comments.length - 1]);
  } else {
    res.status(400).json({ message: "Error" });
  }
};

const updateComment = async (req, res) => {
  const { text } = req.body;
  const { designId, commentId } = req.params;
  const design = await Design.findById(designId);
  if (!design) return res.status(404).json({ message: "Design not found" });
  const comment = design.comments.id(commentId);
  if (!comment) return res.status(404).json({ message: "Comment not found" });
  const user = await User.findById(req.user.id);
  if (!user || comment.author !== user.name)
    return res.status(401).json({ message: "Not authorized" });
  comment.text = text;
  await design.save();
  res.json(comment);
};

const deleteComment = async (req, res) => {
  const { designId, commentId } = req.params;
  const design = await Design.findById(designId);
  if (!design) return res.status(404).json({ message: "Design not found" });
  const comment = design.comments.id(commentId);
  if (!comment) return res.status(404).json({ message: "Comment not found" });
  const user = await User.findById(req.user.id);
  if (!user || comment.author !== user.name)
    return res.status(401).json({ message: "Not authorized" });
  design.comments.pull(commentId);
  await design.save();
  res.json({ message: "Removed" });
};

const submitDesignAppeal = async (req, res) => {
  const { content, image } = req.body;
  const design = await Design.findById(req.params.id);
  if (!design) return res.status(404).json({ message: "Design not found" });
  if (design.authorId.toString() !== req.user.id.toString())
    return res.status(401).json({ message: "Not authorized" });

  design.appealContent = content;
  design.appealImage = image || "";
  design.appealDate = Date.now();
  await design.save();
  res.json({ message: "Đã gửi kháng nghị thiết kế" });
};

module.exports = {
  getDesigns,
  getDesignById,
  uploadDesign,
  analyzeDesignAI,
  updateDesign,
  deleteDesign,
  addComment,
  updateComment,
  deleteComment,
  submitDesignAppeal,
};
