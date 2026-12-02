import { Collapse } from 'antd'
import { useRouter } from 'next/router'
import { ChangeEvent, ReactElement, SyntheticEvent, useRef, useState } from 'react'
import RDO_CODES from '@/controllers/clients/data/rdoCodes'
import SearchDropdown from '@/components/reusables/SearchDropdown'
import scss from './styles/Clients.module.scss'
import { signOut, getSession } from 'next-auth/react'
import useWizard from '@/controllers/wizard/useWizard'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import Loader from '@/components/reusables/RotatingLoader'
import ProComponent from '@/components/reusables/ProComponent'
import PhoneNumberInput from '@/components/reusables/PhoneNumberInput'
import SectionHeader from '@/components/reusables/SectionHeader'
import Toast from '@/components/reusables/Toast'
import ConfirmLeaveModal from '@/components/reusables/ConfirmLeaveModal'
import useSaveClient from '@/controllers/clients/useSaveClient'
import formatFullName from '@/controllers/clients/formatFullName'
import useQueryLocations from '@/controllers/locations/api/queries'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import WizardNav from '@/components/pages/bookkeeper/sales/wizard/WizardNav'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import WizardSteps, { WizardStepDefinition } from '@/components/pages/bookkeeper/sales/wizard/WizardSteps'
import type { NextPageWithLayout } from '@/pages/_app'

type Plan = 'basic' | 'pro' | 'enterprise';

