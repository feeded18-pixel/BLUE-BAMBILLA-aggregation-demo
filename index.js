const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/aggregationDemo")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ Error:", err));

// Schema
const salesSchema = new mongoose.Schema({
  productName: String,
  category: String,
  price: Number,
  quantity: Number
});

const Sale = mongoose.model("Sale", salesSchema);

async function groupStage() {
  const result = await Sale.aggregate([
    {
      $group: {
        _id: "$category",
        totalRevenue: { $sum: { $multiply: ["$price", "$quantity"] } },
        totalItems: { $sum: 1 }
      }
    }
  ]);

  console.log("📊 Group Result:", result);
}

groupStage();

async function projectStage() {
  const result = await Sale.aggregate([
    {
      $project: {
        productName: 1,
        category: 1,
        totalAmount: { $multiply: ["$price", "$quantity"] },
        _id: 0
      }
    }
  ]);

  console.log("🧾 Project Result:", result);
}

projectStage();

async function sortStage() {
  const result = await Sale.aggregate([
    {
      $project: {
        productName: 1,
        totalAmount: { $multiply: ["$price", "$quantity"] },
        _id: 0
      }
    },
    {
      $sort: { totalAmount: -1 }
    }
  ]);

  console.log("📈 Sorted Result:", result);
}

sortStage();

async function fullPipeline() {
  const result = await Sale.aggregate([
    // 1. Filter only Electronics
    { $match: { category: "Electronics" } },

    // 2. Group by product
    {
      $group: {
        _id: "$productName",
        totalRevenue: { $sum: { $multiply: ["$price", "$quantity"] } }
      }
    },

    // 3. Reshape output
    {
      $project: {
        product: "$_id",
        totalRevenue: 1,
        _id: 0
      }
    },

    // 4. Sort by highest revenue
    { $sort: { totalRevenue: -1 } }
  ]);

  console.log("🏁 Final Pipeline Result:", result);
}

fullPipeline();