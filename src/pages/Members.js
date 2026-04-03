import { useEffect, useState } from "react";
import axios from "axios";

function Members() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({ name: "", image: "" });
  const [editId, setEditId] = useState(null); // id du member en édition
  const API = "http://localhost:8000/api/members";

  useEffect(() => { fetchMembers(); }, []);

  // FETCH ALL
  const fetchMembers = () => {
    axios.get(API)
      .then(res => {
        console.log("DATA API:", res.data);
        setMembers(res.data);
      })
      .catch(err => console.error("FETCH ERROR:", err));
  };

  // CREATE ou UPDATE
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editId) {
      // UPDATE
      axios.put(`${API}/${editId}`, form)
        .then(res => {
          console.log("UPDATED:", res.data);
          setForm({ name: "", image: "" });
          setEditId(null);
          fetchMembers();
        })
        .catch(err => console.error("UPDATE ERROR:", err.response));
    } else {
      // CREATE
      axios.post(API, form)
        .then(res => {
          console.log("CREATED:", res.data);
          setForm({ name: "", image: "" });
          fetchMembers();
        })
        .catch(err => console.error("CREATE ERROR:", err.response));
    }
  };

  // DELETE
  const deleteMember = (id) => {
    if (!id) { console.error("❌ ID invalide !"); return; }
    if (!window.confirm("Supprimer ce member ?")) return;

    axios.delete(`${API}/${id}`)
      .then(res => {
        console.log("✅ DELETE OK:", res.data);
        fetchMembers();
      })
      .catch(err => console.error("DELETE ERROR:", err.response));
  };

  // EDIT : charge le member dans le formulaire
  const editMember = (m) => {
    setForm({ name: m.name || "", image: m.image || "" });
    setEditId(m.id);
  };

  return (
    <div className="container mt-4">
      <h2>Members</h2>

      {/* FORM CREATE / EDIT */}
      <form onSubmit={handleSubmit} className="mb-4">
        <input
          className="form-control mb-2"
          placeholder="Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />
        <input
          className="form-control mb-2"
          placeholder="Image URL"
          value={form.image}
          onChange={e => setForm({ ...form, image: e.target.value })}
        />
        <button className="btn btn-primary">{editId ? "Update" : "Add"}</button>
        {editId && <button type="button" className="btn btn-secondary ms-2" onClick={() => { setForm({ name: "", image: "" }); setEditId(null); }}>Cancel</button>}
      </form>

      {/* LIST */}
      {members.map(m => (
        <div key={m.id} className="card mb-2">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h5>{m.name}</h5>
              {m.image && <img src={m.image} width="100" alt="" />}
            </div>
            <div>
              <button className="btn btn-warning me-2" onClick={() => editMember(m)}>Edit</button>
              <button className="btn btn-danger" onClick={() => deleteMember(m.id)}>Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Members;