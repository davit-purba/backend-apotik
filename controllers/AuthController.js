import bcrypt from "bcrypt";
import User from "../models/UserModel.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const loginUser = async (req, res) => {
  const {
    username,
    password
  } = req.body;

  try {
    // Cari user
    const user = await User.findOne({
      where: {
        username
      }
    });
    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }
    
    // Validasi password
    const passwordIsValid = await bcrypt.compare(password, user.password);
    if (!passwordIsValid) {
      return res.status(401).json({
        message: "Invalid Password!"
      });
    }

    // Buat JWT
    const token = jwt.sign({
        id: user.id,
        username: user.username,
        role: user.role,
      },
      JWT_SECRET, {
        expiresIn: "24h"
      }
    );
    // Simpan session untuk web login
    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      token,
    };

    return res.status(200).json({
      message: "Login Success",
      status: 201
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error.message
    });
  }
};

export const registerUser = async (req, res) => {
  const {
    username,
    password
  } = req.body;

  try {
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.create({
      username,
      password: hashedPassword,
      role: "user"
    });
    res.status(200).json({
      message: "Register Success",
      status: 201
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(400).json({
      message: error.message
    });
  }
};

/**
 * 🔹 Get Profil (pakai session atau JWT)
 */
export const getProfil = async (req, res) => {
  try {
    let userData = null;

    // 1️⃣ Kalau ada session (web)
    if (req.session.user) {
      userData = req.session.user;
    }

    // 2️⃣ Kalau ada JWT di header (mobile/api client)
    else if (req.headers.authorization) {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findByPk(decoded.id, {
        attributes: ["id", "username", "role"],
      });
      if (!user) {
        return res.status(404).json({
          message: "User not found."
        });
      }
      userData = {
        ...user.dataValues,
        token
      };
    }

    if (!userData) {
      return res.status(401).json({
        message: "Not authenticated"
      });
    }

    return res.status(200).json({
      status: 201,
      user: userData
    });
  } catch (error) {
    console.error(error);
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

/**
 * 🔹 Logout (hapus session)
 */
export const logoutUser = async (req, res) => {
  try {
    // Hapus session web
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({
          message: "Logout failed"
        });
      }
      res.clearCookie("connect.sid"); // hapus cookie session
      return res.status(200).json({
        message: "Logout success"
      });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error.message
    });
  }
};