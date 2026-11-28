"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import swal from "sweetalert";

const API = process.env.NEXT_PUBLIC_BACKLINK;
const empty = { package: "", date: "", departure_time: "", report_time: "", seats_total: "", seats_booked: 0, season: "shoulder", price: "" };

export default function Departures() {
  const [rows, setRows] = useState([]);
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const [d, p] = await Promise.all([
      axios.get(`${API}/dashboard/departure/list`, { withCredentials: true }),
      axios.get(`${API}/dashboard/package/list`, { withCredentials: true }),
    ]);
    setRows(d.data.data);
    setPackages(p.data.data);
  };
  useEffect(() => { load().catch(console.error); }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const url = editId
        ? `${API}/dashboard/departure/update/${editId}`
        : `${API}/dashboard/departure/insert`;
      await axios[editId ? "put" : "post"](url, form, { withCredentials: true });
      swal("Success", editId ? "Departure updated!" : "Departure added!", "success");
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      swal("Oops...", err.response?.data?.errors || "Something went wrong!", "error");
    }
  };

  const edit = (d) => {
    window.scrollTo(0, 0);
    setEditId(d._id);
    setForm({
      package: d.package?._id || "",
      date: d.date?.slice(0, 10) || "",
      departure_time: d.departure_time || "",
      report_time: d.report_time || "",
      seats_total: d.seats_total,
      seats_booked: d.seats_booked,
      season: d.season,
      price: d.price ?? "",
    });
  };

  const remove = async (id) => {
    const ok = await swal({ title: "Delete this departure?", icon: "warning", buttons: true, dangerMode: true });
    if (!ok) return;
    await axios.delete(`${API}/dashboard/departure/delete/${id}`, { withCredentials: true });
    load();
  };

  return (
    <div className="container py-3">
      <h2 style={{ color: "#007bff" }}>{editId ? "Edit Departure" : "Add Departure"}</h2>
      <form onSubmit={submit}>
        <div className="form-row">
          <div className="form-group col-md-4">
            <label>Package *</label>
            <select name="package" className="form-control" value={form.package} onChange={onChange} required>
              <option value="">-- select --</option>
              {packages.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group col-md-2">
            <label>Date *</label>
            <input type="date" name="date" className="form-control" value={form.date} onChange={onChange} required />
          </div>
          <div className="form-group col-md-2">
            <label>Departs</label>
            <input type="time" name="departure_time" className="form-control" value={form.departure_time} onChange={onChange} />
          </div>
          <div className="form-group col-md-2">
            <label>Report by</label>
            <input type="time" name="report_time" className="form-control" value={form.report_time} onChange={onChange} />
          </div>
          <div className="form-group col-md-2">
            <label>Season</label>
            <select name="season" className="form-control" value={form.season} onChange={onChange}>
              <option value="lean">Lean</option>
              <option value="shoulder">Shoulder</option>
              <option value="peak">Peak</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-md-3">
            <label>Total seats *</label>
            <input type="number" min="0" name="seats_total" className="form-control" value={form.seats_total} onChange={onChange} required />
          </div>
          <div className="form-group col-md-3">
            <label>Seats booked</label>
            <input type="number" min="0" name="seats_booked" className="form-control" value={form.seats_booked} onChange={onChange} />
          </div>
          <div className="form-group col-md-3">
            <label>Price / person <small className="text-muted">(blank = package price)</small></label>
            <input type="number" name="price" className="form-control" value={form.price} onChange={onChange} />
          </div>
        </div>
        <button className="btn btn-primary mr-2" type="submit">{editId ? "Update" : "Submit"}</button>
        {editId && (
          <button type="button" className="btn btn-secondary" onClick={() => { setEditId(null); setForm(empty); }}>
            Cancel
          </button>
        )}
      </form>
      <hr />

      <h2 style={{ color: "#007bff" }}>All Departures</h2>
      <table className="table table-responsive">
        <thead>
          <tr><th>Date</th><th>Package</th><th>Departs</th><th>Seats left</th><th>Season</th><th>Price</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d._id}>
              <td>{new Date(d.date).toLocaleDateString("en-GB")}</td>
              <td>{d.package?.name}</td>
              <td>{d.departure_time}</td>
              <td>{d.seats_total - d.seats_booked} / {d.seats_total}</td>
              <td>{d.season}</td>
              <td>{d.price ?? d.package?.price}</td>
              <td>
                <button className="btn btn-primary mr-2" onClick={() => edit(d)}>Edit</button>
                <button className="btn btn-danger" onClick={() => remove(d._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}