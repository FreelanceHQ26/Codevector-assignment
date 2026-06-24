require("dotenv").config();

const connectDB = require("../src/config/db");
const Product = require("../src/models/Product");

const TOTAL_PRODUCTS = 200000;
const BATCH_SIZE = 5000;

const categories = [
  "electronics",
  "books",
  "fashion",
  "sports",
  "home",
];

function generateProduct(index) {
  const randomDays = Math.floor(Math.random() * 365);

  const createdAt = new Date(
    Date.now() - randomDays * 24 * 60 * 60 * 1000
  );

  const updatedAt = new Date(
    createdAt.getTime() +
      Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000
  );

  return {
    name: `Product ${index}`,
    category:
      categories[
        Math.floor(Math.random() * categories.length)
      ],
    price: Number(
      (Math.random() * 10000).toFixed(2)
    ),
    createdAt,
    updatedAt,
  };
}

async function seedProducts() {
  try {
    await connectDB();

    console.log("Deleting existing products...");
    await Product.deleteMany({});

    console.log("Starting seed...");

    for (
      let i = 0;
      i < TOTAL_PRODUCTS;
      i += BATCH_SIZE
    ) {
      const products = [];

      for (
        let j = i;
        j < Math.min(i + BATCH_SIZE, TOTAL_PRODUCTS);
        j++
      ) {
        products.push(generateProduct(j + 1));
      }

      await Product.insertMany(products);

      console.log(
        `Inserted ${Math.min(
          i + BATCH_SIZE,
          TOTAL_PRODUCTS
        )}/${TOTAL_PRODUCTS}`
      );
    }

    const count =
      await Product.countDocuments();

    console.log(
      `\nSeeding completed successfully!`
    );

    console.log(
      `Total Products: ${count}`
    );

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seedProducts();