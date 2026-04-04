import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL, API_ROUTES } from "../services/api";

function Members() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({ name: "", image: null }); // image = fichier
  const [preview, setPreview] = useState(null);
  const [editId, setEditId] = useState(null);
  const API = API_ROUTES.members;

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = () => {
    axios.get(API)
      .then(res => setMembers(res.data))
      .catch(err => console.error("FETCH ERROR:", err));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    if (form.image) formData.append('image', form.image);

    const url = editId ? `${API}/${editId}` : API;

    axios.post(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(res => {
        setForm({ name: "", image: null });
        setPreview(null);
        setEditId(null);
        fetchMembers();
      })
      .catch(err => console.error("UPLOAD ERROR:", err));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setForm({ ...form, image: file });
    if (file) setPreview(URL.createObjectURL(file));
  };

  const deleteMember = (id) => {
    if (!id || !window.confirm("Supprimer ce member ?")) return;
    axios.delete(`${API}/${id}`)
      .then(fetchMembers)
      .catch(err => console.error(err));
  };

  const editMember = (m) => {
    setForm({ name: m.name, image: null });
    setPreview(m.image); // prévisualisation de l'image existante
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
          type="file"
          className="form-control mb-2"
          onChange={handleFileChange}
        />
        {preview && <img src={preview} width="100" alt="preview" className="mb-2"/>}
        <button className="btn btn-primary">{editId ? "Update" : "Add"}</button>
        {editId && <button type="button" className="btn btn-secondary ms-2" onClick={() => { setForm({ name: "", image: null }); setPreview(null); setEditId(null); }}>Cancel</button>}
      </form>

      {/* LIST */}
      {members.map(m => (
        <div key={m.id} className="card mb-2">
          <div className="card-body d-flex justify-content-between align-items-center">
            <div>
              <h5>{m.name}</h5>
              {m.image && <img src={`${API_BASE_URL}${m.image}`} width="100" alt="" />}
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
