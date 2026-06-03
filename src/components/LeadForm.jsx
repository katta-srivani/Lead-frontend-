const emptyLead = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "New",
  notes: "",
};

export function LeadForm({ form, setForm, onSubmit, editingId, onCancel }) {
  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <section className="card formCard">
      <div className="sectionHeader">
        <div>
          <span className="eyebrow">Lead Form</span>
          <h2>{editingId ? "Edit Lead" : "Add New Lead"}</h2>
        </div>
        {editingId && (
          <button className="ghostButton" type="button" onClick={onCancel}>
            Cancel Edit
          </button>
        )}
      </div>

      <form className="leadForm" onSubmit={onSubmit}>
        <label>
          Name *
          <input name="name" value={form.name} onChange={updateField} placeholder="John Doe" required />
        </label>

        <label>
          Email *
          <input name="email" type="email" value={form.email} onChange={updateField} placeholder="john@example.com" required />
        </label>

        <label>
          Phone Number *
          <input name="phone" value={form.phone} onChange={updateField} placeholder="9876543210" required />
        </label>

        <label>
          Company Name *
          <input name="company" value={form.company} onChange={updateField} placeholder="Acme Pvt Ltd" required />
        </label>

        <label>
          Lead Status
          <select name="status" value={form.status} onChange={updateField}>
            <option>New</option>
            <option>Contacted</option>
            <option>Qualified</option>
            <option>Converted</option>
            <option>Lost</option>
          </select>
        </label>

        <label className="notesField">
          Notes
          <textarea name="notes" value={form.notes} onChange={updateField} placeholder="Add conversation details, requirements, or follow-up notes..." />
        </label>

        <button className="primaryButton" type="submit">
          {editingId ? "Update Lead" : "Create Lead"}
        </button>
      </form>
    </section>
  );
}

export { emptyLead };
