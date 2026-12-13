import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'

function ModulePlaceholderPage({ title }) {
  return (
    <DashboardLayout showDashboardActions={false} title={title}>
      <section aria-labelledby="module-placeholder-heading" className="content-card module-placeholder">
        <h2 id="module-placeholder-heading">{title}</h2>
        <p>
          This section is reserved for a later PARMS implementation phase. Your current role has
          access to this route.
        </p>
      </section>
    </DashboardLayout>
  )
}

export default ModulePlaceholderPage
