import { readStoredData, STORAGE_KEYS } from '../../../services/storageService.js'

const COLLECTION_KEYS = {
  students: STORAGE_KEYS.STUDENTS,
  supervisors: STORAGE_KEYS.SUPERVISORS,
  reviews: STORAGE_KEYS.REVIEWS,
  feedback: STORAGE_KEYS.FEEDBACK,
  outcomes: STORAGE_KEYS.OUTCOMES,
  users: STORAGE_KEYS.USERS,
}

const hasRecordId = {
  students: (record) => Boolean(record.id || record.studentId || record.registrationNumber),
  supervisors: (record) => Boolean(record.id || record.supervisorId),
  reviews: (record) => Boolean(record.id || record.reviewId),
  feedback: (record) =>
    typeof record.id === 'string' && typeof record.committeeMemberId === 'string',
  outcomes: (record) =>
    typeof record.id === 'string' &&
    (typeof record.reviewId === 'string' ||
      (record.reviewId === null && typeof record.deletedAt === 'string')),
  users: (record) =>
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.email === 'string',
}

const statusTones = {
  Completed: 'success',
  Scheduled: 'info',
  Overdue: 'error',
  Cancelled: 'warning',
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readCollection(name, key) {
  const result = readStoredData(key)
  if (result.status === 'missing') {
    return { records: [], error: '' }
  }
  if (result.status === 'valid' && Array.isArray(result.value)) {
    if (result.value.some(
      (record) => !isRecord(record) || !hasRecordId[name](record),
    )) {
      return { records: null, error: key }
    }
    return { records: result.value, error: '' }
  }

  return { records: null, error: key }
}

function readDashboardSource() {
  const source = {}
  const errors = []
  for (const [name, key] of Object.entries(COLLECTION_KEYS)) {
    const result = readCollection(name, key)
    source[name] = result.records
    if (result.error) {
      errors.push(result.error)
    }
  }
  return { source, errors }
}

function getTodayDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getProgramme(student) {
  if (typeof student?.program === 'string' && student.program.trim()) {
    return student.program.trim()
  }
  return typeof student?.programme === 'string' ? student.programme.trim() : ''
}

function getStudentName(student) {
  return student?.fullName || student?.name || 'Student unavailable'
}

function getReviewId(review) {
  return review.reviewId || review.id || 'Review ID unavailable'
}

function getReviewStudent(review, studentsById) {
  return studentsById.get(review.studentId) || review.studentSnapshot || null
}

function getAssignedMemberIds(review) {
  if (Array.isArray(review.committeeMemberIds)) {
    return [...new Set(review.committeeMemberIds.filter((id) => typeof id === 'string'))]
  }
  return typeof review.committeeMemberId === 'string' ? [review.committeeMemberId] : []
}

function getReviewStatus(review, today) {
  const status = typeof review.status === 'string' && review.status
    ? review.status
    : 'Scheduled'
  if (status === 'Scheduled' && review.scheduledDate && review.scheduledDate < today) {
    return 'Overdue'
  }
  return status
}

function getReviewStatusData(reviews, today) {
  if (reviews === null) {
    return null
  }

  const counts = new Map()
  for (const review of reviews) {
    const status = getReviewStatus(review, today)
    counts.set(status, (counts.get(status) || 0) + 1)
  }

  const preferredOrder = ['Completed', 'Scheduled', 'Overdue', 'Cancelled']
  return [...counts]
    .map(([label, value]) => ({
      label,
      value,
      tone: statusTones[label] || 'info',
    }))
    .sort((first, second) => {
      const firstOrder = preferredOrder.indexOf(first.label)
      const secondOrder = preferredOrder.indexOf(second.label)
      if (firstOrder !== -1 || secondOrder !== -1) {
        return (firstOrder === -1 ? preferredOrder.length : firstOrder) -
          (secondOrder === -1 ? preferredOrder.length : secondOrder)
      }
      return first.label.localeCompare(second.label)
    })
}

function calculateReviewCards(reviews, today) {
  if (reviews === null) {
    return {
      scheduled: null,
      upcoming: null,
      overdue: null,
      completed: null,
    }
  }

  const scheduledReviews = reviews.filter(
    (review) => (review.status || 'Scheduled') === 'Scheduled',
  )
  return {
    scheduled: scheduledReviews.length,
    upcoming: scheduledReviews.filter(
      (review) => review.scheduledDate && review.scheduledDate >= today,
    ).length,
    overdue: scheduledReviews.filter(
      (review) => review.scheduledDate && review.scheduledDate < today,
    ).length,
    completed: reviews.filter((review) => review.status === 'Completed').length,
  }
}

function getUpcomingReviews(source, today) {
  if (source.reviews === null) {
    return null
  }

  const studentsById = new Map((source.students || []).map((student) => [student.id, student]))
  const usersById = new Map((source.users || []).map((user) => [user.id, user]))

  return source.reviews
    .filter(
      (review) =>
        (review.status || 'Scheduled') === 'Scheduled' &&
        typeof review.scheduledDate === 'string' &&
        review.scheduledDate >= today,
    )
    .map((review) => {
      const student = getReviewStudent(review, studentsById)
      const memberIds = getAssignedMemberIds(review)
      return {
        id: review.id || review.reviewId,
        programme: getProgramme(student) || 'Not recorded',
        reviewType: review.reviewType || 'Not recorded',
        date: review.scheduledDate,
        committee: memberIds
          .map((id) => usersById.get(id)?.name)
          .filter(Boolean)
          .join(', ') || 'Not assigned',
        status: review.status || 'Scheduled',
      }
    })
    .sort((first, second) => first.date.localeCompare(second.date))
}

function parseTimestamp(value) {
  if (typeof value !== 'string' || !value) {
    return null
  }
  const timestamp = new Date(value).getTime()
  return Number.isNaN(timestamp) ? null : timestamp
}

function wasUpdatedAfterCreation(record) {
  const updatedAt = parseTimestamp(record.updatedAt)
  const createdAt = parseTimestamp(record.createdAt)
  return updatedAt !== null && (createdAt === null || updatedAt > createdAt)
}

function formatActivityDate(timestamp) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(timestamp)
}

