import { useState, useEffect } from "react";
import axios from "axios";

const API = "/api/items";

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    try {
      const { data } = await axios.get(API);
      setItems(data);
    } catch (err) {
      console.error("Failed to fetch items:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingId) {
        const { data } = await axios.put(`${API}/${editingId}`, { name });
        setItems(items.map((item) => (item._id === editingId ? data : item)));
        setEditingId(null);
      } else {
        const { data } = await axios.post(API, { name });
        setItems([data, ...items]);
      }
      setName("");
    } catch (err) {
      console.error("Save failed:", err);
    }
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`${API}/${id}`);
      setItems(items.filter((item) => item._id !== id));
      if (editingId === id) {
        setEditingId(null);
        setName("");
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  function handleEdit(item) {
    setEditingId(item._id);
    setName(item.name);
  }

  function handleCancel() {
    setEditingId(null);
    setName("");
  }

  return (
    <div className="container">
      <h1>Item Manager</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter item name..."
        />
        <button type="submit" className={editingId ? "btn-update" : ""}>
          {editingId ? "Update" : "Add"}
        </button>
        {editingId && (
          <button type="button" className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
        )}
      </form>

      {loading ? (
        <p className="status-msg">Loading...</p>
      ) : items.length === 0 ? (
        <p className="status-msg">No items yet. Add one above!</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item._id}>
              <span className="item-text">{item.name}</span>
              <div className="actions">
                <button className="btn-edit" onClick={() => handleEdit(item)}>
                  Edit
                </button>
                <button className="btn-delete" onClick={() => handleDelete(item._id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
