

import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";
import { uploadMedia } from "../utils/cloudinary.js";
import { linkPendingEnrollmentToUser } from "../services/enrollment.service.js";

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields including role are required.",
      });
    }

    // Validate role
    if (!["student", "instructor"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role value.",
      });
    }

    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        code: "ACCOUNT_EXISTS",
        message: "This email is already registered. Please sign in.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await linkPendingEnrollmentToUser(newUser);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to register",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Enter an email and password." });
    }
    const user = await User.findOne({ email: email.trim() });
    if (!user) {
      return res.status(400).json({ success: false, message: "Incorrect email or password" });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect email or password",
      });
    }

    await linkPendingEnrollmentToUser(user);

    // Generate token and send cookie (assuming your generateToken sets the cookie)
    generateToken(res, user, `Welcome back ${user.name}`);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to login",
    });
  }
};

export const logout = async (_, res) => {
  try {
    return res.status(200).cookie("token", "", { maxAge: 0 }).json({
      message: "Logged out successfully.",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to logout",
    });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const userId = req.id;
    const user = await User.findById(userId)
      .select("-password")
      .populate("enrolledCourses");
    if (!user) {
      return res.status(404).json({
        message: "Profile not found",
        success: false,
      });
    }
    await linkPendingEnrollmentToUser(user);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to load user",
    });
  }
};


export const updateProfile = async (req, res) => {
  try {
    const userId = req.id;
    const {
      name,
      skills,
      interests,
      experienceLevel,
      preferredRoles, // <-- changed from roles
      jobTitle,
      educationLevel,
    } = req.body;
    const profilePhoto = req.file;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const updatedData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Please enter a name." });
      }
      updatedData.name = name.trim();
    }

    if (skills) {
      updatedData.skills = typeof skills === "string"
        ? skills.split(",").map((s) => s.trim())
        : skills;
    }

    if (interests) {
      updatedData.interests = typeof interests === "string"
        ? interests.split(",").map((i) => i.trim())
        : interests;
    }

    if (experienceLevel) updatedData.experienceLevel = experienceLevel;

    // ✅ Fixed preferredRoles field
    if (preferredRoles) {
      updatedData.preferredRoles = typeof preferredRoles === "string"
        ? preferredRoles.split(",").map((r) => r.trim())
        : preferredRoles;
    }

    if (typeof jobTitle === "string") updatedData.jobTitle = jobTitle.trim();
    if (educationLevel) updatedData.educationLevel = educationLevel;

    if (profilePhoto) {
      const uploaded = await uploadMedia(profilePhoto.path);
      if (!uploaded?.secure_url) return res.status(502).json({ message: "Photo upload failed. Your previous photo is unchanged." });
      updatedData.photoUrl = uploaded.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updatedData, {
      new: true,
    }).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};
