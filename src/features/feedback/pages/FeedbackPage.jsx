import { useAuth } from '../../../hooks/useAuth.js'
import { USER_ROLES } from '../../../utils/permissions.js'
import AdministrativeFeedbackPage from './AdministrativeFeedbackPage.jsx'
import CommitteeFeedbackPage from './CommitteeFeedbackPage.jsx'
import './feedback.css'

function FeedbackPage() {
  const { user } = useAuth()

  if (user.role === USER_ROLES.COMMITTEE_MEMBER) {
    return <CommitteeFeedbackPage user={user} />
  }

  return <AdministrativeFeedbackPage user={user} />
}

export default FeedbackPage