const scrollToTop = (el: HTMLElement | null) => {
  let node: HTMLElement | null = el
  while (node) {
    const style = window.getComputedStyle(node)
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) {
      node.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    node = node.parentElement
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const WIZARD_STEPS: WizardStepDefinition[] = [
  { key: 1, title: 'Step 1', subtitle: 'Representative Details' },
  { key: 2, title: 'Step 2', subtitle: 'Company Details' },
]

const AddCustomer_V: NextPageWithLayout = () => {
  const {
    user,
    client,
    status,
    clients,

    handleBlur,
    handleChange,
    handleSubmit,
    validateStep,
    setClient,
    submitError,
    clearSubmitError,
    handleSelectRdoCode,
    handleSelectProvince,
    handleSelectCityMunicipality,
    handleSelectBarangay,
  } = useSaveClient()

  const { getProvinces, getCities, getBarangays } = useQueryLocations()
  const { data: provinces, isLoading: provincesLoading } = getProvinces()
  const { data: cities, isLoading: citiesLoading } = getCities(client.clientObj.province_code || '')
  const { data: barangays, isLoading: barangaysLoading } = getBarangays(client.clientObj.city_municipality_code || '')
  const { loader } = status
  const isReady = !!user && !!clients
  const plan = user?.subscription?.plan as Plan;
  const clientCount = clients?.length ?? 0;
  const limits: Record<Plan, number> = {
    basic: 3,
    pro: 10,
    enterprise: Infinity,
  };
  const featureType =
    plan === 'basic'
      ? 'Pro'
      : plan === 'pro'
      ? 'Enterprise'
      : 'Pro';
  const hasPermission = clientCount < limits[plan];
  const isIndividual = client.clientObj.classification === 'INDIVIDUAL'

  const composedFirstAddress = [client.clientObj.substreet, client.clientObj.street, client.clientObj.barangay]
    .filter(Boolean).join(', ')
  const composedSecondAddress = [client.clientObj.city_municipality, client.clientObj.province]
    .filter(Boolean).join(', ')
  const previewFirstAddress = composedFirstAddress || client.clientObj.first_address
  const previewSecondAddress = composedSecondAddress || client.clientObj.second_address

  const isStepOneComplete = !!(
    client.clientObj.representative_first_name &&
    client.clientObj.representative_last_name &&
    client.clientObj.representative_email &&
    client.clientObj.representative_phone
  )
  const isStepTwoComplete = !!(
    client.clientObj.tin &&
    client.clientObj.rdo_code &&
    client.clientObj.classification &&
    client.clientObj.period &&
    client.clientObj.month_end &&
    client.clientObj.email &&
    client.clientObj.street &&
    client.clientObj.barangay &&
    client.clientObj.city_municipality &&
    client.clientObj.province &&
    (isIndividual
      ? client.clientObj.first_name && client.clientObj.last_name
      : client.clientObj.registered_name && client.clientObj.trade_name)
  )

  const { step, goNext, goBack, goToStep, isFirstStep, isLastStep } = useWizard({
    totalSteps: WIZARD_STEPS.length,
    validateStep,
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)

  const handleContinue = () => {
    scrollToTop(rootRef.current)
    if (!validateStep(step)) return
    setClient(prev => ({ ...prev, clientErr: {} }))
    goNext()
  }

  const handleBack = () => {
    if (isFirstStep) {
      setShowLeaveConfirm(true)
      return
    }
    scrollToTop(rootRef.current)
    setClient(prev => ({ ...prev, clientErr: {} }))
    goBack()
  }

  const handleConfirmLeave = () => {
    router.push('/bookkeeper/clients')
  }

  const handleStepClick = (target: number) => {
    scrollToTop(rootRef.current)
    setClient(prev => ({ ...prev, clientErr: {} }))
    goToStep(target)
  }

  const handleFormSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    scrollToTop(rootRef.current)
    handleSubmit(e)
  }

  return (
    <div ref={rootRef} className={scss.formPageGradient}>
      <ConfirmLeaveModal
        open={showLeaveConfirm}
        onConfirm={handleConfirmLeave}
        onCancel={() => setShowLeaveConfirm(false)}
      />

      <Toast
        show={!!submitError}
        type='error'
        title={submitError?.title || 'Something went wrong'}
        description={submitError?.message || ''}
        onClose={clearSubmitError}
      />

      <div className={scss.formHero}>
        <PageHeader
          eyebrow={['Clients']}
          title='Create Client'
          description='Register a new business client across two quick steps.'
        />
      </div>

      <ProComponent loading={isReady} hasPermission={hasPermission} featureType={featureType}>
        <form onSubmit={handleFormSubmit} className={wizardScss.wizard}>
          { loader && <Loader scss={scss} position='absolute' />}

          <WizardSteps
            steps={WIZARD_STEPS}
            current={step}
            completedSteps={[isStepOneComplete, isStepTwoComplete]}
            onStepClick={handleStepClick}
          />

          {step === 1 && (
            <div className={wizardScss.panel}>
              <SectionHeader title='Representative Details' />
              <div className={wizardScss.fieldGrid}>
                <WizardField span={4} label='First Name' htmlFor='representative_first_name' required err={client.clientErr.representative_first_name as string}>
                  <input
                    id='representative_first_name'
                    type='text'
                    name='representative_first_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter first name'
                    value={client.clientObj.representative_first_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
                <WizardField span={4} label='Middle Name' htmlFor='representative_middle_name' err={client.clientErr.representative_middle_name as string}>
                  <input
                    type='text'
                    id='representative_middle_name'
                    name='representative_middle_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter middle name'
                    value={client.clientObj.representative_middle_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
                <WizardField span={4} label='Last Name' htmlFor='representative_last_name' required err={client.clientErr.representative_last_name as string}>
                  <input
                    id='representative_last_name'
                    type='text'
                    name='representative_last_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter last name'
                    value={client.clientObj.representative_last_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </div>
              <div className={wizardScss.fieldGrid}>
                <WizardField span={6} label='Phone Number' htmlFor='representative_phone' required err={client.clientErr.representative_phone as string}>
                  <PhoneNumberInput
                    id='representative_phone'
                    name='representative_phone'
                    placeholder='926-123-4567'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    value={client.clientObj.representative_phone}
                  />
                </WizardField>
                <WizardField span={6} label='Email' htmlFor='representative_email' required err={client.clientErr.representative_email as string}>
                  <input
                    type='text'
                    maxLength={50}
                    autoComplete='off'
                    id='representative_email'
                    name='representative_email'
                    placeholder='Enter email address'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    value={client.clientObj.representative_email}
                  />
                </WizardField>
              </div>
            </div>
          )}

          {step === 2 && (
            <>
              <div className={wizardScss.summaryCard}>
                <Collapse
                  ghost
                  expandIconPosition='end'
                  items={[
                    {
                      key: '1',
                      label: (
                        <div className={wizardScss.summaryHeader}>
                          <span className={wizardScss.summaryIcon}>1</span>
                          <div>
                            <strong>
                              {formatFullName(client.clientObj.representative_first_name, client.clientObj.representative_last_name) || 'Representative'}
                            </strong>
                            <small>Phone: {client.clientObj.representative_phone || '—'} · Email: {client.clientObj.representative_email || '—'}</small>
                          </div>
                        </div>
                      ),
                      children: (
                        <div className={wizardScss.summaryList}>
                          <div className={wizardScss.summaryRow}><small>First Name</small><span>{client.clientObj.representative_first_name || '—'}</span></div>
                          <div className={wizardScss.summaryRow}><small>Middle Name</small><span>{client.clientObj.representative_middle_name || '—'}</span></div>
                          <div className={wizardScss.summaryRow}><small>Last Name</small><span>{client.clientObj.representative_last_name || '—'}</span></div>
                          <div className={wizardScss.summaryRow}><small>Email</small><span>{client.clientObj.representative_email || '—'}</span></div>
                          <div className={wizardScss.summaryRow}><small>Phone</small><span>{client.clientObj.representative_phone || '—'}</span></div>
                        </div>
                      ),
                    },
                  ]}
                />
              </div>

            <div className={wizardScss.panel}>
              <SectionHeader title='Taxpayer Details' />
              <div className={wizardScss.fieldGrid}>
                <WizardField span={6} label='Taxpayer Classification' htmlFor='classification' required err={client.clientErr.classification as string}>
                  <SearchDropdown
                    value={client.clientObj.classification}
                    err={client.clientErr.classification as string}
                    placeholder='Select Classification'
                    showSearch={false}
                    options={[
                      { value: 'INDIVIDUAL', label: 'Individual' },
                      { value: 'NON-INDIVIDUAL', label: 'Non-Individual' },
                    ]}
                    onSelect={(value) => handleChange({ target: { name: 'classification', value } } as ChangeEvent<HTMLSelectElement>)}
                  />
                </WizardField>
                <WizardField span={6} label='TIN No.' htmlFor='tin' required err={client.clientErr.tin as string}>
                  <input
                    id='tin'
                    type='text'
                    name='tin'
                    maxLength={30}
                    autoComplete='off'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    placeholder='000-000-000'
                    value={client.clientObj.tin}
                  />
                </WizardField>
              </div>
              <div className={wizardScss.fieldGrid}>
                <WizardField span={4} label='RDO Code' htmlFor='rdo_code' required err={client.clientErr.rdo_code as string}>
                  <SearchDropdown
                    value={client.clientObj.rdo_code}
                    err={client.clientErr.rdo_code as string}
                    placeholder='Search by RDO Code'
                    emptyLabel='No RDO code found.'
                    onSelect={handleSelectRdoCode}
                    options={RDO_CODES.map(rdo => ({ value: rdo.code, label: rdo.code, sublabel: rdo.label }))}
                  />
                </WizardField>
                <WizardField span={4} label='Accounting Period' htmlFor='period' required err={client.clientErr.period as string}>
                  <SearchDropdown
                    value={client.clientObj.period}
                    err={client.clientErr.period as string}
                    placeholder='Select Period'
                    showSearch={false}
                    options={[
                      { value: 'CALENDAR', label: 'Calendar' },
                      { value: 'FISCAL', label: 'Fiscal' },
                    ]}
                    onSelect={(value) => handleChange({ target: { name: 'period', value } } as ChangeEvent<HTMLSelectElement>)}
                  />
                </WizardField>
                <WizardField span={4} label='Fiscal Month End' htmlFor='month_end' required err={client.clientErr.month_end as string}>
                  <input
                    id='month_end'
                    type='text'
                    name='month_end'
                    maxLength={2}
                    autoComplete='off'
                    value={client.clientObj.month_end}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </div>

              <div className={wizardScss.fieldGrid}>
                {!isIndividual ? (
                  <WizardField span={12} label='Registered Name' htmlFor='registered_name' required err={client.clientErr.registered_name as string}>
                    <input
                      id='registered_name'
                      type='text'
                      name='registered_name'
                      maxLength={100}
                      autoComplete='off'
                      placeholder='Enter registered business name'
                      value={client.clientObj.registered_name}
                      onKeyUp={handleBlur}
                      onChange={handleChange}
                    />
                  </WizardField>
                ) : (
                  <>
                    <WizardField span={4} label="Taxpayer's First Name" htmlFor='first_name' required err={client.clientErr.first_name as string}>
                      <input
                        id='first_name'
                        type='text'
                        name='first_name'
                        maxLength={20}
                        autoComplete='off'
                        placeholder='Enter first name'
                        value={client.clientObj.first_name}
                        onKeyUp={handleBlur}
                        onChange={handleChange}
                      />
                    </WizardField>
                    <WizardField span={4} label="Taxpayer's Middle Name" htmlFor='middle_name' err={client.clientErr.middle_name as string}>
                      <input
                        type='text'
                        id='middle_name'
                        name='middle_name'
                        maxLength={20}
                        autoComplete='off'
                        placeholder='Enter middle name'
                        value={client.clientObj.middle_name}
                        onKeyUp={handleBlur}
                        onChange={handleChange}
                      />
                    </WizardField>
                    <WizardField span={4} label="Taxpayer's Last Name" htmlFor='last_name' required err={client.clientErr.last_name as string}>
                      <input
                        id='last_name'
                        type='text'
                        name='last_name'
                        maxLength={20}
                        autoComplete='off'
                        placeholder='Enter last name'
                        value={client.clientObj.last_name}
                        onKeyUp={handleBlur}
                        onChange={handleChange}
                      />
                    </WizardField>
                  </>
                )}
              </div>

              <div className={wizardScss.fieldGrid}>
                <WizardField span={12} label='Trade Name' htmlFor='trade_name' required={!isIndividual} err={client.clientErr.trade_name as string}>
                  <input
                    id='trade_name'
                    type='text'
                    name='trade_name'
                    maxLength={100}
                    autoComplete='off'
                    placeholder='Enter trade name'
                    value={client.clientObj.trade_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </div>

              <div className={wizardScss.fieldGrid}>
                <WizardField span={6} label='Corporate Email' htmlFor='email' required err={client.clientErr.email as string}>
                  <input
                    type='text'
                    maxLength={50}
                    autoComplete='off'
                    id='email'
                    name='email'
                    placeholder='Enter email address'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    value={client.clientObj.email}
                  />
                </WizardField>
                <WizardField span={6} label='Line of Business / Occupation' htmlFor='business_nature' err={client.clientErr.business_nature as string}>
                  <input
                    id='business_nature'
                    type='text'
                    name='business_nature'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='e.g., Manufacturing, Real Estate, Financial Services'
                    value={client.clientObj.business_nature}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </div>

              <div className={wizardScss.fieldGrid}>
                <WizardField span={12} label='Company Description' htmlFor='description' err={client.clientErr.description as string}>
                  <textarea
                    id='description'
                    name='description'
                    rows={5}
                    maxLength={1000}
                    autoComplete='off'
                    className={wizardScss.textarea}
                    placeholder='Enter a short description'
                    value={client.clientObj.description}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </div>

              <hr className={wizardScss.divider} />

              <SectionHeader title='Address Details' />
              <div className={wizardScss.fieldGrid}>
                <WizardField span={4} label='Sub-street / Unit' htmlFor='substreet' err={client.clientErr.substreet as string}>
                  <input
                    type='text'
                    maxLength={100}
                    autoComplete='off'
                    id='substreet'
                    name='substreet'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    placeholder='Enter unit, building, or lot number'
                    value={client.clientObj.substreet}
                  />
                </WizardField>
                <WizardField span={4} label='Street' htmlFor='street' required err={client.clientErr.street as string}>
                  <input
                    type='text'
                    maxLength={100}
                    autoComplete='off'
                    id='street'
                    name='street'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    placeholder='Enter street name'
                    value={client.clientObj.street}
                  />
                </WizardField>
                <WizardField span={4} label='Barangay' htmlFor='barangay' required err={client.clientErr.barangay as string}>
                  <SearchDropdown
                    value={client.clientObj.barangay_code || ''}
                    err={client.clientErr.barangay as string}
                    placeholder='Search by Barangay'
                    emptyLabel='No barangay found.'
                    loading={barangaysLoading}
                    disabled={!client.clientObj.city_municipality_code}
                    onSelect={(value, option) => handleSelectBarangay(value, option.label)}
                    options={(barangays ?? []).map(b => ({ value: b.code, label: b.name }))}
                  />
                </WizardField>
              </div>

              <div className={wizardScss.fieldGrid}>
                <WizardField span={4} label='City / Municipality' htmlFor='city_municipality' required err={client.clientErr.city_municipality as string}>
                  <SearchDropdown
                    value={client.clientObj.city_municipality_code || ''}
                    err={client.clientErr.city_municipality as string}
                    placeholder='Search by City or Municipality'
                    emptyLabel='No city/municipality found.'
                    loading={citiesLoading}
                    disabled={!client.clientObj.province_code}
                    onSelect={(value, option) => handleSelectCityMunicipality(value, option.label)}
                    options={(cities ?? []).map(c => ({ value: c.code, label: c.name }))}
                  />
                </WizardField>
                <WizardField span={4} label='Province' htmlFor='province' required err={client.clientErr.province as string}>
                  <SearchDropdown
                    value={client.clientObj.province_code || ''}
                    err={client.clientErr.province as string}
                    placeholder='Search by Province'
                    emptyLabel='No province found.'
                    loading={provincesLoading}
                    onSelect={(value, option) => handleSelectProvince(value, option.label)}
                    options={(provinces ?? []).map(p => ({ value: p.code, label: p.name }))}
                  />
                </WizardField>
                <WizardField span={4} label='Postal Code' htmlFor='postal_code' err={client.clientErr.postal_code as string}>
                  <input
                    type='text'
                    maxLength={10}
                    id='postal_code'
                    autoComplete='off'
                    name='postal_code'
                    placeholder='Enter postal code'
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                    value={client.clientObj.postal_code}
                  />
                </WizardField>
              </div>

              <div className={wizardScss.fieldGrid}>
                <WizardField span={6} label='First Address'>
                  <input type='text' value={previewFirstAddress} readOnly disabled />
                </WizardField>
                <WizardField span={6} label='Second Address'>
                  <input type='text' value={previewSecondAddress} readOnly disabled />
                </WizardField>
              </div>
            </div>
            </>
          )}

          <WizardNav
            isFirstStep={false}
            isLastStep={isLastStep}
            submitLabel={loader ? 'Creating…' : 'Create Client'}
            submitDisabled={loader}
            backDisabled={loader}
            backLabel={isFirstStep ? '← Back' : '← Prev'}
            nextLabel='Next →'
            onBack={handleBack}
            onNext={handleContinue}
          />
        </form>
      </ProComponent>
    </div>
  )
}

AddCustomer_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

export const getServerSideProps: GetServerSideProps<PageProps> = async (context: GetServerSidePropsContext) => {
  const session = await getSession(context) as Session
  if (!session?.user) {
    signOut({ redirect: true, callbackUrl: '/' })
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  return {
    props: { session }
  }
}
export default AddCustomer_V;
