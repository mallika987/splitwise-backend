const { sequelize, DataTypes } = require("./index");

const ExpenseParticipant = sequelize.define("ExpenseParticipant", {
  expense_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  share_amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
});

module.exports = ExpenseParticipant;
