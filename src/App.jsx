import { useEffect, useMemo, useState } from "react";
import { Filter, Plus, Search, UsersRound, X } from "lucide-react";
import { LeadForm, emptyLead } from "./components/LeadForm.jsx";
import { LeadTable } from "./components/LeadTable.jsx";
import { leadApi } from "./services/api.js";

const statusOptions = ["All", "New", "Contacted", "Qualified", "Converted", "Lost"];

export default function App() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(emptyLead);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", 10);
    params.set("sort", sort);
    if (search.trim()) params.set("search", search.trim());
    if (status !== "All") params.set("status", status);
    return `?${params.toString()}`;
  }, [page, search, sort, status]);

  async function loadLeads() {
    setLoading(true);
    setError("");
    try {
      const payload = await leadApi.getLeads(queryString);
      setLeads(payload.data);
      setPagination(payload.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const payload = await leadApi.getStats();
      setStats(payload.data);
    } catch (err) {
      console.warn(err.message);
    }
  }

  useEffect(() => {
    loadLeads();
  }, [queryString]);

  useEffect(() => {
    loadStats();
  }, []);

  function clearForm() {
    setForm(emptyLead);
    setEditingId(null);
  }

  function openCreateForm() {
    clearForm();
    setIsFormOpen(true);
  }

  function closeForm() {
    clearForm();
    setIsFormOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        const payload = await leadApi.updateLead(editingId, form);
        setMessage(payload.message);
      } else {
        const payload = await leadApi.createLead(form);
        setMessage(payload.message);
      }

      closeForm();
      await Promise.all([loadLeads(), loadStats()]);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(lead) {
    setEditingId(lead._id);
    setForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      status: lead.status || "New",
      notes: lead.notes || "",
    });
    setIsFormOpen(true);
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    setError("");
    setMessage("");

    try {
      const payload = await leadApi.deleteLead(id);
      setMessage(payload.message);
      await Promise.all([loadLeads(), loadStats()]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setError("");
    setMessage("");

    try {
      await leadApi.updateLead(id, { status: newStatus });
      await Promise.all([loadLeads(), loadStats()]);
      setMessage("Lead status updated");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function handleStatusFilter(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  const statusCards = ["New", "Contacted", "Qualified", "Converted", "Lost"];

  return (
    <main className="appShell">
      <header className="appHeader">
        <div className="brandBlock">
          <div className="brandIcon">
            <UsersRound size={24} />
          </div>
          <div>
            <span className="eyebrow">Small Business CRM</span>
            <h1>Lead Management</h1>
            <p>Track, qualify, and convert leads from one professional dashboard.</p>
          </div>
        </div>

        <div className="headerTools">
          <div className="searchBox headerSearch">
            <Search size={18} />
            <input
              value={search}
              onChange={handleSearchChange}
              placeholder="Search leads..."
            />
          </div>

          <label className="headerSelect">
            <Filter size={16} />
            <select value={status} onChange={handleStatusFilter}>
              {statusOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="headerSelect">
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="nameAsc">Name A-Z</option>
              <option value="nameDesc">Name Z-A</option>
              <option value="companyAsc">Company A-Z</option>
              <option value="statusAsc">Status</option>
            </select>
          </label>

          <button className="primaryButton addLeadButton" type="button" onClick={openCreateForm}>
            <Plus size={18} />
            Add Lead
          </button>
        </div>

        <div className="headerStats">
          <button
            type="button"
            className={`miniStat total ${status === "All" ? "active" : ""}`}
            onClick={() => {
              setStatus("All");
              setPage(1);
            }}
          >
            <span>Total Leads</span>
            <strong>{stats?.total || 0}</strong>
          </button>
          <div className="miniStat success">
            <span>Converted</span>
            <strong>{stats?.statusCounts?.Converted || 0}</strong>
          </div>
          <div className="miniStat rate">
            <span>Conversion Rate</span>
            <strong>{stats?.conversionRate || 0}%</strong>
          </div>
          {statusCards.map((item) => (
            <button
              key={item}
              type="button"
              className={`statusChip ${item.toLowerCase()} ${status === item ? "active" : ""}`}
              onClick={() => {
                setStatus(item);
                setPage(1);
              }}
            >
              <span>{item}</span>
              <strong>{stats?.statusCounts?.[item] || 0}</strong>
            </button>
          ))}
        </div>
      </header>

      {(message || error) && (
        <div className={`toast ${error ? "error" : "success"}`}>{error || message}</div>
      )}

      <section className="card dashboardCard">
        <div className="sectionHeader dashboardHeader">
          <div>
            <span className="eyebrow">Dashboard</span>
            <h2>All Leads</h2>
          </div>
          <span className="countPill">{pagination.total} total</span>
        </div>

        {loading ? (
          <div className="emptyState">Loading leads...</div>
        ) : (
          <LeadTable
            leads={leads}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        )}

        <div className="paginationBar">
          <button
            className="ghostButton"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="ghostButton"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      </section>

      {isFormOpen && (
        <div className="modalOverlay" role="dialog" aria-modal="true">
          <div className="modalCard">
            <button className="modalClose" type="button" onClick={closeForm} aria-label="Close form">
              <X size={20} />
            </button>
            <LeadForm
              form={form}
              setForm={setForm}
              onSubmit={handleSubmit}
              editingId={editingId}
              onCancel={closeForm}
            />
          </div>
        </div>
      )}
    </main>
  );
}
