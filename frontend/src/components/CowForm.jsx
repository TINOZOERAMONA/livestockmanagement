import { useState } from "react";
import { addCow } from "../api/cowsApi";

export default function CowForm({ onSuccess }) {
  const [cow, setCow] = useState({ cowid: "", breed: "", weight: "", status: "" });

  const handleChange = e => setCow({ ...cow, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    const result = await addCow(cow);
    if (result.message) {
      alert(result.message);
      onSuccess();
      setCow({ cowid: "", breed: "", weight: "", status: "" });
    } else {
      alert(result.error || "Failed to add cow");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="cowid" placeholder="Cow ID" value={cow.cowid} onChange={handleChange} required />
      <input name="breed" placeholder="Breed" value={cow.breed} onChange={handleChange} required />
      <input name="weight" placeholder="Weight" value={cow.weight} onChange={handleChange} required />
      <input name="status" placeholder="Status" value={cow.status} onChange={handleChange} required />
      <input name="DOB" placeholder="DOB" value={cow.DOB} onChange={handleChange} required />
      <button type="submit">Add Cow</button>
    </form>
  );
}