function addActivity(activities, { record, timestamp, ...activity }) {
  const parsedTimestamp = parseTimestamp(timestamp)
  if (!parsedTimestamp) {
    return
  }

  activities.push({
    ...activity,
    id: `${activity.icon}-${record.id}-${parsedTimestamp}`,
    timestamp: parsedTimestamp,
    time: formatActivityDate(parsedTimestamp),
  })
}

function buildRecentActivities(source) {
  const activities = []
  const studentsById = new Map((source.students || []).map((student) => [student.id, student]))
  const reviewsById = new Map()

  for (const review of source.reviews || []) {
    reviewsById.set(review.id, review)
    if (review.reviewId) {
      reviewsById.set(review.reviewId, review)
    }
    const timestamp = review.updatedAt || review.createdAt
    addActivity(activities, {
      record: review,
      timestamp,
      title: review.createdAt && review.createdAt === timestamp
        ? 'A review was scheduled.'
        : 'A review record was updated.',
      detail: `${getReviewId(review)} · ${review.reviewType || 'Review type not recorded'}`,
      icon: 'review',
      tone: 'primary',
    })
  }

  for (const feedback of source.feedback || []) {
    const review = reviewsById.get(feedback.reviewId)
    const student = review ? getReviewStudent(review, studentsById) : null
    const createdAt = feedback.submittedAt || feedback.createdAt
    const updatedAt = feedback.lastUpdatedAt || feedback.updatedAt
    const isUpdated = parseTimestamp(updatedAt) !== parseTimestamp(createdAt) &&
      parseTimestamp(updatedAt) !== null
    addActivity(activities, {
      record: feedback,
      timestamp: updatedAt || createdAt,
      title: isUpdated ? 'Committee feedback was updated.' : 'Committee feedback was submitted.',
      detail: `${getStudentName(student)} · ${review?.reviewType || 'Review details unavailable'}`,
      icon: 'feedback',
      tone: 'info',
    })
  }

  for (const outcome of source.outcomes || []) {
    if (outcome.deletedAt) {
      continue
    }
    const review = reviewsById.get(outcome.reviewId)
    const student = review ? getReviewStudent(review, studentsById) : null
    addActivity(activities, {
      record: outcome,
      timestamp: outcome.updatedAt || outcome.createdAt,
      title: 'A review outcome was recorded or updated.',
      detail: `${getStudentName(student)} · ${outcome.finalDecision || 'Decision not recorded'}`,
      icon: 'outcome',
      tone: 'success',
    })
  }

  for (const student of source.students || []) {
    addActivity(activities, {
      record: student,
      timestamp: student.updatedAt || student.createdAt,
      title: wasUpdatedAfterCreation(student)
        ? 'A student record was updated.'
        : 'A student record was added.',
      detail: `${getStudentName(student)} · ${getProgramme(student) || 'Programme not recorded'}`,
      icon: 'student',
      tone: 'neutral',
    })
  }

  for (const supervisor of source.supervisors || []) {
    addActivity(activities, {
      record: supervisor,
      timestamp: supervisor.updatedAt || supervisor.createdAt,
      title: wasUpdatedAfterCreation(supervisor)
        ? 'A supervisor record was updated.'
        : 'A supervisor record was added.',
      detail: `${supervisor.fullName || supervisor.name || 'Supervisor unavailable'} · ${supervisor.department || 'Department not recorded'}`,
      icon: 'supervisor',
      tone: 'neutral',
    })
  }

  for (const user of source.users || []) {
    addActivity(activities, {
      record: user,
      timestamp: user.updatedAt || user.createdAt,
      title: wasUpdatedAfterCreation(user)
        ? 'A user account was updated.'
        : 'A user account was created.',
      detail: `${user.name || 'User unavailable'} · ${user.role || 'Role not recorded'}`,
      icon: 'user',
      tone: 'neutral',
    })
  }

  return activities
    .sort((first, second) => second.timestamp - first.timestamp)
    .slice(0, 5)
}

