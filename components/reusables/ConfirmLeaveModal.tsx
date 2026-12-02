import LandingModal from '@/components/pages/landing/landing_modal'
import scss from './styles/ConfirmLeaveModal.module.scss'

interface PropsDefinition {
  open: boolean
  onConfirm(): void
  onCancel(): void
}

const ConfirmLeaveModal = ({ open, onConfirm, onCancel }: PropsDefinition) => (
  <LandingModal open={open} width={420} onCancel={onCancel}>
    <div className={scss.confirmLeaveModal}>
      <div className={scss.modelTitle}>
        <strong>Are you sure you want to leave?</strong>
        <p>Any unsaved changes will be lost.</p>
      </div>

      <div className={scss.actions}>
        <button type='button' className={scss.btnblue} onClick={onCancel}>
          Stay on Page
        </button>
        <button type='button' className={scss.btnorange} onClick={onConfirm}>
          Leave Page
        </button>
      </div>
    </div>
  </LandingModal>
)

export default ConfirmLeaveModal
