import { ChangeEvent, KeyboardEvent } from 'react'
import scss from './styles/PhoneNumberInput.module.scss'

interface PropsDefinition {
  id?: string
  name: string
  value: string
  placeholder?: string
  disabled?: boolean
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  onKeyUp?: (e: KeyboardEvent<HTMLInputElement>) => void
}

const PhoneNumberInput = ({ id, name, value, placeholder, disabled, onChange, onKeyUp }: PropsDefinition) => (
  <div className={scss.phoneInput}>
    <span className={scss.countryBadge}>
      <span className={scss.flag}>🇵🇭</span>
      <span>+63</span>
    </span>
    <input
      id={id}
      type='text'
      name={name}
      maxLength={30}
      autoComplete='off'
      disabled={disabled}
      placeholder={placeholder}
      value={value}
      onKeyUp={onKeyUp}
      onChange={onChange}
    />
  </div>
)

export default PhoneNumberInput