function buildNotifications(source, today, reviewCards) {
  if (source.reviews === null) {
    return []
  }

  const notifications = []
  if (reviewCards.overdue > 0) {
    notifications.push(
      `${reviewCards.overdue} scheduled review${reviewCards.overdue === 1 ? '' : 's'} ${
        reviewCards.overdue === 1 ? 'is' : 'are'
      } overdue.`,
    )
  }

  const todayDate = new Date(`${today}T00:00:00`)
  const nextWeek = new Date(todayDate)
  nextWeek.setDate(nextWeek.getDate() + 7)
  const nextWeekDate = getTodayDate(nextWeek)
  const upcomingCount = source.reviews.filter(
    (review) =>
      (review.status || 'Scheduled') === 'Scheduled' &&
      review.scheduledDate >= today &&
      review.scheduledDate <= nextWeekDate,
  ).length
  if (upcomingCount > 0) {
    notifications.push(
      `${upcomingCount} review${upcomingCount === 1 ? '' : 's'} scheduled in the next 7 days.`,
    )
  }

  if (source.feedback !== null && source.users !== null) {
    const submittedSlots = new Set(
      source.feedback.flatMap((feedback) => [
        `${feedback.reviewId}:${feedback.committeeMemberId}`,
      ]),
    )
    const pendingFeedback = source.reviews.reduce((total, review) => {
      const assignedIds = getAssignedMemberIds(review)
      return total + assignedIds.filter(
        (memberId) =>
          !submittedSlots.has(`${review.id}:${memberId}`) &&
          !submittedSlots.has(`${review.reviewId}:${memberId}`),
      ).length
    }, 0)
    if (pendingFeedback > 0) {
      notifications.push(
        `${pendingFeedback} assigned committee feedback submission${pendingFeedback === 1 ? ' is' : 's are'} pending.`,
      )
    }
  }

  return notifications
}

export function calculateDashboard(source, date = new Date()) {
  const today = getTodayDate(date)
  const students = Array.isArray(source.students) ? source.students : source.students === null ? null : []
  const supervisors = Array.isArray(source.supervisors)
    ? source.supervisors
    : source.supervisors === null
      ? null
      : []
  const reviews = Array.isArray(source.reviews) ? source.reviews : source.reviews === null ? null : []
  const normalizedSource = {
    ...source,
    students,
    supervisors,
    reviews,
    feedback: Array.isArray(source.feedback)
      ? source.feedback
      : source.feedback === null
        ? null
        : [],
    outcomes: Array.isArray(source.outcomes)
      ? source.outcomes
      : source.outcomes === null
        ? null
        : [],
    users: Array.isArray(source.users) ? source.users : source.users === null ? null : [],
  }
  const reviewCards = calculateReviewCards(reviews, today)
  const programmes = students === null
    ? null
    : new Set(students.map(getProgramme).filter(Boolean)).size
  const activeStudents = students === null
    ? null
    : students.filter((student) => (student.status || 'Active') === 'Active').length

  return {
    stats: [
      {
        label: 'Total Postgraduate Students',
        value: students === null ? '—' : students.length.toLocaleString(),
        detail: students === null ? 'Student data unavailable' : 'Stored student records',
        note: activeStudents === null ? '' : `${activeStudents} active`,
        noteTone: 'success',
        icon: 'students',
      },
      {
        label: 'Programmes Represented',
        value: programmes === null ? '—' : programmes.toLocaleString(),
        detail: students === null ? 'Student data unavailable' : 'Distinct programmes in records',
        note: '',
        noteTone: 'info',
        icon: 'programmes',
      },
      {
        label: 'Scheduled Reviews',
        value: reviewCards.scheduled === null ? '—' : reviewCards.scheduled.toLocaleString(),
        detail: reviews === null ? 'Review data unavailable' : 'Reviews marked Scheduled',
        note: reviewCards.upcoming === null ? '' : `${reviewCards.upcoming} upcoming`,
        noteTone: 'primary',
        icon: 'scheduling',
      },
      {
        label: 'Overdue Reviews',
        value: reviewCards.overdue === null ? '—' : reviewCards.overdue.toLocaleString(),
        detail: reviews === null ? 'Review data unavailable' : 'Scheduled date is before today',
        note: reviewCards.completed === null ? '' : `${reviewCards.completed} completed`,
        noteTone: 'warning',
        icon: 'reviews',
      },
    ],
    reviewStatusData: getReviewStatusData(reviews, today),
    recentActivities: buildRecentActivities(normalizedSource),
    upcomingReviews: getUpcomingReviews(normalizedSource, today),
    notifications: buildNotifications(normalizedSource, today, reviewCards),
    sourceSummary: {
      students: students?.length ?? null,
      supervisors: supervisors?.length ?? null,
      reviews: reviews?.length ?? null,
    },
  }
}

export function getDashboardData(date = new Date()) {
  const { source, errors } = readDashboardSource()
  return {
    ...calculateDashboard(source, date),
    errors,
  }
}

export const DASHBOARD_DATA_CHANGE_EVENT = 'parms:dashboard-data-change'

export { COLLECTION_KEYS }
