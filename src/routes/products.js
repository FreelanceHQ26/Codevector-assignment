const express = require("express");
const router = express.Router();


const Product = require("../models/Product");

router.get("/", async (req, res) => {
  try {
    const limit = Math.min(
  Number(req.query.limit) || 20,
  100
);

    const {
      category,
      cursorUpdatedAt,
      cursorId,
      snapshot,
    } = req.query;

    const VALID_CATEGORIES = [
  "electronics",
  "books",
  "fashion",
  "sports",
  "home",
];

// ADD HERE
if (
  category &&
  !VALID_CATEGORIES.includes(category)
) {
  return res.status(400).json({
    message: "Invalid category",
  });
}

    


    const sessionSnapshot =snapshot || new Date().toISOString();

    const query = {};

    if (cursorUpdatedAt && isNaN(Date.parse(cursorUpdatedAt))) {
  return res.status(400).json({
    message: "Invalid cursorUpdatedAt",
  });
}

if (snapshot && isNaN(Date.parse(snapshot))) {
  return res.status(400).json({
    message: "Invalid snapshot",
  });
}

    query.updatedAt = {
  $lte: new Date(sessionSnapshot),
}; // ignore products updated after the snapshot

    if (category) {
      query.category = category;
    }

    if (cursorUpdatedAt && cursorId) {
      query.$or = [
        {
          updatedAt: {
            $lt: new Date(cursorUpdatedAt),
          },
        },
        {
          updatedAt: new Date(cursorUpdatedAt),
          _id: {
            $lt: cursorId,
          },
        },
      ];
    }

    const products = await Product.find(query)
      .sort({
        updatedAt: -1,
        _id: -1,
      })
      .limit(limit);

    let nextCursor = null;

    if (products.length > 0) {
      const last =
        products[products.length - 1];

      nextCursor = {
        updatedAt: last.updatedAt,
        id: last._id,
      };
    }

    res.json({
  count: products.length,
  snapshot: sessionSnapshot,
  nextCursor,
  products,
});
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

module.exports = router;