import { useState } from 'react'
import { RotateCcw, Save, Settings as SettingsIcon, UserRound } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth.js'
import DashboardLayout from '../../dashboard/components/DashboardLayout.jsx'
import {
  getDefaultSettings,
  getSettings,
  resetSettings,
  saveSettings,
} from '../services/settingsService.js'
import { validateSettings } from '../validation/settingsValidation.js'
import '../styles/settings.css'

function loadSettings(user) {
  try {
    return { settings: getSettings(user), error: '' }
  } catch (error) {
    return {
      settings: getDefaultSettings(),
      error: error.message || 'Unable to load system settings.',
    }
  }
}

function SettingsPage() {
  const { user } = useAuth()
  const [initialState] = useState(() => loadSettings(user))
  const [settings, setSettings] = useState(initialState.settings)
  const [errors, setErrors] = useState({})
  const [pageError, setPageError] = useState(initialState.error)
  const [message, setMessage] = useState('')
  const [isResetConfirmationOpen, setIsResetConfirmationOpen] = useState(false)

  function updateField(event) {
    const { checked, name, type, value } = event.target
    setSettings((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setPageError('')
    setMessage('')
  }

  function handleSave(event) {
    event.preventDefault()
    setMessage('')
    setPageError('')
    const validationErrors = validateSettings(settings)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    try {
      setSettings(saveSettings(user, settings))
      setMessage('Settings saved successfully.')
    } catch (error) {
      setPageError(error.message || 'Unable to save settings.')
    }
  }

  function handleReset() {
    setPageError('')
    setMessage('')
    try {
      const defaults = resetSettings(user)
      setSettings(defaults)
      setErrors({})
      setIsResetConfirmationOpen(false)
      setMessage('Settings reset to defaults.')
    } catch (error) {
      setIsResetConfirmationOpen(false)
      setPageError(error.message || 'Unable to reset settings.')
    }
  }

  function fieldError(name) {
    return errors[name] ? (
      <span className="settings-field-error" id={`${name}-error`}>
        {errors[name]}
      </span>
    ) : null
  }

  return (
    <DashboardLayout showDashboardActions={false} title="Settings">
      <section aria-labelledby="settings-heading" className="settings-page">
        <header className="settings-page-heading">
          <div>
            <h2 id="settings-heading">System Settings</h2>
            <p>Configure PARMS preferences for this demonstration.</p>
          </div>
        </header>

        {message ? <p className="settings-message" role="status">{message}</p> : null}
        {pageError ? <p className="settings-error" role="alert">{pageError}</p> : null}

        <form className="settings-form" id="settings-form" noValidate onSubmit={handleSave}>
          <section aria-labelledby="general-settings-heading" className="content-card settings-card">
            <header className="settings-section-heading">
              <span className="settings-section-icon"><SettingsIcon aria-hidden="true" size={18} /></span>
              <div>
                <h3 id="general-settings-heading">General Settings</h3>
                <p>Set the system identity and current academic year.</p>
              </div>
            </header>

            <div className="settings-fields-grid">
              <div className="settings-field">
                <label htmlFor="systemName">System name</label>
                <input
                  aria-describedby={errors.systemName ? 'systemName-error' : undefined}
                  aria-invalid={Boolean(errors.systemName)}
                  id="systemName"
                  name="systemName"
                  onChange={updateField}
                  value={settings.systemName}
                />
                {fieldError('systemName')}
              </div>
              <div className="settings-field">
                <label htmlFor="institutionName">Institution name</label>
                <input
                  aria-describedby={errors.institutionName ? 'institutionName-error' : undefined}
                  aria-invalid={Boolean(errors.institutionName)}
                  id="institutionName"
                  name="institutionName"
                  onChange={updateField}
                  value={settings.institutionName}
                />
                {fieldError('institutionName')}
              </div>
              <div className="settings-field">
                <label htmlFor="academicYear">Academic year</label>
                <input
                  aria-describedby={errors.academicYear ? 'academicYear-error' : undefined}
                  aria-invalid={Boolean(errors.academicYear)}
                  id="academicYear"
                  name="academicYear"
                  onChange={updateField}
                  placeholder="2026-2027"
                  value={settings.academicYear}
                />
                {fieldError('academicYear')}
              </div>
            </div>
          </section>

          <section aria-labelledby="review-preferences-heading" className="content-card settings-card">
            <header className="settings-section-heading">
              <span className="settings-section-icon"><RotateCcw aria-hidden="true" size={18} /></span>
              <div>
                <h3 id="review-preferences-heading">Review Preferences</h3>
                <p>Choose the default duration and reminder timing for reviews.</p>
              </div>
            </header>

            <div className="settings-fields-grid">
              <div className="settings-field">
                <label htmlFor="defaultReviewDuration">Default review duration (minutes)</label>
                <input
                  aria-describedby={errors.defaultReviewDuration ? 'defaultReviewDuration-error' : undefined}
                  aria-invalid={Boolean(errors.defaultReviewDuration)}
                  id="defaultReviewDuration"
                  max="480"
                  min="15"
                  name="defaultReviewDuration"
                  onChange={updateField}
                  type="number"
                  value={settings.defaultReviewDuration}
                />
                {fieldError('defaultReviewDuration')}
              </div>
              <label className="settings-checkbox-field">
                <input
                  aria-describedby={errors.reviewRemindersEnabled ? 'reviewRemindersEnabled-error' : undefined}
                  aria-invalid={Boolean(errors.reviewRemindersEnabled)}
                  checked={settings.reviewRemindersEnabled}
                  name="reviewRemindersEnabled"
                  onChange={updateField}
                  type="checkbox"
                />
                <span>Enable review reminders</span>
                {fieldError('reviewRemindersEnabled')}
              </label>
              <div className="settings-field">
                <label htmlFor="reviewReminderDays">Remind me (days before review)</label>
                <input
                  aria-describedby={errors.reviewReminderDays ? 'reviewReminderDays-error' : undefined}
                  aria-invalid={Boolean(errors.reviewReminderDays)}
                  disabled={!settings.reviewRemindersEnabled}
                  id="reviewReminderDays"
                  max="90"
                  min="1"
                  name="reviewReminderDays"
                  onChange={updateField}
                  type="number"
                  value={settings.reviewReminderDays}
                />
                {fieldError('reviewReminderDays')}
              </div>
            </div>
          </section>
        </form>

        <section aria-labelledby="account-information-heading" className="content-card settings-card">
          <header className="settings-section-heading">
            <span className="settings-section-icon"><UserRound aria-hidden="true" size={18} /></span>
            <div>
              <h3 id="account-information-heading">Account Information</h3>
              <p>Currently signed-in administrator account.</p>
            </div>
          </header>
          <dl className="settings-account-grid">
            <div><dt>Name</dt><dd>{user.name}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Role</dt><dd>{user.role}</dd></div>
          </dl>
        </section>

        <div className="settings-actions">
          <button
            className="secondary-button"
            onClick={() => setIsResetConfirmationOpen(true)}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={16} />
            Reset to Defaults
          </button>
          <button className="primary-button" form="settings-form" type="submit">
            <Save aria-hidden="true" size={16} />
            Save Settings
          </button>
        </div>

        {isResetConfirmationOpen ? (
          <div className="settings-dialog-backdrop">
            <section
              aria-labelledby="settings-reset-heading"
              aria-modal="true"
              className="settings-confirm-dialog"
              role="alertdialog"
            >
              <h2 id="settings-reset-heading">Reset settings to defaults?</h2>
              <p>This will replace the saved system and review preferences with the default values.</p>
              <div className="settings-dialog-actions">
                <button
                  autoFocus
                  className="secondary-button"
                  onClick={() => setIsResetConfirmationOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button className="danger-button" onClick={handleReset} type="button">
                  Reset Settings
                </button>
              </div>
            </section>
          </div>
        ) : null}
      </section>
    </DashboardLayout>
  )
}

export default SettingsPage
