import { Modal } from 'antd'
import { ReactNode } from 'react'
import scss from './styles/FormModal.module.scss'

interface PropsDefinition {
    open: boolean
    width?: number
    closable?: boolean
    children: ReactNode
    onCancel: () => void
}

// Same antd Modal shell/behavior as LandingModal (rounded corners, centered
// open animation, no outline artifacts) but sized and scrollable for forms —
// LandingModal's 420px/no-scroll defaults are too cramped for multi-field forms.
const FormModal = ({ open, width, closable, children, onCancel }: PropsDefinition) => {
    return (
        <Modal
            footer={null}
            open={open}
            onCancel={onCancel}
            width={width || 640}
            centered
            closable={closable !== false}
            mask={{ closable: closable !== false }}
            destroyOnHidden
            rootClassName={scss.formModalRoot}
            // See LandingModal's identical prop for why: `??` wouldn't disable
            // the click-origin zoom animation, but a defined {x:0,y:0} does.
            mousePosition={{ x: 0, y: 0 }}
        >
            {children}
        </Modal>
    )
}

export default FormModal
