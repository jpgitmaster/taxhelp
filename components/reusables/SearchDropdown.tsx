import Image from 'next/image'
import scss from './styles/SearchDropdown.module.scss'
import { useId, useRef, useEffect, useState, ChangeEvent, MouseEvent } from 'react'

export interface SearchDropdownOption {
  value: string
  label: string
  sublabel?: string
}

interface PropsDefinition {
  value: string
  err?: string
  placeholder: string
  options: SearchDropdownOption[]
  emptyLabel?: string
  loading?: boolean
  disabled?: boolean
  showSearch?: boolean
  // Extra class for the trigger box, for callers that need to override a
  // visual detail (e.g. height) to match a specific form's own fields,
  // without changing this component's look everywhere else it's used.
  triggerClassName?: string
  onSelect(value: string, option: SearchDropdownOption): void
}

// Exported so other bespoke (non-SearchDropdown) dropdowns in the same form
// can join the same "only one open at a time" coordination — broadcast this
// event when they open, and close themselves when they hear it from someone
// else's `id`. See ScheduleCategoryDropdown for an example.
export const OPEN_EVENT = 'search-dropdown-open'

const SearchDropdown = ({ value, err, placeholder, options, emptyLabel, loading, disabled, showSearch = true, triggerClassName, onSelect }: PropsDefinition) => {
  const id = useId()
  const [display, setDisplay] = useState(false)
  const [search, setSearch] = useState('')

  const useOutsideClick = (callback: () => void) => {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
      const handleClick = () => callback()
      document.addEventListener('click', handleClick)
      return () => document.removeEventListener('click', handleClick)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return ref
  }

  const handleClickOutside = () => setDisplay(false)
  const handleHeaderClick = (event: MouseEvent<HTMLElement>) => event.stopPropagation()
  const ref = useOutsideClick(handleClickOutside)

  // stopPropagation above keeps clicks inside this dropdown from bubbling to
  // `document`, which would otherwise also trigger OTHER open dropdowns'
  // outside-click handlers to fire — but since it stops the bubble, those other
  // dropdowns never actually hear about it and stay open. Broadcast an explicit
  // "I just opened" event instead, so every other instance closes itself.
  useEffect(() => {
    const handleOtherOpen = (e: Event) => {
      const customEvent = e as CustomEvent<string>
      if (customEvent.detail !== id) setDisplay(false)
    }
    window.addEventListener(OPEN_EVENT, handleOtherOpen)
    return () => window.removeEventListener(OPEN_EVENT, handleOtherOpen)
  }, [id])

  const toggleDisplay = () => {
    setDisplay(prev => {
      const next = !prev
      if (next) window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }))
      return next
    })
  }

  const selected = options.find(option => option.value === value)
  const selectedText = selected ? [selected.label, selected.sublabel].filter(Boolean).join(' — ') : ''

  const filtered = showSearch
    ? options.filter(option => option.label.toLowerCase().includes(search.trim().toLowerCase()))
    : options

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)

  return (
    <div className={scss.customDropdown + (disabled ? ' ' + scss.disabled : '')} onClick={handleHeaderClick}>
      <div className={scss.dropdownInput + (err ? ' ' + scss.err : '') + (triggerClassName ? ' ' + triggerClassName : '')} onClick={() => !disabled && toggleDisplay()} ref={ref}>
        <div className={scss.selected} title={selectedText}>
          {selectedText ? selectedText : (
            <span className={scss.placeholder}>{loading ? 'Loading…' : placeholder}</span>
          )}
        </div>
        <div className={scss.arrow + ' ' + (display ? scss.open : scss.close)}>
          <Image src='/svgs/arrowDown.svg' alt='Arrow Down Icon' priority width={12} height={12} unoptimized={true} />
        </div>
      </div>
      {display && (
        <div className={scss.dropwdownList}>
          {showSearch && (
            <div className={scss.dropwdownSearch + ' ' + scss.npt}>
              <div className={scss.searchIcon}>
                <Image src='/svgs/search.svg' alt='Search' priority width={12} height={12} unoptimized={true} />
              </div>
              <input
                autoFocus
                type='text'
                name='search'
                data-dropdown-search
                placeholder={placeholder}
                value={search}
                onChange={handleSearchChange}
              />
            </div>
          )}
          {filtered.length ? (
            <ul>
              {filtered.map(option => (
                <li
                  key={option.value}
                  onClick={() => {
                    setDisplay(false)
                    setSearch('')
                    onSelect(option.value, option)
                  }}
                >
                  <strong>{option.label}</strong>
                  {option.sublabel && <p>{option.sublabel}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className={scss.noClient}>{emptyLabel || 'No matches found.'}</p>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchDropdown
