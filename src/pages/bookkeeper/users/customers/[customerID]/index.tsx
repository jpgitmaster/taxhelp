import Link from 'next/link'
import { Collapse } from 'antd'
import { useRouter } from 'next/router'
import { ReactElement } from 'react'
import { signOut, getSession } from 'next-auth/react'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import Loader from '@/components/reusables/RotatingLoader'
import Toast from '@/components/reusables/Toast'
import useSaveCustomer from '@/controllers/customers/useSaveCustomer'
import SectionHeader from '@/components/reusables/SectionHeader'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import scss from './../styles/Customers.module.scss'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const ViewCustomer_V: NextPageWithLayout = () => {
    const {
      customer,
      status,
      isLoading,
      successTitle,

      clearSuccessMessage,
    } = useSaveCustomer()
    const { message, loader } = status
    const isIndividual = customer.customerObj.classification === 'INDIVIDUAL'
    const router = useRouter()

    const handleBack = () => {
        router.push('/bookkeeper/users/customers')
    }

    return (
      <div>
        <Toast
          show={!!message}
          type='success'
          title={successTitle || 'Success'}
          description={typeof message === 'string' ? message : ''}
          durationMs={5000}
          onClose={clearSuccessMessage}
        />

        <PageHeader
          eyebrow={['Users', 'Customers', 'View']}
          title={customer.customerObj.registered_name || [customer.customerObj.first_name, customer.customerObj.last_name].filter(Boolean).join(' ') || 'Customer'}
          description='Review this customer&apos;s taxpayer and address information.'
        />

        <div className={wizardScss.wizard}>
          {(loader || isLoading) && <Loader scss={scss} position='absolute' />}

          <div className={wizardScss.summaryCard}>
            <Collapse
              ghost
              defaultActiveKey={['customer']}
              expandIconPosition='end'
              items={[
                {
                  key: 'customer',
                  label: (
                    <div className={wizardScss.summaryHeader}>
                      <span className={wizardScss.summaryIcon}>1</span>
                      <strong>Customer Details</strong>
                    </div>
                  ),
                  children: (
                    <>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='Taxpayer Classification'>
                          <input type='text' readOnly disabled style={{ textTransform: 'capitalize' }} value={customer.customerObj.classification?.toLowerCase()} />
                        </WizardField>
                        <WizardField span={6} label='TIN No.'>
                          <input type='text' readOnly disabled value={customer.customerObj.tin} />
                        </WizardField>
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        {!isIndividual ? (
                          <WizardField span={12} label='Registered Name'>
                            <input type='text' readOnly disabled value={customer.customerObj.registered_name} />
                          </WizardField>
                        ) : (
                          <>
                            <WizardField span={4} label='First Name'>
                              <input type='text' readOnly disabled value={customer.customerObj.first_name} />
                            </WizardField>
                            <WizardField span={4} label='Middle Name'>
                              <input type='text' readOnly disabled value={customer.customerObj.middle_name} />
                            </WizardField>
                            <WizardField span={4} label='Last Name'>
                              <input type='text' readOnly disabled value={customer.customerObj.last_name} />
                            </WizardField>
                          </>
                        )}
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={12} label='Trade Name'>
                          <input type='text' readOnly disabled value={customer.customerObj.trade_name} />
                        </WizardField>
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='Phone Number'>
                          <input type='text' readOnly disabled value={customer.customerObj.phone_number} />
                        </WizardField>
                        <WizardField span={6} label='Email'>
                          <input type='text' readOnly disabled value={customer.customerObj.email} />
                        </WizardField>
                      </div>

                      <hr className={wizardScss.divider} />

                      <SectionHeader title='Address Details' />
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={4} label='Sub-street / Unit'>
                          <input type='text' readOnly disabled value={customer.customerObj.substreet} />
                        </WizardField>
                        <WizardField span={4} label='Street'>
                          <input type='text' readOnly disabled value={customer.customerObj.street} />
                        </WizardField>
                        <WizardField span={4} label='Barangay'>
                          <input type='text' readOnly disabled value={customer.customerObj.barangay} />
                        </WizardField>
                      </div>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={4} label='City / Municipality'>
                          <input type='text' readOnly disabled value={customer.customerObj.city_municipality} />
                        </WizardField>
                        <WizardField span={4} label='Province'>
                          <input type='text' readOnly disabled value={customer.customerObj.province} />
                        </WizardField>
                        <WizardField span={4} label='Postal Code'>
                          <input type='text' readOnly disabled value={customer.customerObj.postal_code} />
                        </WizardField>
                      </div>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='First Address'>
                          <input type='text' readOnly disabled value={customer.customerObj.first_address} />
                        </WizardField>
                        <WizardField span={6} label='Second Address'>
                          <input type='text' readOnly disabled value={customer.customerObj.second_address} />
                        </WizardField>
                      </div>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <div className={wizardScss.navRow}>
            <button type='button' className={wizardScss.navBtn + ' ' + wizardScss.secondary} onClick={handleBack}>
              ← Back
            </button>
            <Link href={`/bookkeeper/users/customers/${customer.customerObj.id}/edit`} className={wizardScss.navBtn + ' ' + wizardScss.primary}>
              Edit Details
            </Link>
          </div>
        </div>
      </div>
    )
}

ViewCustomer_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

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

export default ViewCustomer_V
