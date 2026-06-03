const statuses = ["New", "Contacted", "Qualified", "Converted", "Lost"];

export function StatsCards({ stats }) {
  const cards = [
    { label: "Total Leads", value: stats?.total || 0 },
    { label: "Converted", value: stats?.statusCounts?.Converted || 0 },
    { label: "Conversion Rate", value: `${stats?.conversionRate || 0}%` },
  ];

  return (
    <>
      <div className="statsGrid">
        {cards.map((card) => (
          <div className="statCard" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      <section className="card statusCard">
        <div className="sectionHeader">
          <div>
            <span className="eyebrow">Statistics</span>
            <h2>Status Overview</h2>
          </div>
        </div>
        <div className="statusGrid">
          {statuses.map((status) => (
            <div className={`statusMini ${status.toLowerCase()}`} key={status}>
              <span>{status}</span>
              <strong>{stats?.statusCounts?.[status] || 0}</strong>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
