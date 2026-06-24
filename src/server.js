require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const productRoutes =
  require("./routes/products");

const app = express();

connectDB();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CodeVector Backend Running",
  });
});

app.use("/products", productRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});