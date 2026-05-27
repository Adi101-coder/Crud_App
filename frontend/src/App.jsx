import { useState, useEffect, useCallback } from "react";
import {
  fetchItems,
  fetchStats,
  createItem,
  updateItem,
  toggleItem,
  deleteItem,
  deleteCompletedItems,
} from "./api/items.js";

const CATEGORIES = ["Work", "Personal", "Shopping", "Other"];
const PRIORITIES = ["low", "medium", "high"];

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "Other",
  priority: "medium",
};

function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const params = { sort: sortBy };
      if (search.trim()) params.search = search.trim();
      if (categoryFilter !== "all") params.category = categoryFilter;
      if (statusFilter !== "all") params.status = statusFilter;
      if (priorityFilter !== "all") params.priority = priorityFilter;

      const [itemsData, statsData] = await Promise.all([
        fetchItems(params),
        fetchStats(),
      ]);
      setItems(itemsData);
      setStats(statsData);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load items";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, priorityFilter, sortBy, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      loadData();
    }, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadData, search]);

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      if (editingId) {
        await updateItem(editingId, form);
        showToast("Item updated successfully");
      } else {
        await createItem(form);
        showToast("Item created successfully");
      }
      resetForm();
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function handleEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description || "",
      category: item.category,
      priority: item.priority,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleToggle(id) {
    try {
      await toggleItem(id);
      await loadData();
      showToast("Status updated");
    } catch (err) {
      showToast(err.response?.data?.message || "Toggle failed", "error");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget === "bulk") {
        const result = await deleteCompletedItems();
        showToast(result.message);
      } else {
        await deleteItem(deleteTarget);
        showToast("Item deleted");
        if (editingId === deleteTarget) resetForm();
      }
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", "error");
    }
  }

  const hasCompleted = stats.completed > 0;

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Task Manager</h1>
          <p className="subtitle">MERN stack CRUD with search & filters</p>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total</span>
          <span className="stat-value">{stats.total}</span>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-label">Active</span>
          <span className="stat-value">{stats.pending}</span>
        </div>
        <div className="stat-card stat-done">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{stats.completed}</span>
        </div>
      </section>

      <section className="card form-card">
        <h2>{editingId ? "Edit Item" : "Add New Item"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateForm("name", e.target.value)}
              placeholder="Item name *"
              maxLength={100}
              required
            />
          </div>
          <div className="form-row">
            <textarea
              value={form.description}
              onChange={(e) => updateForm("description", e.target.value)}
              placeholder="Description (optional)"
              maxLength={500}
              rows={2}
            />
          </div>
          <div className="form-row form-row-split">
            <select
              value={form.category}
              onChange={(e) => updateForm("category", e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(e) => updateForm("priority", e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)} priority
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Item" : "Add Item"}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card filters-card">
        <div className="filters">
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or description..."
          />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A–Z</option>
            <option value="priority">Priority</option>
          </select>
        </div>
        {hasCompleted && (
          <button
            className="btn-danger-outline"
            onClick={() => setDeleteTarget("bulk")}
          >
            Clear completed ({stats.completed})
          </button>
        )}
      </section>

      <section className="card list-card">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📋</span>
            <p>No items found</p>
            <small>Try adjusting filters or add a new item above</small>
          </div>
        ) : (
          <ul className="item-list">
            {items.map((item) => (
              <li key={item._id} className={item.completed ? "completed" : ""}>
                <button
                  className="checkbox"
                  onClick={() => handleToggle(item._id)}
                  aria-label={item.completed ? "Mark incomplete" : "Mark complete"}
                >
                  {item.completed ? "✓" : ""}
                </button>
                <div className="item-body">
                  <div className="item-header">
                    <span className="item-name">{item.name}</span>
                    <span className={`badge priority-${item.priority}`}>
                      {item.priority}
                    </span>
                  </div>
                  {item.description && (
                    <p className="item-desc">{item.description}</p>
                  )}
                  <div className="item-meta">
                    <span className="badge badge-category">{item.category}</span>
                    <span className="item-date">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="item-actions">
                  <button className="btn-icon btn-edit" onClick={() => handleEdit(item)}>
                    Edit
                  </button>
                  <button
                    className="btn-icon btn-delete"
                    onClick={() => setDeleteTarget(item._id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm delete</h3>
            <p>
              {deleteTarget === "bulk"
                ? `Delete all ${stats.completed} completed item(s)? This cannot be undone.`
                : "Are you sure you want to delete this item?"}
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
