
import { Op } from 'sequelize';
import User from "../models/UserModel.js";

export const getUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            where: {
                role: {
                    [Op.ne]: "owner"
                }
            }
        });

        if (users.length === 0) {
            return res.status(400).json({
                msg: "No users found",
                status_code: 400,
            });
        }

        res.status(200).json({
            msg: "User List",
            status_code: 200,
            user: users,
        });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};


export const getUserById = async (req, res) => {
    try {
        const user = await User.findOne({
            where: {
                id: req.params.id,
                role: {
                    [Op.ne]: 'admin' // Exclude users with role 'admin'
                }
            },
            attributes: { exclude: ['password'] } // Exclude 'password' column
        });

        if (user) {
            res.status(200).json({
                msg: "User Details",
                status_code: 200,
                user: user
            });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};


// export const createUser = async (req, res) => {
//     try {
//         const requiredFields = [
//             "password",
//             "role",
//             "username"
//         ];
//         for (const field of requiredFields) {
//             if (!req.body[field]) {
//                 return res.status(400).json({ message: `Missing input: ${field}` });
//             }
//         }

//         const newUser = await User.create(req.body);
//         res.status(201).json({
//             message: "User Created",
//             status_code: 200,
//             user: newUser,
//         });
//     } catch (error) {
//         if (error.name === "SequelizeUniqueConstraintError") {
//             res.status(400).json({
//                 message: "Validation error",
//                 status_code: 400,
//                 errors: error.errors.map((err) => ({
//                     message: err.path === "username" ? "Username already exists" : err.message,
//                     path: err.path,
//                 })),
//             });
//         } else {
//             console.log(error.message);
//             res.status(500).json({ message: "Internal Server Error" });
//         }
//     }
// };

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    const [updatedRows] = await User.update(updatedData, {
      where: { id }
    });

    if (updatedRows === 0) {
      return res.status(404).json({
        msg: "User not found or no changes made",
        status_code: 404,
      });
    }

    const updatedUser = await User.findByPk(id);

    res.status(200).json({
      msg: "User updated successfully",
      status_code: 200,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
