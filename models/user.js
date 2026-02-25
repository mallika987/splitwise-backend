const { sequelize, DataTypes } = require("./index");

const User = sequelize.define("User", {
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  default_currency: {
    type: DataTypes.STRING,
    defaultValue: "INR",
  },
});

module.exports = User;
