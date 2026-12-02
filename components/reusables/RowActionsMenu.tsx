import Link from 'next/link'
import { useState } from 'react'
import { Dropdown, Popconfirm } from 'antd'
import scss from './styles/RowActionsMenu.module.scss'

export interface RowAction {
  label: string
  href?: string
  onClick?: () => void
  confirm?: { title: string, description: string }
  danger?: boolean
  success?: boolean
  icon?: string
}

interface PropsDefinition {
  actions: RowAction[]
}

const RowActionsMenu = ({ actions }: PropsDefinition) => {
  const [open, setOpen] = useState(false)

  const renderAction = (action: RowAction) => {
    const itemClass = scss.item + (action.danger ? ' ' + scss.danger : '') + (action.success ? ' ' + scss.success : '')
    const inner = (
      <>
        {action.icon && (
          <span
            className={scss.icon}
            style={{ WebkitMaskImage: `url(${action.icon})`, maskImage: `url(${action.icon})` }}
          />
        )}
        {action.label}
      </>
    )

    const content = action.href ? (
      <Link href={action.href} className={itemClass}>
        {inner}
      </Link>
    ) : (
      <button
        type="button"
        className={itemClass}
        onClick={() => { action.onClick?.(); setOpen(false) }}
      >
        {inner}
      </button>
    )

    if (!action.confirm) return content

    return (
      <Popconfirm
        key={action.label}
        title={action.confirm.title}
        description={action.confirm.description}
        onConfirm={() => { action.onClick?.(); setOpen(false) }}
        okText="Yes"
        cancelText="No"
      >
        <button type="button" className={itemClass}>
          {inner}
        </button>
      </Popconfirm>
    )
  }

  return (
    <Dropdown
      trigger={['click']}
      open={open}
      onOpenChange={setOpen}
      popupRender={() => (
        <div className={scss.panel} onClick={e => e.stopPropagation()}>
          {actions.map(action => (
            <div key={action.label}>{renderAction(action)}</div>
          ))}
        </div>
      )}
    >
      <button type="button" className={scss.trigger} aria-label="Row actions">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="3" r="1.4" fill="currentColor" />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" />
          <circle cx="8" cy="13" r="1.4" fill="currentColor" />
        </svg>
      </button>
    </Dropdown>
  )
}

export default RowActionsMenu
