import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import DeleteStudentConfirmation from '../components/DeleteStudentConfirmation.jsx'
import StudentDetails from '../components/StudentDetails.jsx'
import StudentForm from '../components/StudentForm.jsx'
import StudentTable from '../components/StudentTable.jsx'
import {
  addStudent,
  deleteStudent,
  getRelatedReviewCount,
  getStudents,
  getSupervisors,
  updateStudent,
} from '../services/studentsService.js'
import { STUDENT_PROGRAMMES, STUDENT_STATUSES } from '../validation/studentValidation.js'
import './students.css'

function StudentsPage() {
  const [students, setStudents] = useState(() => getStudents())
  const [supervisors] = useState(() => getSupervisors())
  const [searchQuery, setSearchQuery] = useState('')
  const [programmeFilter, setProgrammeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formState, setFormState] = useState(null)
  const [viewedStudent, setViewedStudent] = useState(null)
  const [deletingStudent, setDeletingStudent] = useState(null)
  const [deleteReviewCount, setDeleteReviewCount] = useState(0)
  const [saveError, setSaveError] = useState('')
  const [pageMessage, setPageMessage] = useState('')
  const [pageError, setPageError] = useState('')

  const supervisorsById = useMemo(
    () => new Map(supervisors.map((supervisor) => [supervisor.id, supervisor])),
    [supervisors],
  )
  const filteredStudents = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()

    return students.filter((student) => {
      const matchesSearch = [
        student.studentId,
        student.fullName,
        student.email,
        student.programme,
        student.department,
        supervisorsById.get(student.supervisorId)?.name ?? '',
        student.status,
      ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery))

      return (
        matchesSearch &&
        (!programmeFilter || student.programme === programmeFilter) &&
        (!statusFilter || student.status === statusFilter)
      )
    })
  }, [programmeFilter, searchQuery, statusFilter, students, supervisorsById])

  function clearFeedback() {
    setPageMessage('')
    setPageError('')
  }

  function handleSave(studentData) {
    clearFeedback()
    setSaveError('')

    try {
      if (formState.mode === 'edit') {
        updateStudent(formState.student.id, studentData)
        setPageMessage('Student record updated successfully.')
      } else {
        addStudent(studentData)
        setPageMessage('Student added successfully.')
      }

      setStudents(getStudents())
      setFormState(null)
      setViewedStudent(null)
    } catch (error) {
      setSaveError(error.message || 'Unable to save this student record.')
    }
  }

  function handleDeleteRequest(student) {
    clearFeedback()
    try {
      const relatedCount = getRelatedReviewCount(student.id)
      setDeletingStudent(student)
      setDeleteReviewCount(relatedCount)
    } catch (error) {
      setPageError(error.message || 'Unable to safely check related review records.')
    }
  }

  function handleDeleteConfirm() {
    clearFeedback()
    try {
      deleteStudent(deletingStudent.id)
      setStudents(getStudents())
      if (viewedStudent?.id === deletingStudent.id) {
        setViewedStudent(null)
      }
      setPageMessage('Student record deleted successfully.')
      setDeletingStudent(null)
    } catch (error) {
      setPageError(error.message || 'Unable to delete this student record.')
      setDeletingStudent(null)
    }
  }

  function startAddStudent() {
    clearFeedback()
    setSaveError('')
    setViewedStudent(null)
    setFormState({ mode: 'add', student: null })
  }

  function startEditStudent(student) {
    clearFeedback()
    setSaveError('')
    setViewedStudent(null)
    setFormState({ mode: 'edit', student })
  }

  function handleViewStudent(student) {
    clearFeedback()
    setFormState(null)
    setViewedStudent(student)
  }

  return (
    <DashboardLayout showDashboardActions={false} title="Students">
      <section aria-labelledby="students-heading" className="students-page">
        <header className="students-page-heading">
          <div>
            <h2 id="students-heading">Student Management</h2>
            <p>Manage postgraduate student records and supervisor assignments.</p>
          </div>
          <button className="primary-button" onClick={startAddStudent} type="button">
            <Plus aria-hidden="true" size={17} />
            Add Student
          </button>
        </header>

        {pageMessage ? <p className="student-page-message" role="status">{pageMessage}</p> : null}
        {pageError ? <p className="student-page-error" role="alert">{pageError}</p> : null}

        {viewedStudent ? (
          <StudentDetails
            onClose={() => setViewedStudent(null)}
            student={viewedStudent}
            supervisor={supervisorsById.get(viewedStudent.supervisorId)}
          />
        ) : null}

        {formState ? (
          <StudentForm
            existingStudents={students}
            onCancel={() => {
              setFormState(null)
              setSaveError('')
            }}
            onSave={handleSave}
            saveError={saveError}
            student={formState.student}
            supervisors={supervisors}
          />
        ) : null}

        <section aria-label="Student records" className="content-card students-list-card">
          <div className="students-list-heading">
            <div>
              <h2>Students</h2>
              <p>{filteredStudents.length} of {students.length} student records</p>
            </div>
          </div>

          <div className="student-filters">
            <label className="student-search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label="Search students"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search students..."
                type="search"
                value={searchQuery}
              />
              {searchQuery ? (
                <button
                  aria-label="Clear student search"
                  className="student-clear-search"
                  onClick={() => setSearchQuery('')}
                  type="button"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              ) : null}
            </label>

            <label className="student-filter">
              <span>Programme</span>
              <select
                aria-label="Filter by programme"
                onChange={(event) => setProgrammeFilter(event.target.value)}
                value={programmeFilter}
              >
                <option value="">All programmes</option>
                {STUDENT_PROGRAMMES.map((programme) => (
                  <option key={programme} value={programme}>{programme}</option>
                ))}
              </select>
            </label>

            <label className="student-filter">
              <span>Status</span>
              <select
                aria-label="Filter by status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="">All statuses</option>
                {STUDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>

          <StudentTable
            onDelete={handleDeleteRequest}
            onEdit={startEditStudent}
            onView={handleViewStudent}
            students={filteredStudents}
            supervisorsById={supervisorsById}
          />
        </section>
      </section>

      {deletingStudent ? (
        <DeleteStudentConfirmation
          onCancel={() => setDeletingStudent(null)}
          onConfirm={handleDeleteConfirm}
          reviewCount={deleteReviewCount}
          student={deletingStudent}
        />
      ) : null}
    </DashboardLayout>
  )
}

export default StudentsPage
