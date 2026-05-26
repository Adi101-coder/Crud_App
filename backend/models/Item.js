import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Item", itemSchema);
