import {
  Sequelize
} from "sequelize";
import Order from "../models/OrderModel.js";
import ProductPesanan from "../models/ProductPesanan.js";
import AddressModel from "../models/AddressModel.js";
import ProductModel from "../models/ProductModel.js";
import dotenv from 'dotenv';
dotenv.config();

export const createOrder = async (req, res) => {
  try {
    const {
      user_id,
      name,
      dataOrder,
      sub_total,
      type,
      no_hp,
      province,
      city_regency,
      subdistrict,
      postal_code,
      email,
      address,
      note,
      method_payment
    } = req.body;

    const imagePaths = req.files.map((file) => file.path);

    const dataOrderArray = JSON.parse(dataOrder);

    // If type is 2, process the images and skip product_name check
    if (method_payment == "transfer-bank") {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          msg: "Images are required for transfer bank",
          status_code: 400,
        });
      }
    } else {
      // For other types, product_name is required
      if (!dataOrder) {
        return res.status(400).json({
          msg: "Product is required",
          status_code: 400,
        });
      }
      // Check if product exists
      // const product = await Product.findAll({ where: { id: { in : product_id} } });
      // if (!product) {
      //   return res.status(400).json({
      //     msg: "Product not found",
      //     status_code: 400,
      //   });
      // }
    }
    // Check if all required fields are provided
    if (
      !name ||
      !user_id ||
      !province ||
      !city_regency ||
      !subdistrict ||
      !postal_code ||
      !address ||
      !no_hp ||
      !email ||
      !method_payment
    ) {
      return res.status(400).json({
        msg: "All fields are required",
        status_code: 400,
      });
    }

    if (method_payment === "transfer-bank" && imagePaths.length === 0) {
      return res.status(400).json({
        msg: "Payment required",
        status_code: 400,
      });
    }

    // Create the order
    const addressUser = await AddressModel.create({
      user_id,
      province,
      city_regency,
      subdistrict,
      postal_code,
      address,
    });

    if (addressUser) {
      // Create the order
      const order = await Order.create({
        name,
        user_id,
        address_id: addressUser.id,
        status: 0,
        sub_total,
        type,
        no_hp,
        email,
        note,
        method_payment,
        image: imagePaths.join(","), // Include the image in the product creation
      });
      if (order) {
        // Create the Pesanan product
        const pesananWithIdOrder = dataOrderArray.map((x) => {
          const {
            product_id,
            quantity,
            total
          } = x
          return {
            user_id,
            order_id: order.id,
            product_id,
            quantity,
            total
          }
        })
        if (pesananWithIdOrder) {
          const pesananProducts = await ProductPesanan.bulkCreate(pesananWithIdOrder, {
            validate: true,
            returning: true,
          });

          res.status(201).json({
            msg: "Order created successfully",
            status_code: 201,
          });
        }
      }
    } else {
      return res.status(400).json({
        msg: "Error creating order",
        status_code: 400,
      });
    }

  } catch (error) {
    console.error("Error creating order:", error.message);
    res.status(500).json({
      message: "Internal Server Error"
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const {
      type,
      id
    } = req.query;

    let orders;

    // Jika ada query 'id'
    if (id) {
      orders = await Order.findOne({
        where: {
          id
        },
        include: [{
            model: AddressModel,
          },
          {
            model: ProductPesanan,
            include: [{
              model: ProductModel,
            }, ],
          },
        ],
      });

      if (orders.length === 0) {
        return res.status(404).json({
          msg: `Order with ID ${id} not found`,
          status_code: 404,
        });
      }

      const {
        image,
        ...orderData
      } = orders.toJSON();
      const imageUrlArray = image.split(',').map(img => `${img}`);

      const ordersWithImageUrl = {
        ...orderData,
        imageUrl: imageUrlArray
      };

      return res.status(200).json({
        msg: "Order Detail",
        status_code: 200,
        order: ordersWithImageUrl,
      });
    }
    // Jika ada query 'type'
    else if (type) {
      // type 0 -> get all orders
      if (type === '0') {
        orders = await Order.findAll({
          include: [{
              model: AddressModel,
            },
            {
              model: ProductPesanan,
              include: [{
                model: ProductModel,
              }, ],
            },
          ],
        });
      }
      // type 1 -> tampilkan type 1
      else if (type === '1') {
        orders = await Order.findAll({
          where: {
            type: 1
          },
          include: [{
              model: AddressModel,
            },
            {
              model: ProductPesanan,
              include: [{
                model: ProductModel,
              }, ],
            },
          ],
        });
      }
      // type 2 -> tampilkan type 2
      else if (type === '2') {
        orders = await Order.findAll({
          where: {
            type: 2
          },
          include: [{
              model: AddressModel,
            },
            {
              model: ProductPesanan,
              include: [{
                model: ProductModel,
              }, ],
            },
          ],
        });
      }
      // Jika nilai type tidak valid
      else {
        return res.status(400).json({
          msg: "Invalid type value",
          status_code: 400,
        });
      }
    }
    // Jika tidak ada query, tampilkan semua orders
    else {
      orders = await Order.findAll({
        include: [{
            model: AddressModel,
          },
          {
            model: ProductPesanan,
            include: [{
              model: ProductModel,
            }, ],
          },
        ],
      });
    }

    if (orders.length === 0) {
      return res.status(404).json({
        msg: "No orders found",
        status_code: 404,
      });
    }

    const ordersWithImageUrl = orders.map(order => {
      const {
        image,
        ...orderData
      } = order.toJSON();
      const imageUrlArray = image.split(',').map(img => `${img}`);

      return {
        ...orderData,
        imageUrl: imageUrlArray
      };
    });

    res.status(200).json({
      msg: "Orders List",
      status_code: 200,
      orders: ordersWithImageUrl,
    });
  } catch (error) {
    console.error("Error fetching orders:", error.message);
    res.status(500).json({
      message: "Internal Server Error"
    });
  }
};


export const getOrderUserId = async (req, res) => {
  try {
    const {
      id
    } = req.params;

    const orders = await Order.findAll({
      where: {
        user_id: id
      },
      include: [{
          model: AddressModel
        },
        {
          model: ProductPesanan,
          include: [{
            model: ProductModel
          }],
        },
      ],
    });

    if (!orders || orders.length === 0) {
      return res.status(404).json({
        msg: "Orders not found",
        status_code: 404,
      });
    }
    const processedOrders = orders.map((orderInstance) => {
      const order = orderInstance.toJSON(); // now safe

      const {
        image,
        product_orders,
        ...orderData
      } = order;

      const imageUrlArray = image ?
        image.split(',').map((img) => `${img.trim()}`) :
        [];

      const productOrdersWithImages = product_orders.map((po) => {
        const {
          product,
          ...poData
        } = po;
        let productImageUrls = [];
        if (product?.image) {
          productImageUrls = product.image
            .split(',')
            .map((img) => `${img.trim()}`);
        }
        return {
          ...poData,
          product: {
            ...product,
            imageUrl: productImageUrls,
          },
        };
      });

      return {
        ...orderData,
        imageUrl: imageUrlArray,
        orders: productOrdersWithImages,
      };
    });

    res.status(200).json({
      msg: "Orders",
      status_code: 200,
      orders: processedOrders,
    });

  } catch (error) {
    console.error("Error fetching order by id:", error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const {
      id
    } = req.params;

    const order = await Order.findByPk(id, {
      include: [{
          model: AddressModel
        },
        {
          model: ProductPesanan,
          include: [{
            model: ProductModel
          }],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        msg: "Order not found",
        status_code: 404,
      });
    }

    const {
      image,
      product_orders,
      ...orderData
    } = order.toJSON();

    // Process order images
    const imageUrlArray = image ?
      image.split(',').map((img) => `${img.trim()}`) :
      [];

    // Process product_orders with image URLs
    const productOrdersWithImages = product_orders.map((po) => {
      const {
        product,
        ...poData
      } = po;
      let productImageUrls = [];
      if (product.image) {
        productImageUrls = product.image
          .split(',')
          .map((img) => `${img.trim()}`);
      }
      return {
        ...poData,
        product: {
          ...product,
          imageUrl: productImageUrls,
        },
      };
    });

    const result = {
      ...orderData,
      imageUrl: imageUrlArray,
      product_orders: productOrdersWithImages,
    };


    res.status(200).json({
      msg: "Order details",
      status_code: 200,
      order: result,
    });
  } catch (error) {
    console.error("Error fetching order by id:", error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const {
      type,
      noresi,
      price
    } = req.body; // Get type and noresi from request body
    const {
      id
    } = req.params; // Get order ID from route parameters

    // Validate the presence of type in the request body
    if (!type) {
      return res.status(400).json({
        msg: "Type is required",
        status_code: 400,
      });
    }

    // Prepare the update object
    let updateData = {};

    // Set status based on type
    if (type == 1) {
      updateData.status = 1;
      updateData.price = price;
    } else if (type == 2 && noresi) {
      updateData.status = 2;
      updateData.noresi = noresi;
    } else if (type == 3) {
      updateData.status = 3;
    } else if (type == 2 && !noresi) {
      return res.status(400).json({
        msg: "noresi is required for type 2",
        status_code: 400,
      });
    }

    // Update the order with the new status (and noresi if applicable)
    const [updatedRows] = await Order.update(updateData, {
      where: {
        id
      }, // Filter the order by ID
    });

    // Check if any order was updated
    if (updatedRows === 0) {
      return res.status(404).json({
        msg: "Order not found",
        status_code: 404,
      });
    }

    // Get the updated order
    const updatedOrder = await Order.findByPk(id);

    res.status(200).json({
      msg: "Order updated successfully",
      status_code: 200,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order:", error.message);
    res.status(500).json({
      message: "Internal Server Error"
    });
  }
};



export const getOrdersByType = async (req, res) => {
  try {
    const {
      type
    } = req.params; // Dapatkan nilai tipe dari parameter rute
    const orders = await Order.findAll({
      where: {
        type: {
          [Sequelize.Op.like]: `%${type}%`
        }
      }
    }); // Cari pesanan berdasarkan tipe

    if (orders.length === 0) {
      return res.status(404).json({
        msg: "No orders found for the specified type",
        status_code: 404,
      });
    }

    res.status(200).json({
      msg: `Orders with type ${type}`,
      status_code: 200,
      orders,
    });
  } catch (error) {
    console.error("Error fetching orders by type:", error.message);
    res.status(500).json({
      message: "Internal Server Error"
    });
  }
};