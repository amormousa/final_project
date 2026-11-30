import './dashboard-preview.css'

const summary = [
  ['Active farms', '12', '+2 this month', '⌂'],
  ['Growing area', '48.6 ha', 'Across all farms', '▧'],
  ['Water saved', '18%', 'Compared with last month', '◉'],
  ['Tasks to review', '7', '3 need attention', '✓'],
]

const activity = [
  ['North greenhouse irrigation', 'Irrigation completed · North Farm', 'Today, 9:42 AM', 'Completed'],
  ['Soil moisture check', 'Moisture is below target · East Farm', 'Today, 8:15 AM', 'Review'],
  ['Weekly crop health report', 'Your report is ready to view', 'Yesterday', 'Ready'],
]

export default function DashboardPreview() {
  return (
    <main className="preview-dashboard">
      <aside className="preview-sidebar">
        <a className="preview-brand" href="/app"><span className="preview-mark">P</span>plant<span>green</span></a>
        <p className="preview-nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          <a className="preview-nav-active" href="/app">▦ <span>Overview</span></a>
          <a href="#farms">⌂ <span>My farms</span></a>
          <a href="#crops">♧ <span>Crop health</span></a>
          <a href="#irrigation">◉ <span>Irrigation</span></a>
          <a href="#reports">▤ <span>Reports</span></a>
        </nav>
        <div className="preview-help"><b>?</b><span><strong>Need a hand?</strong><small>Visit our help center</small></span>›</div>
      </aside>

      <section className="preview-main">
        <header className="preview-topbar"><span>Workspace <i>/</i> Overview</span><div className="preview-user"><button aria-label="Notifications">♧<i /></button><b>AM</b><strong>Ahmed Mansour<small>Farm owner</small></strong>⌄</div></header>
        <div className="preview-content">
          <div className="preview-welcome"><div><small className="preview-date">TUESDAY, DECEMBER 1, 2026</small><h1>Good morning, Ahmed <span>☀</span></h1><p>Here’s what’s happening across your farms today.</p></div><button className="preview-farm">⌂ <span>All farms<small>12 farms</small></span>⌄</button></div>

          <section className="preview-summary" aria-label="Farm summary">{summary.map(([label, value, detail, icon]) => <article className="preview-card preview-metric" key={label}><div>{label}<b>{icon}</b></div><strong>{value}</strong><small>{detail}</small></article>)}</section>

          <section className="preview-panels">
            <article className="preview-card preview-weather"><header><div><h2>Weather today</h2><p>North Farm · Cairo, Egypt</p></div><button aria-label="More weather options">···</button></header><div className="preview-temperature"><b>☀</b><strong>26°</strong><span>Sunny<small>Feels like 27°</small></span></div><div className="preview-weather-stats"><span>Humidity<strong>42%</strong></span><span>Wind<strong>12 km/h</strong></span><span>Rain chance<strong>5%</strong></span></div><p className="preview-weather-note">✦ &nbsp;Great conditions for outdoor field work today.</p></article>
            <article className="preview-card preview-actions"><header><div><h2>Quick actions</h2><p>Common tasks, right at your fingertips</p></div></header><div className="preview-action-grid"><a href="#add-farm"><b>＋</b><strong>Add a farm</strong><small>Set up a new farm</small>›</a><a href="#manage-irrigation"><b>◉</b><strong>Manage irrigation</strong><small>Check your schedules</small>›</a><a href="#crop-health"><b>♧</b><strong>Check crop health</strong><small>Review crop status</small>›</a><a href="#reports"><b>▤</b><strong>View reports</strong><small>See farm performance</small>›</a></div></article>
          </section>

          <section className="preview-card preview-activity"><header><div><h2>Recent activity</h2><p>Updates from across your workspace</p></div><a href="#activity">View all →</a></header>{activity.map(([title, description, time, status], index) => <article className="preview-activity-row" key={title}><b className={`preview-activity-icon tone-${index}`}>{['✓', '!', '↗'][index]}</b><span><strong>{title}</strong><small>{description}</small></span><time>{time}</time><em className={`preview-status tone-${index}`}>{status}</em></article>)}</section>
          <footer className="preview-footer">A healthier harvest starts here.<span>Growing together <b>♥</b></span></footer>
        </div>
      </section>
    </main>
  )
}
