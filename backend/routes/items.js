import { Router } from "express";
import Item from "../models/Item.js";

const router = Router();

function buildFilter(query) {
  const filter = {};

  if (query.search) {
    const regex = new RegExp(query.search.trim(), "i");
    filter.$or = [{ name: regex }, { description: regex }];
  }

  if (query.category && query.category !== "all") {
    filter.category = query.category;
  }

  if (query.status === "completed") {
    filter.completed = true;
  } else if (query.status === "active") {
    filter.completed = false;
  }

  if (query.priority && query.priority !== "all") {
    filter.priority = query.priority;
  }

  return filter;
}

function buildSort(query) {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    name: { name: 1 },
    priority: { priority: -1, createdAt: -1 },
  };
  return sortMap[query.sort] || sortMap.newest;
}

// GET /api/items/stats
router.get("/stats", async (req, res) => {
  try {
    const [total, completed, pending] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ completed: true }),
      Item.countDocuments({ completed: false }),
    ]);

    const byCategory = await Item.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ total, completed, pending, byCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/items — list with filters
router.get("/", async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const sort = buildSort(req.query);
    const items = await Item.find(filter).sort(sort);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/items
router.post("/", async (req, res) => {
  try {
    const item = await Item.create({
      name: req.body.name,
      description: req.body.description,
      category: req.body.category,
      priority: req.body.priority,
      completed: req.body.completed,
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/items/:id
router.put("/:id", async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        priority: req.body.priority,
        completed: req.body.completed,
      },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/items/:id/toggle — toggle completed status
router.patch("/:id/toggle", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.completed = !item.completed;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/items/bulk/completed — remove all completed items
router.delete("/bulk/completed", async (req, res) => {
  try {
    const result = await Item.deleteMany({ completed: true });
    res.json({ message: `${result.deletedCount} completed item(s) removed` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/items/:id
router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
