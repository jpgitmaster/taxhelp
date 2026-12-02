import Link from 'next/link'
import { Collapse } from 'antd'
import { useRouter } from 'next/router'
import { ReactElement } from 'react'
import { signOut, getSession } from 'next-auth/react'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import Loader from '@/components/reusables/RotatingLoader'
import Toast from '@/components/reusables/Toast'
import useSaveSupplier from '@/controllers/suppliers/useSaveSupplier'
import SectionHeader from '@/components/reusables/SectionHeader'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import scss from './../styles/Suppliers.module.scss'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const ViewSupplier_V: NextPageWithLayout = () => {
    const {
      supplier,
      status,
      isLoading,
      successTitle,

      clearSuccessMessage,
    } = useSaveSupplier()
    const { message, loader } = status
    const isIndividual = supplier.supplierObj.classification === 'INDIVIDUAL'
    const router = useRouter()

    const handleBack = () => {
        router.push('/bookkeeper/users/suppliers')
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
          eyebrow={['Users', 'Suppliers', 'View']}
          title={supplier.supplierObj.registered_name || [supplier.supplierObj.first_name, supplier.supplierObj.last_name].filter(Boolean).join(' ') || 'Supplier'}
          description='Review this supplier&apos;s taxpayer and address information.'
        />

        <div className={wizardScss.wizard}>
          {(loader || isLoading) && <Loader scss={scss} position='absolute' />}

          <div className={wizardScss.summaryCard}>
            <Collapse
              ghost
              defaultActiveKey={['supplier']}
              expandIconPosition='end'
              items={[
                {
                  key: 'supplier',
                  label: (
                    <div className={wizardScss.summaryHeader}>
                      <span className={wizardScss.summaryIcon}>1</span>
                      <strong>Supplier Details</strong>
                    </div>
                  ),
                  children: (
                    <>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='Taxpayer Classification'>
                          <input type='text' readOnly disabled style={{ textTransform: 'capitalize' }} value={supplier.supplierObj.classification?.toLowerCase()} />
                        </WizardField>
                        <WizardField span={6} label='TIN No.'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.tin} />
                        </WizardField>
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        {!isIndividual ? (
                          <WizardField span={12} label='Registered Name'>
                            <input type='text' readOnly disabled value={supplier.supplierObj.registered_name} />
                          </WizardField>
                        ) : (
                          <>
                            <WizardField span={4} label='First Name'>
                              <input type='text' readOnly disabled value={supplier.supplierObj.first_name} />
                            </WizardField>
                            <WizardField span={4} label='Middle Name'>
                              <input type='text' readOnly disabled value={supplier.supplierObj.middle_name} />
                            </WizardField>
                            <WizardField span={4} label='Last Name'>
                              <input type='text' readOnly disabled value={supplier.supplierObj.last_name} />
                            </WizardField>
                          </>
                        )}
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={12} label='Trade Name'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.trade_name} />
                        </WizardField>
                      </div>

                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='Phone Number'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.phone_number} />
                        </WizardField>
                        <WizardField span={6} label='Email'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.email} />
                        </WizardField>
                      </div>

                      <hr className={wizardScss.divider} />

                      <SectionHeader title='Address Details' />
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={4} label='Sub-street / Unit'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.substreet} />
                        </WizardField>
                        <WizardField span={4} label='Street'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.street} />
                        </WizardField>
                        <WizardField span={4} label='Barangay'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.barangay} />
                        </WizardField>
                      </div>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={4} label='City / Municipality'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.city_municipality} />
                        </WizardField>
                        <WizardField span={4} label='Province'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.province} />
                        </WizardField>
                        <WizardField span={4} label='Postal Code'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.postal_code} />
                        </WizardField>
                      </div>
                      <div className={wizardScss.fieldGrid}>
                        <WizardField span={6} label='First Address'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.first_address} />
                        </WizardField>
                        <WizardField span={6} label='Second Address'>
                          <input type='text' readOnly disabled value={supplier.supplierObj.second_address} />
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
            <Link href={`/bookkeeper/users/suppliers/${supplier.supplierObj.id}/edit`} className={wizardScss.navBtn + ' ' + wizardScss.primary}>
              Edit Details
            </Link>
          </div>
        </div>
      </div>
    )
}

ViewSupplier_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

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

export default ViewSupplier_V
