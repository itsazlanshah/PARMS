import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import { getStudents } from '../../students/services/studentsService.js'
import DeleteSupervisorConfirmation from '../components/DeleteSupervisorConfirmation.jsx'
import SupervisorDetails from '../components/SupervisorDetails.jsx'
import SupervisorForm from '../components/SupervisorForm.jsx'
import SupervisorTable from '../components/SupervisorTable.jsx'
import {
  addSupervisor,
  deleteSupervisor,
  getAssociatedStudents,
  getSupervisors,
  updateSupervisor,
} from '../services/supervisorsService.js'
import { SUPERVISOR_STATUSES } from '../validation/supervisorValidation.js'
import './supervisors.css'

function SupervisorsPage() {
  const [supervisors, setSupervisors] = useState(() => getSupervisors())
  const [students, setStudents] = useState(() => getStudents())
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formState, setFormState] = useState(null)
  const [viewedSupervisor, setViewedSupervisor] = useState(null)
  const [deletingSupervisor, setDeletingSupervisor] = useState(null)
  const [assignedStudents, setAssignedStudents] = useState([])
  const [saveError, setSaveError] = useState('')
  const [pageMessage, setPageMessage] = useState('')
  const [pageError, setPageError] = useState('')

  const departments = useMemo(
    () => [...new Set(supervisors.map((supervisor) => supervisor.department))].sort(),
    [supervisors],
  )
  const filteredSupervisors = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()

    return supervisors.filter((supervisor) => {
      const matchesSearch = [
        supervisor.supervisorId,
        supervisor.fullName,
        supervisor.email,
      ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery))

      return (
        matchesSearch &&
        (!departmentFilter || supervisor.department === departmentFilter) &&
        (!statusFilter || supervisor.status === statusFilter)
      )
    })
  }, [departmentFilter, searchQuery, statusFilter, supervisors])

  const hasActiveFilters = Boolean(searchQuery || departmentFilter || statusFilter)

  function clearFeedback() {
    setPageMessage('')
    setPageError('')
  }

  function refreshRecords() {
    setSupervisors(getSupervisors())
    setStudents(getStudents())
  }

  function handleSave(supervisorData) {
    clearFeedback()
    setSaveError('')

    try {
      if (formState.mode === 'edit') {
        updateSupervisor(formState.supervisor.id, supervisorData)
        setPageMessage('Supervisor record updated successfully.')
      } else {
        addSupervisor(supervisorData)
        setPageMessage('Supervisor added successfully.')
      }

      refreshRecords()
      setFormState(null)
      setViewedSupervisor(null)
    } catch (error) {
      setSaveError(error.message || 'Unable to save this supervisor record.')
    }
  }

  function handleDeleteRequest(supervisor) {
    clearFeedback()
    setFormState(null)
    setViewedSupervisor(null)
    setDeletingSupervisor(supervisor)
    setAssignedStudents(students.filter((student) => student.supervisorId === supervisor.id))
  }

  function handleDeleteConfirm() {
    clearFeedback()
    try {
      deleteSupervisor(deletingSupervisor.id)
      refreshRecords()
      setPageMessage('Supervisor record deleted successfully.')
      setDeletingSupervisor(null)
    } catch (error) {
      setPageError(error.message || 'Unable to delete this supervisor record.')
      setAssignedStudents(getAssociatedStudents(deletingSupervisor.id))
    }
  }

  function startAddSupervisor() {
    clearFeedback()
    setSaveError('')
    setViewedSupervisor(null)
    setFormState({ mode: 'add', supervisor: null })
  }

  function startEditSupervisor(supervisor) {
    clearFeedback()
    setSaveError('')
    setViewedSupervisor(null)
    setFormState({ mode: 'edit', supervisor })
  }

  function handleViewSupervisor(supervisor) {
    clearFeedback()
    setFormState(null)
    setViewedSupervisor(supervisor)
  }

  function clearFilters() {
    setSearchQuery('')
    setDepartmentFilter('')
    setStatusFilter('')
  }

  return (
    <DashboardLayout showDashboardActions={false} title="Supervisors">
      <section aria-labelledby="supervisors-heading" className="supervisors-page">
        <header className="supervisors-page-heading">
          <div>
            <h2 id="supervisors-heading">Supervisors Management</h2>
            <p>Manage academic supervisors and view their assigned postgraduate students.</p>
          </div>
          <button className="primary-button" onClick={startAddSupervisor} type="button">
            <Plus aria-hidden="true" size={17} />
            Add Supervisor
          </button>
        </header>

        {pageMessage ? (
          <p className="supervisor-page-message" role="status">{pageMessage}</p>
        ) : null}
        {pageError ? <p className="supervisor-page-error" role="alert">{pageError}</p> : null}

        {viewedSupervisor ? (
          <SupervisorDetails
            onClose={() => setViewedSupervisor(null)}
            students={students.filter(
              (student) => student.supervisorId === viewedSupervisor.id,
            )}
            supervisor={viewedSupervisor}
          />
        ) : null}

        {formState ? (
          <SupervisorForm
            existingSupervisors={supervisors}
            onCancel={() => {
              setFormState(null)
              setSaveError('')
            }}
            onSave={handleSave}
            saveError={saveError}
            supervisor={formState.supervisor}
          />
        ) : null}

        <section
          aria-label="Supervisor records"
          className="content-card supervisors-list-card"
        >
          <div className="supervisors-list-heading">
            <div>
              <h2>Supervisors</h2>
              <p>{filteredSupervisors.length} of {supervisors.length} supervisor records</p>
            </div>
          </div>

          <div className="supervisor-filters">
            <label className="supervisor-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search supervisors"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name, email or ID..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear supervisor search"
                  className="supervisor-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="supervisor-filter">
              <span>Department</span>
              <select
                aria-label="Filter by department"
                onChange={(event) => setDepartmentFilter(event.target.value)}
                value={departmentFilter}
              >
                <option value="">All departments</option>
                {departments.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
            </label>

            <label className="supervisor-filter">
              <span>Status</span>
              <select
                aria-label="Filter by supervisor status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="">All statuses</option>
                {SUPERVISOR_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>

            <button
              className="secondary-button supervisor-clear-filters"
              disabled={!hasActiveFilters}
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>

          <SupervisorTable
            onDelete={handleDeleteRequest}
            onEdit={startEditSupervisor}
            onView={handleViewSupervisor}
            supervisors={filteredSupervisors}
          />
        </section>
      </section>

      {deletingSupervisor ? (
        <DeleteSupervisorConfirmation
          assignedStudents={assignedStudents}
          onCancel={() => setDeletingSupervisor(null)}
          onConfirm={handleDeleteConfirm}
          supervisor={deletingSupervisor}
        />
      ) : null}
    </DashboardLayout>
  )
}

export default SupervisorsPage
