import scss from './styles/Wizard.module.scss'

interface PropsDefinition {
  isFirstStep: boolean
  isLastStep: boolean
  submitLabel: string
  submitDisabled?: boolean
  backDisabled?: boolean
  backLabel?: string
  nextLabel?: string
  onBack: () => void
  onNext: () => void
}

const WizardNav = ({ isFirstStep, isLastStep, submitLabel, submitDisabled, backDisabled, backLabel, nextLabel, onBack, onNext }: PropsDefinition) => (
  <div className={scss.navRow}>
    {!isFirstStep ? (
      <button type="button" disabled={backDisabled} className={scss.navBtn + ' ' + scss.secondary} onClick={onBack}>
        {backLabel || '← Back'}
      </button>
    ) : <span />}

    {!isLastStep ? (
      <button key="continue" type="button" className={scss.navBtn + ' ' + scss.primary} onClick={onNext}>
        {nextLabel || 'Continue →'}
      </button>
    ) : (
      <button
        key="submit"
        type="submit"
        disabled={submitDisabled}
        aria-busy={submitDisabled}
        className={scss.navBtn + ' ' + scss.primary}
      >
        {submitLabel}
      </button>
    )}

    <span role="status" aria-live="polite" className={scss.srOnly}>
      {submitDisabled ? 'Submitting, please wait…' : ''}
    </span>
  </div>
)

export default WizardNav
