import Link from 'next/link'
import { Collapse } from 'antd'
import { useRouter } from 'next/router'
import { ReactElement } from 'react'
import { signOut, getSession } from 'next-auth/react'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import Loader from '@/components/reusables/RotatingLoader'
import Toast from '@/components/reusables/Toast'
import useSaveClient from '@/controllers/clients/useSaveClient'
import formatFullName from '@/controllers/clients/formatFullName'
import SectionHeader from '@/components/reusables/SectionHeader'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import scss from './styles/Clients.module.scss'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const ViewClient_V: NextPageWithLayout = () => {
    const {
      client,
      status,
      isLoading,
      successTitle,
      toastType,

      clearSuccessMessage,
    } = useSaveClient()
    const { message, loader } = status
    const isIndividual = client.clientObj.classification === 'INDIVIDUAL'
    const router = useRouter()

    const handleBack = () => {
        router.push('/bookkeeper/clients')
    }

    return (
      <div>
        <Toast
          show={!!message}
          type={toastType}
          title={successTitle || 'Success'}
          description={typeof message === 'string' ? message : ''}
          durationMs={5000}
          onClose={clearSuccessMessage}
        />

        <PageHeader
          eyebrow={['Clients', 'View']}
          title={client.clientObj.registered_name || formatFullName(client.clientObj.first_name, client.clientObj.last_name) || 'Client'}
          description='Review this client&apos;s representative, taxpayer, and address information.'
        />

        <div className={wizardScss.wizard}>
          {(loader || isLoading) && <Loader scss={scss} position='absolute' />}

          <div className={wizardScss.summaryCard}>
            <Collapse
              ghost
              defaultActiveKey={['representative']}
              expandIconPosition='end'
              items={[
                {
                  key: 'representative',
                  label: (
                    <div className={wizardScss.summaryHeader}>
                      <span className={wizardScss.summaryIcon}>1</span>
                      <strong>Representative Details</strong>
                    </div>
                  ),
                  children: (
                    <>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={4} label='First Name'>
                          <input type='text' readOnly disabled value={client.clientObj.representative_first_name} />
                        </WizardField>
                        <WizardField span={4} label='Middle Name'>
                          <input type='text' readOnly disabled value={client.clientObj.representative_middle_name} />
                        </WizardField>
                        <WizardField span={4} label='Last Name'>
                          <input type='text' readOnly disabled value={client.clientObj.representative_last_name} />
                        </WizardField>
                      </div>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='Phone Number'>
                          <input type='text' readOnly disabled value={client.clientObj.representative_phone} />
                        </WizardField>
                        <WizardField span={6} label='Email'>
                          <input type='text' readOnly disabled value={client.clientObj.representative_email} />
                        </WizardField>
                      </div>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <div className={wizardScss.summaryCard}>
            <Collapse
              ghost
              defaultActiveKey={['company']}
              expandIconPosition='end'
              items={[
                {
                  key: 'company',
                  label: (
                    <div className={wizardScss.summaryHeader}>
                      <span className={wizardScss.summaryIcon}>2</span>
                      <strong>Company Details</strong>
                    </div>
                  ),
                  children: (
                    <>
                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={6} label='Taxpayer Classification'>
                        <input type='text' readOnly disabled style={{ textTransform: 'capitalize' }} value={client.clientObj.classification?.toLowerCase()} />
                      </WizardField>
                      <WizardField span={6} label='TIN No.'>
                        <input type='text' readOnly disabled value={client.clientObj.tin} />
                      </WizardField>
                    </div>
                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={4} label='RDO Code'>
                        <input type='text' readOnly disabled value={client.clientObj.rdo_code} />
                      </WizardField>
                      <WizardField span={4} label='Accounting Period'>
                        <input type='text' readOnly disabled style={{ textTransform: 'capitalize' }} value={client.clientObj.period?.toLowerCase()} />
                      </WizardField>
                      <WizardField span={4} label='Fiscal Month End'>
                        <input type='text' readOnly disabled value={client.clientObj.month_end} />
                      </WizardField>
                    </div>

                    <div className={wizardScss.fieldGrid}>
                      {!isIndividual ? (
                        <WizardField span={12} label='Registered Name'>
                          <input type='text' readOnly disabled value={client.clientObj.registered_name} />
                        </WizardField>
                      ) : (
                        <>
                          <WizardField span={4} label="Taxpayer's First Name">
                            <input type='text' readOnly disabled value={client.clientObj.first_name} />
                          </WizardField>
                          <WizardField span={4} label="Taxpayer's Middle Name">
                            <input type='text' readOnly disabled value={client.clientObj.middle_name} />
                          </WizardField>
                          <WizardField span={4} label="Taxpayer's Last Name">
                            <input type='text' readOnly disabled value={client.clientObj.last_name} />
                          </WizardField>
                        </>
                      )}
                    </div>

                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={12} label='Trade Name'>
                        <input type='text' readOnly disabled value={client.clientObj.trade_name} />
                      </WizardField>
                    </div>

                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={6} label='Corporate Email'>
                        <input type='text' readOnly disabled value={client.clientObj.email} />
                      </WizardField>
                      <WizardField span={6} label='Line of Business / Occupation'>
                        <input type='text' readOnly disabled value={client.clientObj.business_nature} />
                      </WizardField>
                    </div>

                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={12} label='Company Description'>
                        <input type='text' readOnly disabled value={client.clientObj.description} />
                      </WizardField>
                    </div>

                    <hr className={wizardScss.divider} />

                    <SectionHeader title='Address Details' />
                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={4} label='Sub-street / Unit'>
                        <input type='text' readOnly disabled value={client.clientObj.substreet} />
                      </WizardField>
                      <WizardField span={4} label='Street'>
                        <input type='text' readOnly disabled value={client.clientObj.street} />
                      </WizardField>
                      <WizardField span={4} label='Barangay'>
                        <input type='text' readOnly disabled value={client.clientObj.barangay} />
                      </WizardField>
                    </div>
                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={4} label='City / Municipality'>
                        <input type='text' readOnly disabled value={client.clientObj.city_municipality} />
                      </WizardField>
                      <WizardField span={4} label='Province'>
                        <input type='text' readOnly disabled value={client.clientObj.province} />
                      </WizardField>
                      <WizardField span={4} label='Postal Code'>
                        <input type='text' readOnly disabled value={client.clientObj.postal_code} />
                      </WizardField>
                    </div>
                    <div className={wizardScss.fieldGrid}>
                      <WizardField span={6} label='First Address'>
                        <input type='text' readOnly disabled value={client.clientObj.first_address} />
                      </WizardField>
                      <WizardField span={6} label='Second Address'>
                        <input type='text' readOnly disabled value={client.clientObj.second_address} />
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
            <Link href={`/bookkeeper/clients/${client.clientObj.id}/edit`} className={wizardScss.navBtn + ' ' + wizardScss.primary}>
              Edit Details
            </Link>
          </div>
        </div>
      </div>
    )
}

ViewClient_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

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

export default ViewClient_V
