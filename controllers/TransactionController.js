import {
  Sequelize
} from "sequelize";
import ProductModel from "../models/ProductModel.js";
import TransactionModel from "../models/TransactionModel.js";
import ProductPesanan from "../models/ProductPesanan.js";
import dotenv from 'dotenv';
import OrderModel from "../models/OrderModel.js";
dotenv.config();

export const getTransactionById = async (req, res) => {
  try {
    const {
      id
    } = req.params;

    const transaction = await TransactionModel.findByPk(id, {
      include: [{
        model: OrderModel,
        include: [{
          model: ProductPesanan,
          include: [ProductModel]
        }]
      }]

    });

    if (!transaction) {
      return res.status(404).json({
        msg: "Transaction not found",
        status_code: 404,
      });
    }

    res.status(200).json({
      msg: "Transaction details",
      status_code: 200,
      transaction: transaction,
    });
  } catch (error) {
    console.error("Error fetching transaction by id:", error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};