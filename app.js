const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");

const app = express();
app.use(express.json());

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "database.sqlite",
});

const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  default_currency: {
    type: DataTypes.STRING,
    defaultValue: "INR",
  },
});

const Expense = sequelize.define("Expense", {
  name: { type: DataTypes.STRING, allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  currency: { type: DataTypes.STRING, defaultValue: "INR" },
  created_by: { type: DataTypes.INTEGER, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

const Split = sequelize.define("Split", {
  amount: { type: DataTypes.FLOAT, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  expense_id: { type: DataTypes.INTEGER, allowNull: false },
});

(async () => {
  try {
    await sequelize.sync();
    console.log("Database synced successfully");
  } catch (err) {
    console.error("Error syncing database:", err);
  }
})();

app.post("/users", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/users", async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/users/:id", async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.update(req.body);
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.destroy();
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/expenses", async (req, res) => {
  try {
    const { name, amount, currency, created_by, members } = req.body;

    if (!members || members.length === 0)
      return res.status(400).json({ message: "Members are required" });

    const expense = await Expense.create({
      name,
      amount,
      currency,
      created_by,
    });

    const splitAmount = amount / members.length;

    for (let userId of members) {
      await Split.create({
        amount: splitAmount,
        user_id: userId,
        expense_id: expense.id,
      });
    }

    res.json({
      message: "Expense added and split successfully",
      expense,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/expenses", async (req, res) => {
  try {
    const expenses = await Expense.findAll();
    res.json(expenses);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    await expense.update(req.body);
    res.json(expense);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    await Split.destroy({ where: { expense_id: expense.id } });
    await expense.destroy();

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/splits", async (req, res) => {
  try {
    const splits = await Split.findAll();
    res.json(splits);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/users/:id/balance", async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const splits = await Split.findAll({
      where: { user_id: userId },
    });

    let totalOwed = 0;
    for (let split of splits) {
      totalOwed += split.amount;
    }

    res.json({
      userId,
      totalOwed,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
