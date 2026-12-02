import { useRouter } from 'next/router'
import { ChangeEvent, ReactElement, SyntheticEvent, useRef, useState } from 'react'
import SearchDropdown from '@/components/reusables/SearchDropdown'
import scss from './../styles/Customers.module.scss'
import { signOut, getSession } from 'next-auth/react'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import Loader from '@/components/reusables/RotatingLoader'
import PhoneNumberInput from '@/components/reusables/PhoneNumberInput'
import SectionHeader from '@/components/reusables/SectionHeader'
import Toast from '@/components/reusables/Toast'
import ConfirmLeaveModal from '@/components/reusables/ConfirmLeaveModal'
import useSaveCustomer from '@/controllers/customers/useSaveCustomer'
import useQueryLocations from '@/controllers/locations/api/queries'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import WizardNav from '@/components/pages/bookkeeper/sales/wizard/WizardNav'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import type { NextPageWithLayout } from '@/pages/_app'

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

const EditCustomer_V: NextPageWithLayout = () => {
  const {
    customer,
    status,
    isLoading,

    handleBlur,
    handleChange,
    handleUpdateSubmit,
    submitError,
    clearSubmitError,
    handleSelectProvince,
    handleSelectCityMunicipality,
    handleSelectBarangay,
  } = useSaveCustomer()

  const { getProvinces, getCities, getBarangays } = useQueryLocations()
  const { data: provinces, isLoading: provincesLoading } = getProvinces()
  const { data: cities, isLoading: citiesLoading } = getCities(customer.customerObj.province_code || '')
  const { data: barangays, isLoading: barangaysLoading } = getBarangays(customer.customerObj.city_municipality_code || '')
  const { loader } = status
  const isIndividual = customer.customerObj.classification === 'INDIVIDUAL'
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const router = useRouter()
  const rootRef = useRef<HTMLDivElement>(null)

  const handleFormSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    scrollToTop(rootRef.current)
    handleUpdateSubmit(e)
  }

  const composedFirstAddress = [customer.customerObj.substreet, customer.customerObj.street, customer.customerObj.barangay]
    .filter(Boolean).join(', ')
  const composedSecondAddress = [customer.customerObj.city_municipality, customer.customerObj.province]
    .filter(Boolean).join(', ')
  const previewFirstAddress = composedFirstAddress || customer.customerObj.first_address
  const previewSecondAddress = composedSecondAddress || customer.customerObj.second_address

  // Go back wherever the user came from; direct loads with no history fall back to View.
  const handleConfirmLeave = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push(`/bookkeeper/users/customers/${customer.customerObj.id}`)
    }
  }

  return (
    <div ref={rootRef}>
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

      <PageHeader
        eyebrow={['Users', 'Customers', 'Edit']}
        title='Edit Customer'
        description='Update this customer&apos;s taxpayer and address information.'
      />

      <form onSubmit={handleFormSubmit} className={wizardScss.wizard}>
        {(loader || isLoading) && <Loader scss={scss} position='absolute' />}

        <div className={wizardScss.panel}>
          <SectionHeader title='Customer Details' />
          <div className={wizardScss.fieldGrid}>
            <WizardField span={6} label='Taxpayer Classification' htmlFor='classification' required err={customer.customerErr.classification as string}>
              <SearchDropdown
                value={customer.customerObj.classification}
                err={customer.customerErr.classification as string}
                placeholder='Select Classification'
                showSearch={false}
                options={[
                  { value: 'INDIVIDUAL', label: 'Individual' },
                  { value: 'NON-INDIVIDUAL', label: 'Non-Individual' },
                ]}
                onSelect={(value) => handleChange({ target: { name: 'classification', value } } as ChangeEvent<HTMLSelectElement>)}
              />
            </WizardField>
            <WizardField span={6} label='TIN No.' htmlFor='tin' required err={customer.customerErr.tin as string}>
              <input
                id='tin'
                type='text'
                name='tin'
                maxLength={11}
                autoComplete='off'
                onKeyUp={handleBlur}
                onChange={handleChange}
                placeholder='000-000-000'
                value={customer.customerObj.tin}
              />
            </WizardField>
          </div>

          <div className={wizardScss.fieldGrid}>
            {!isIndividual ? (
              <WizardField span={12} label='Registered Name' htmlFor='registered_name' required err={customer.customerErr.registered_name as string}>
                <input
                  id='registered_name'
                  type='text'
                  name='registered_name'
                  maxLength={100}
                  autoComplete='off'
                  placeholder='Enter registered business name'
                  value={customer.customerObj.registered_name}
                  onKeyUp={handleBlur}
                  onChange={handleChange}
                />
              </WizardField>
            ) : (
              <>
                <WizardField span={4} label='First Name' htmlFor='first_name' required err={customer.customerErr.first_name as string}>
                  <input
                    id='first_name'
                    type='text'
                    name='first_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter first name'
                    value={customer.customerObj.first_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
                <WizardField span={4} label='Middle Name' htmlFor='middle_name' err={customer.customerErr.middle_name as string}>
                  <input
                    type='text'
                    id='middle_name'
                    name='middle_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter middle name'
                    value={customer.customerObj.middle_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
                <WizardField span={4} label='Last Name' htmlFor='last_name' required err={customer.customerErr.last_name as string}>
                  <input
                    id='last_name'
                    type='text'
                    name='last_name'
                    maxLength={20}
                    autoComplete='off'
                    placeholder='Enter last name'
                    value={customer.customerObj.last_name}
                    onKeyUp={handleBlur}
                    onChange={handleChange}
                  />
                </WizardField>
              </>
            )}
          </div>

          <div className={wizardScss.fieldGrid}>
            <WizardField span={12} label='Trade Name' htmlFor='trade_name' err={customer.customerErr.trade_name as string}>
              <input
                id='trade_name'
                type='text'
                name='trade_name'
                maxLength={100}
                autoComplete='off'
                placeholder='Enter trade name'
                value={customer.customerObj.trade_name}
                onKeyUp={handleBlur}
                onChange={handleChange}
              />
            </WizardField>
          </div>

          <div className={wizardScss.fieldGrid}>
            <WizardField span={6} label='Phone Number' htmlFor='phone_number' err={customer.customerErr.phone_number as string}>
              <PhoneNumberInput
                id='phone_number'
                name='phone_number'
                placeholder='926-123-4567'
                onKeyUp={handleBlur}
                onChange={handleChange}
                value={customer.customerObj.phone_number}
              />
            </WizardField>
            <WizardField span={6} label='Email' htmlFor='email' err={customer.customerErr.email as string}>
              <input
                type='text'
                maxLength={50}
                autoComplete='off'
                id='email'
                name='email'
                placeholder='Enter email address'
                onKeyUp={handleBlur}
                onChange={handleChange}
                value={customer.customerObj.email}
              />
            </WizardField>
          </div>

          <hr className={wizardScss.divider} />

          <SectionHeader title='Address Details' />
          <div className={wizardScss.fieldGrid}>
            <WizardField span={4} label='Sub-street / Unit' htmlFor='substreet' err={customer.customerErr.substreet as string}>
              <input
                type='text'
                maxLength={100}
                autoComplete='off'
                id='substreet'
                name='substreet'
                onKeyUp={handleBlur}
                onChange={handleChange}
                placeholder='Enter unit, building, or lot number'
                value={customer.customerObj.substreet}
              />
            </WizardField>
            <WizardField span={4} label='Street' htmlFor='street' required err={customer.customerErr.street as string}>
              <input
                type='text'
                maxLength={100}
                autoComplete='off'
                id='street'
                name='street'
                onKeyUp={handleBlur}
                onChange={handleChange}
                placeholder='Enter street name'
                value={customer.customerObj.street}
              />
            </WizardField>
            <WizardField span={4} label='Barangay' htmlFor='barangay' required err={customer.customerErr.barangay as string}>
              <SearchDropdown
                value={customer.customerObj.barangay_code || ''}
                err={customer.customerErr.barangay as string}
                placeholder='Search by Barangay'
                emptyLabel='No barangay found.'
                loading={barangaysLoading}
                disabled={!customer.customerObj.city_municipality_code}
                onSelect={(value, option) => handleSelectBarangay(value, option.label)}
                options={(barangays ?? []).map(b => ({ value: b.code, label: b.name }))}
              />
            </WizardField>
          </div>

          <div className={wizardScss.fieldGrid}>
            <WizardField span={4} label='City / Municipality' htmlFor='city_municipality' required err={customer.customerErr.city_municipality as string}>
              <SearchDropdown
                value={customer.customerObj.city_municipality_code || ''}
                err={customer.customerErr.city_municipality as string}
                placeholder='Search by City or Municipality'
                emptyLabel='No city/municipality found.'
                loading={citiesLoading}
                disabled={!customer.customerObj.province_code}
                onSelect={(value, option) => handleSelectCityMunicipality(value, option.label)}
                options={(cities ?? []).map(c => ({ value: c.code, label: c.name }))}
              />
            </WizardField>
            <WizardField span={4} label='Province' htmlFor='province' required err={customer.customerErr.province as string}>
              <SearchDropdown
                value={customer.customerObj.province_code || ''}
                err={customer.customerErr.province as string}
                placeholder='Search by Province'
                emptyLabel='No province found.'
                loading={provincesLoading}
                onSelect={(value, option) => handleSelectProvince(value, option.label)}
                options={(provinces ?? []).map(p => ({ value: p.code, label: p.name }))}
              />
            </WizardField>
            <WizardField span={4} label='Postal Code' htmlFor='postal_code' err={customer.customerErr.postal_code as string}>
              <input
                type='text'
                maxLength={10}
                id='postal_code'
                autoComplete='off'
                name='postal_code'
                placeholder='Enter postal code'
                onKeyUp={handleBlur}
                onChange={handleChange}
                value={customer.customerObj.postal_code}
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

        <WizardNav
          isFirstStep={false}
          isLastStep={true}
          submitLabel={loader ? 'Saving…' : 'Save Changes'}
          submitDisabled={loader}
          backDisabled={loader}
          backLabel='← Back'
          onBack={() => setShowLeaveConfirm(true)}
          onNext={() => {}}
        />
      </form>
    </div>
  )
}

EditCustomer_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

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

export default EditCustomer_V
