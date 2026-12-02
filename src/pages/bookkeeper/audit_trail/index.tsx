import dayjs from 'dayjs'
import Image from 'next/image'
import { Select } from 'antd'
import { ReactElement } from 'react'
import scss from './styles/AuditTrail.module.scss'
import { signOut, getSession } from 'next-auth/react'
import useAuditTrail from '@/controllers/audit_trail/useAuditTrail'
import useGlobal from '@/controllers/global/useGlobal'
import PageHeader from '@/components/reusables/PageHeader'
import ListToolbar from '@/components/reusables/ListToolbar'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import FilterPopoverButton from '@/components/reusables/FilterPopoverButton'
import filterPopoverScss from '@/components/reusables/styles/FilterPopoverButton.module.scss'
import ColumnFilterTable, { ColumnFilterTableColumn } from '@/components/reusables/ColumnFilterTable'
import { AuditLogTableRow } from '@/controllers/audit_trail/types'
import { AUDIT_ACTIONS, AUDIT_RESOURCE_TYPES } from '@/controllers/audit_trail/constants'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const AuditTrail_V: NextPageWithLayout = () => {
    const { handleBlur } = useGlobal()
    const {
        data,
        filter,
        search,
        actionFilter,
        appliedActionFilter,
        resourceTypeFilter,
        appliedResourceTypeFilter,
        sortBy,
        sortOrder,
        loader,

        handleSearch,
        handleSubmitSearch,
        handlePageChange,
        handlePageSizeChange,
        handleActionFilterChange,
        handleResourceTypeFilterChange,
        handleSortChange,
        handleApplyFilters,
        handleClearFilters,
    } = useAuditTrail()

    const totalRecords = data?.total ?? 0
    const auditLogs = data?.auditLogs ?? []

    const dataSource: AuditLogTableRow[] = auditLogs.map((log) => (
        {
            id: log.id,
            action: log.action,
            resource_type: log.resource_type ?? '',
            description: log.description,
            created_at: log.created_at ? dayjs(log.created_at).format('MM/DD/YYYY h:mm A') : '',
        }
    ))

    const columns: ColumnFilterTableColumn<AuditLogTableRow>[] = [
        {
            key: 'action',
            title: 'Action',
            dataIndex: 'action',
            width: 140,
            sorter: true,
            render: (action: string) =>
                <span className={scss.actionBadge + ' ' + (scss[action?.toLowerCase()] || '')}>
                    {action}
                </span>
        },
        {
            key: 'resource_type',
            title: 'Resource',
            dataIndex: 'resource_type',
            width: 180,
            sorter: true,
            render: (resourceType: string) =>
                resourceType
                ? <span className={scss.resource}>{resourceType.replace(/_/g, ' ')}</span>
                : <span className={scss.resource}>—</span>
        },
        {
            key: 'description',
            title: 'Description',
            dataIndex: 'description',
            flexible: true,
            minWidth: 280,
            sorter: true,
            render: (description: string) =>
                <span className={scss.description}>{description}</span>
        },
        {
            key: 'created_at',
            title: 'Date Created',
            dataIndex: 'created_at',
            width: 190,
            sorter: true,
        },
    ]

    return (
        <div className={scss.pageGradient}>
            <div className={scss.heroBanner}>
                <div className={scss.left}>
                    <PageHeader
                        eyebrow={['Audit Trail']}
                        title='Audit Trail'
                        description='Monitor user activity, system changes, and critical actions across your platform.'
                    />

                    <p className={scss.heroDescription}>
                        Review every action taken on your account, from
                        uploads and downloads to client and record changes,
                        all logged automatically and kept private to you.
                    </p>

                    <div className={scss.featureRow}>
                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <path d='M9 11l3 3L22 4' />
                                    <path d='M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' />
                                </svg>
                            </span>
                            <span>Complete Activity Logs</span>
                        </div>

                        <span className={scss.featureDivider} />

                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
                                    <circle cx='9' cy='7' r='4' />
                                    <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
                                    <path d='M16 3.13a4 4 0 0 1 0 7.75' />
                                </svg>
                            </span>
                            <span>User &amp; System Tracking</span>
                        </div>

                        <span className={scss.featureDivider} />

                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <rect x='3' y='11' width='18' height='11' rx='2' />
                                    <path d='M7 11V7a5 5 0 0 1 10 0v4' />
                                </svg>
                            </span>
                            <span>Private to You</span>
                        </div>
                    </div>
                </div>

                <div className={scss.right}>
                    <div className={scss.imageStack}>
                        <span className={scss.imageAccent} />
                        <span className={scss.imageAccentDots} />
                        <div className={scss.imageContainer}>
                            <Image src='/images/taxhelp_image3_.JPG' alt='Track every system action in real time' width={320} height={220} />
                        </div>
                        <div className={scss.imageChip}>
                            <span className={scss.imageChipIcon}>✓</span>
                            Logged instantly
                        </div>
                    </div>
                </div>
            </div>

            <ListToolbar
                search={{
                    value: search,
                    placeholder: 'Search by description...',
                    onChange: handleSearch,
                    onKeyUp: handleBlur,
                    onSubmit: handleSubmitSearch,
                }}
                extra={
                    <>
                        <FilterPopoverButton
                            active={!!(appliedActionFilter || appliedResourceTypeFilter)}
                            onSearch={handleApplyFilters}
                            onClear={handleClearFilters}
                        >
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Action</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <Select
                                        variant='borderless'
                                        value={actionFilter}
                                        onChange={handleActionFilterChange}
                                        popupMatchSelectWidth={false}
                                        options={[{ value: '', label: 'All' }, ...AUDIT_ACTIONS]}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Resource</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <Select
                                        variant='borderless'
                                        value={resourceTypeFilter}
                                        onChange={handleResourceTypeFilterChange}
                                        popupMatchSelectWidth={false}
                                        options={[{ value: '', label: 'All' }, ...AUDIT_RESOURCE_TYPES]}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                        </FilterPopoverButton>
                    </>
                }
            />

            <ColumnFilterTable
                rowKey='id'
                columns={columns}
                dataSource={dataSource}
                loading={loader}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
                pagination={{
                    current: filter.currentPage,
                    pageSize: filter.recordsLimit,
                    total: totalRecords,
                    onChange: handlePageChange,
                    onPageSizeChange: handlePageSizeChange,
                }}
            />
        </div>
    )
}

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

AuditTrail_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

export default AuditTrail_V
