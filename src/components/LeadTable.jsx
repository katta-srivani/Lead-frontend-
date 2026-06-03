export function LeadTable({ leads, onEdit, onDelete, onStatusChange }) {
  if (leads.length === 0) {
    return (
      <div className="emptyState">
        <strong>No leads found</strong>
        <span>Add a new lead or adjust your search and filters.</span>
      </div>
    );
  }

  function getInitials(name = "") {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "LD";
  }

  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            <th>Lead</th>
            <th>Phone</th>
            <th>Company</th>
            <th>Status</th>
            <th>Created</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead._id}>
              <td>
                <div className="leadIdentity">
                  <span className="leadAvatar">{getInitials(lead.name)}</span>
                  <div>
                    <strong>{lead.name}</strong>
                    <small>{lead.email}</small>
                  </div>
                </div>
              </td>
              <td>{lead.phone}</td>
              <td className="companyCell">{lead.company}</td>
              <td>
                <select
                  className={`statusSelect ${lead.status.toLowerCase()}`}
                  value={lead.status}
                  onChange={(event) => onStatusChange(lead._id, event.target.value)}
                >
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Qualified</option>
                  <option>Converted</option>
                  <option>Lost</option>
                </select>
              </td>
              <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
              <td className="notesCell">{lead.notes || "No notes added"}</td>
              <td>
                <div className="actionGroup">
                  <button className="ghostButton smallButton" type="button" onClick={() => onEdit(lead)}>
                    Edit
                  </button>
                  <button className="dangerButton smallButton" type="button" onClick={() => onDelete(lead._id)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
