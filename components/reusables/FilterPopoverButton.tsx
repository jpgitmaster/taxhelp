import { ReactNode, useState } from 'react'
import { Dropdown } from 'antd'
import scss from './styles/FilterPopoverButton.module.scss'

interface PropsDefinition {
  children: ReactNode
  onSearch: () => void
  onClear?: () => void
  active?: boolean
  // Trigger button label; defaults to "Filters". Pass a specific label when the fields are required.
  label?: ReactNode
  // True while a required field inside hasn't been filled yet — shows an amber "needs input" treatment.
  requiredUnmet?: boolean
}

const FilterPopoverButton = ({ children, onSearch, onClear, active, label = 'Filters', requiredUnmet }: PropsDefinition) => {
  const [open, setOpen] = useState(false)

  const triggerClass = [
    scss.trigger,
    active ? scss.active : '',
    requiredUnmet ? scss.requiredUnmet : '',
  ].filter(Boolean).join(' ')

  return (
    <Dropdown
      trigger={['click']}
      open={open}
      onOpenChange={setOpen}
      // Scopes the z-index override to this dropdown's own AntD portal wrapper, not every dropdown.
      rootClassName={scss.dropdownRoot}
      popupRender={() => (
        <div className={scss.panel} onClick={e => e.stopPropagation()}>
          {children}
          <div className={scss.actions}>
            {onClear && (
              <button type="button" className={scss.clearBtn} onClick={() => { onClear(); }}>
                Clear filters
              </button>
            )}
            <button
              type="button"
              className={scss.searchBtn}
              onClick={() => { onSearch(); setOpen(false) }}
            >
              Search
            </button>
          </div>
        </div>
      )}
    >
      <button type="button" className={triggerClass} aria-label="Filters">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="6" cy="4" r="1.6" fill="currentColor" />
          <circle cx="11" cy="8" r="1.6" fill="currentColor" />
          <circle cx="5" cy="12" r="1.6" fill="currentColor" />
        </svg>
        {label}
        {requiredUnmet && <span className={scss.requiredDot} aria-hidden="true" />}
      </button>
    </Dropdown>
  )
}

export default FilterPopoverButton
