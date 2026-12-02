import scss from './styles/PageHeader.module.scss'

interface PropsDefinition {
  eyebrow?: string[]
  title: string
  description?: string
  // Light-on-dark variant for use inside colored/gradient banners.
  invert?: boolean
}

const PageHeader = ({ eyebrow, title, description, invert }: PropsDefinition) => (
  <div className={scss.pageHeader + (invert ? ' ' + scss.invert : '')}>
    {eyebrow && eyebrow.length > 0 && (
      <span className={scss.eyebrow}>{eyebrow.join(' · ')}</span>
    )}
    <h1 className={scss.title}>{title}</h1>
    {description && <p className={scss.description}>{description}</p>}
  </div>
)

export default PageHeader
