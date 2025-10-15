import CategoriesModel from "./CategoriesModel.js";
import OrderModel from "./OrderModel.js";
import ProductCategory from "./ProductCategoryModel.js";
import ProductModel from "./ProductModel.js";
import Supplier from "./SupplierModel.js";
import User from "./UserModel.js";
import Cart from "./CartModel.js";
import AddressModel from "./AddressModel.js";
import ProductPesanan from "./ProductPesanan.js";
import TransactionModel from "./TransactionModel.js";

// Supplier - Product
Supplier.hasMany(ProductModel, { foreignKey: "supplier_name", sourceKey: "name" });
ProductModel.belongsTo(Supplier, { foreignKey: "supplier_name", targetKey: "name" });


// User - Order
User.hasMany(OrderModel, { foreignKey: 'user_id' });
OrderModel.belongsTo(User, {
  foreignKey: 'user_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// Address - Order
AddressModel.hasMany(OrderModel, { foreignKey: 'address_id' });
OrderModel.belongsTo(AddressModel, {
  foreignKey: 'address_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// Product - Categories (Many-to-Many)
ProductModel.belongsToMany(CategoriesModel, { through: ProductCategory, foreignKey: "product_id" });
CategoriesModel.belongsToMany(ProductModel, { through: ProductCategory, foreignKey: "category_id" });

// User - Cart
User.hasMany(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, {
  foreignKey: 'user_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// Product - Cart
ProductModel.hasMany(Cart, { foreignKey: 'product_id' });
Cart.belongsTo(ProductModel, {
  foreignKey: 'product_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// User - Address
User.hasMany(AddressModel, { foreignKey: 'user_id' });
AddressModel.belongsTo(User, {
  foreignKey: 'user_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

OrderModel.hasMany(TransactionModel, { foreignKey: 'order_id' });
TransactionModel.belongsTo(OrderModel, {
  foreignKey: 'order_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// User - ProductPesanan
User.hasMany(ProductPesanan, { foreignKey: 'user_id' });
ProductPesanan.belongsTo(User, {
  foreignKey: 'user_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// Order - ProductPesanan
OrderModel.hasMany(ProductPesanan, { foreignKey: 'order_id' });
ProductPesanan.belongsTo(OrderModel, {
  foreignKey: 'order_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

// Product - ProductPesanan
ProductModel.hasMany(ProductPesanan, { foreignKey: 'product_id' });
ProductPesanan.belongsTo(ProductModel, {
  foreignKey: 'product_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

export default {
  Supplier,
  ProductModel,
  CategoriesModel,
  ProductCategory,
  OrderModel,
  User,
  Cart,
  ProductPesanan,
  AddressModel,
  TransactionModel
};
