import express from "express";
import { Todo } from "../models/todoModel.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// ✅ Create Todo
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });

    const todo = new Todo({
      text,
      user: req.user._id,
    });
    await todo.save();
    res.status(201).json(todo);
  } catch (error) {
    console.error("Create Todo error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get All Todos (for logged-in user)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(todos);
  } catch (error) {
    console.error("Get Todos error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Update Todo (toggle or edit text)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { text, completed } = req.body;
    const updatedTodo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { text, completed },
      { new: true }
    );
    if (!updatedTodo)
      return res.status(404).json({ message: "Todo not found" });
    res.json(updatedTodo);
  } catch (error) {
    console.error("Update Todo error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Delete Todo
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    res.json({ message: "Todo deleted" });
  } catch (error) {
    console.error("Delete Todo error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
