import { Op, Sequelize } from "sequelize";
import Category from "../models/CategoriesModel.js";
// import ProductCategory from "../models/ProductCategoryModel.js";
import Product from "../models/ProductModel.js";
import Supplier from "../models/SupplierModel.js";
import Cart from "../models/CartModel.js";
import User from "../models/UserModel.js";
import dotenv from 'dotenv';
dotenv.config();

export const getCarts = async (req, res) => {
  try {
    const { id } = req.query;
    if (id) {
      const cart = await Cart.findAll({
        where: {
            user_id: id
        },
        include: [
          {
            model: Product,
          },
        ],
      });

      if (!cart) {
        return res.status(404).json({
          msg: `Cart with ID ${id} not found`,
          status_code: 404,
        });
      } else {
      const productsWithImageUrl = cart.map(x => {
        const { product, ...productUser } = x.toJSON();
        const { image, ...productData} = product
        const imageUrlArray = image.split(',').map(img => `${img}`);

            const productCart = {
                ...productData,
                image: imageUrlArray
            }
          

        return {
          ...productUser,
            productCart
        };
      });

        return res.status(200).json({
            msg: "Cart List by User",
            status_code: 200,
            carts: productsWithImageUrl,
        });
      }
    }
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const createCart = async (req, res) => {
  try {
    const {
      user_id,
      product_id,
      quantity,
      total,
    } = req.body;
    
    const user = await User.findOne({ where: { id: user_id } });
    if (!user) {
      return res.status(400).json({
        msg: "User not found",
        status_code: 400,
      });
    }

    await Cart.create({
      user_id,
      product_id,
      quantity,
      total,
    });

    res.status(201).json({
      msg: "Cart created successfully",
      status_code: 201,
    });
  } catch (error) {
    console.error("Error creating Cart:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      supplier_name,
      categories_ids,
      name,
      description,
      stok,
      satuan,
      price,
    } = req.body;

    // Check if supplier exists if supplier_name is being updated
    if (supplier_name) {
      const supplier = await Supplier.findOne({
        where: { name: supplier_name },
      });
      if (!supplier) {
        return res.status(400).json({
          msg: "Supplier not found",
          status_code: 400,
        });
      }
    }

    // Check if all categories exist if categories_ids are being updated
    if (categories_ids) {
      const categoryIdsArray = JSON.parse(categories_ids);
      const categories = await Category.findAll({
        where: { id: categoryIdsArray },
      });
      if (categories.length !== categoryIdsArray.length) {
        return res.status(400).json({
          msg: "One or more categories not found",
          status_code: 400,
        });
      }
    }

    // Collect image paths from the uploaded files, if any
    const imagePaths = req.files ? req.files.map((file) => file.path) : [];

    // Check if all required fields are provided (or updated)
    if (
      !name &&
      !description &&
      !stok &&
      !satuan &&
      !price &&
      imagePaths.length === 0 &&
      !supplier_name &&
      !categories_ids
    ) {
      return res.status(400).json({
        msg: "At least one field is required to update",
        status_code: 400,
      });
    }

    const productData = {
      supplier_name,
      name,
      description,
      stok,
      satuan,
      price,
    };

    // Include image paths if there are new images
    if (imagePaths.length > 0) {
      productData.image = imagePaths.join(",");
    }

    // Update product data
    const [updatedRows] = await Product.update(productData, {
      where: { id },
    });

    if (updatedRows === 0) {
      return res.status(404).json({
        msg: "Product not found or no changes made",
        status_code: 404,
      });
    }

    const updatedProduct = await Product.findByPk(id);

    // Update associations with categories if provided
    if (categories_ids) {
      const categories = await Category.findAll({
        where: { id: JSON.parse(categories_ids) },
      });
      await updatedProduct.setCategories(categories);
    }

    // Retrieve the updated product with associations
    const productWithAssociations = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          through: { attributes: [] }, // Exclude join table attributes
        },
      ],
    });

    res.status(200).json({
      msg: "Product updated successfully",
      status_code: 200,
      product: productWithAssociations,
    });
  } catch (error) {
    console.error("Error updating product:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const deleteCart = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await Cart.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({
        msg: "Cart not found or already deleted",
        status_code: 404,
      });
    }

    res.status(200).json({
      msg: "Cart deleted successfully",
      status_code: 200,
    });
  } catch (error) {
    console.error("Error deleting Cart:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
