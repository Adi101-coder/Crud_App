import mongoose from "mongoose";

const CATEGORIES = ["Work", "Personal", "Shopping", "Other"];
const PRIORITIES = ["low", "medium", "high"];

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: "{VALUE} is not a valid category",
      },
      default: "Other",
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: "{VALUE} is not a valid priority",
      },
      default: "medium",
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

itemSchema.index({ name: "text", description: "text" });

export { CATEGORIES, PRIORITIES };
export default mongoose.model("Item", itemSchema);
