import Image from 'next/image'
import LandingModal from '@/components/pages/landing/landing_modal'
import scss from './styles/LoadingModal.module.scss'

interface PropsDefinition {
  open: boolean
  title?: string
  subtitle?: string
  footerText?: string
}

const LoadingModal = ({
  open,
  title = 'Loading',
  subtitle = 'Please wait while we process this for you.',
  footerText = 'This usually takes a few seconds...',
}: PropsDefinition) => (
  <LandingModal open={open} width={420} closable={false} onCancel={() => {}}>
    <div className={scss.loadingModal}>
      <h2 className={scss.title}>{title}</h2>

      <div className={scss.logoLoader}>
        <span className={scss.logoLoaderRing} />
        <Image src='/images/favicon.png' alt='' width={40} height={40} unoptimized={true} className={scss.logoLoaderMark} />
      </div>

      <p className={scss.subtitle}>{subtitle}</p>

      <div className={scss.progress}>
        <div className={scss.bar} />
      </div>

      <p className={scss.footerText}>{footerText}</p>
    </div>
  </LandingModal>
)

export default LoadingModal
