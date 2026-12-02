import LandingModal from '@/components/pages/landing/landing_modal'
import scss from './styles/ConfirmLeaveModal.module.scss'

interface PropsDefinition {
  open: boolean
  title?: string
  description?: string
  confirmLabel?: string
  confirmVariant?: 'orange' | 'blue' | 'green'
  onConfirm(): void
  onCancel(): void
}

const ConfirmDeleteModal = ({
  open,
  title = 'Delete selected records?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  confirmVariant = 'orange',
  onConfirm,
  onCancel,
}: PropsDefinition) => (
  <LandingModal open={open} width={420} onCancel={onCancel}>
    <div className={scss.confirmLeaveModal}>
      <div className={scss.modelTitle}>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <div className={scss.actions}>
        <button type='button' className={scss.btnblue} onClick={onCancel}>
          Cancel
        </button>
        <button
          type='button'
          className={
            confirmVariant === 'blue' ? scss.btnblue
              : confirmVariant === 'green' ? scss.btngreen
                : scss.btnorange
          }
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </LandingModal>
)

export default ConfirmDeleteModal
