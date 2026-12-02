import dayjs from 'dayjs'
import Link from 'next/link'
import { DatePicker, Select } from 'antd'
import { ReactElement, useState } from 'react'
import { signOut, getSession } from 'next-auth/react'
import useClients from '@/controllers/clients/useClients'
import ListToolbar from '@/components/reusables/ListToolbar'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import { ClientTableRow } from '@/controllers/clients/types'
import Toast from '@/components/reusables/Toast'
import formatTinDisplay from '@/components/reusables/formatTin'
import formatFullName from '@/controllers/clients/formatFullName'
import RowActionsMenu from '@/components/reusables/RowActionsMenu'
import ConfirmDeleteModal from '@/components/reusables/ConfirmDeleteModal'
import ColumnsDropdownButton from '@/components/reusables/ColumnsDropdownButton'
import FilterPopoverButton from '@/components/reusables/FilterPopoverButton'
import filterPopoverScss from '@/components/reusables/styles/FilterPopoverButton.module.scss'
import ColumnFilterTable, { ColumnFilterTableColumn } from '@/components/reusables/ColumnFilterTable'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const Clients_V: NextPageWithLayout = () => {
    const [selectedOptionalKeys, setSelectedOptionalKeys] = useState<string[]>([])
    const toggleOptionalColumn = (key: string) => {
        setSelectedOptionalKeys(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        )
    }
    const [toggleStatusTarget, setToggleStatusTarget] = useState<{ id: number, tin: string, nextIsActive: boolean } | null>(null)

    const {
        loader,
        filter,
        search,
        status,
        client,
        tableWidth,
        statusFilter,
        appliedStatusFilter,
        classificationFilter,
        appliedClassificationFilter,
        createdFrom,
        createdTo,
        appliedCreatedFrom,
        appliedCreatedTo,
        sortBy,
        sortOrder,
        successTitle,
        toastType,

        handleBlur,
        handleSearch,
        handlePageChange,
        handleSubmitSearch,
        handlePageSizeChange,
        handleApplyFilters,
        handleClearFilters,
        handleToggleStatus,
        handleStatusFilterChange,
        handleClassificationFilterChange,
        handleCreatedDateChange,
        handleSortChange,
        clearSuccessMessage,
    } = useClients()
    const { message } = status
    const dataSource = client.clientArr?.length ? client.clientArr.map(client => (
        {
            id: client.id,
            tin: client.tin,
            period: client.period,
            rdo_code: client.rdo_code,
            month_end: client.month_end,
            trade_name: client.trade_name,
            first_address: client.first_address,
            second_address: client.second_address,
            classification: client.classification,
            registered_name: client.registered_name,
            taxpayer_name: formatFullName(client.first_name, client.last_name),
            created_at: client.created_at ? dayjs(client.created_at).format('MM/DD/YYYY h:mm A') : '',
            representative_name: formatFullName(client.representative?.first_name, client.representative?.last_name),
            is_active: client.is_active,
        }
    )) : []

    const columns: ColumnFilterTableColumn<ClientTableRow>[] = [
        { key: 'tin', title: 'TIN', dataIndex: 'tin', width: 170, frozen: 'left', sorter: true, render: formatTinDisplay },
        { key: 'representative_name', title: 'Rep. Name', dataIndex: 'representative_name', flexible: true, minWidth: 200, sorter: true },
        { key: 'registered_name', title: 'Registered Name', dataIndex: 'registered_name', flexible: true, minWidth: 220, sorter: true },
        { key: 'trade_name', title: 'Trade Name', dataIndex: 'trade_name', flexible: true, minWidth: 200, sorter: true },
        { key: 'taxpayer_name', title: 'Taxpayer Name', dataIndex: 'taxpayer_name', flexible: true, minWidth: 200, sorter: true },

        {
            key: 'classification',
            title: 'Classification',
            dataIndex: 'classification',
            flexible: true,
            minWidth: 180,
            optional: true,
            sorter: true,
            render: (value: string) => value ? value.charAt(0) + value.slice(1).toLowerCase() : '',
        },
        { key: 'rdo_code', title: 'RDO Code', dataIndex: 'rdo_code', flexible: true, minWidth: 140, optional: true, sorter: true },
        { key: 'first_address', title: 'First Address', dataIndex: 'first_address', flexible: true, minWidth: 220, optional: true, sorter: true },
        { key: 'second_address', title: 'Second Address', dataIndex: 'second_address', flexible: true, minWidth: 220, optional: true, sorter: true },
        {
            key: 'is_active',
            title: 'Status',
            dataIndex: 'is_active',
            flexible: true,
            minWidth: 120,
            optional: true,
            sorter: true,
            render: (value: boolean) => (
                <span style={{
                    display: 'inline-block',
                    padding: '4px 14px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '.03em',
                    textTransform: 'uppercase',
                    color: '#fff',
                    backgroundColor: value ? '#52c41a' : '#fa8c16',
                }}>
                    {value ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        { key: 'created_at', title: 'Date Created', dataIndex: 'created_at', flexible: true, minWidth: 180, optional: true, sorter: true },

        {
            key: 'actions',
            title: 'Actions',
            width: 90,
            align: 'center',
            frozen: 'right',
            render: (_: unknown, record: ClientTableRow) =>
                <RowActionsMenu
                    actions={[
                        {
                            label: 'View',
                            icon: '/svgs/eyecon.svg',
                            href: `/bookkeeper/users/clients/${record.id}`,
                        },
                        {
                            label: 'Edit',
                            icon: '/svgs/edit.svg',
                            href: `/bookkeeper/users/clients/${record.id}/edit`,
                        },
                        {
                            label: record.is_active ? 'Deactivate' : 'Activate',
                            icon: record.is_active ? '/svgs/cross.svg' : '/svgs/check.svg',
                            danger: record.is_active,
                            success: !record.is_active,
                            onClick: () => record.id && setToggleStatusTarget({ id: record.id, tin: record.tin, nextIsActive: !record.is_active }),
                        },
                    ]}
                />,
        },
    ]

    return (
        <div>
            <ConfirmDeleteModal
                open={!!toggleStatusTarget}
                title={toggleStatusTarget?.nextIsActive ? 'Activate this client?' : 'Deactivate this client?'}
                description={toggleStatusTarget?.nextIsActive
                    ? `Client with TIN ${formatTinDisplay(toggleStatusTarget.tin)} will show up in active lists again.`
                    : `Client with TIN ${formatTinDisplay(toggleStatusTarget?.tin)} will be hidden from active lists until reactivated.`}
                confirmLabel={toggleStatusTarget?.nextIsActive ? 'Activate' : 'Deactivate'}
                confirmVariant={toggleStatusTarget?.nextIsActive ? 'green' : 'orange'}
                onConfirm={() => {
                    if (toggleStatusTarget) handleToggleStatus(toggleStatusTarget.id, toggleStatusTarget.nextIsActive)
                    setToggleStatusTarget(null)
                }}
                onCancel={() => setToggleStatusTarget(null)}
            />

            <Toast
                show={!!message}
                type={toastType}
                title={successTitle || 'Success'}
                description={typeof message === 'string' ? message : ''}
                durationMs={5000}
                onClose={clearSuccessMessage}
            />

            <PageHeader
                eyebrow={['Users', 'Clients']}
                title='Clients'
                description='Manage your registered business clients and their taxpayer information.'
            />

            <ListToolbar
                action={
                    <Link href='/bookkeeper/users/clients/add_client'>
                        + Create Client
                    </Link>
                }
                search={{
                    value: search,
                    placeholder: 'Search by Name or TIN...',
                    onChange: handleSearch,
                    onKeyUp: handleBlur,
                    onSubmit: handleSubmitSearch,
                }}
                extra={
                    <>
                        <FilterPopoverButton
                            active={!!(appliedStatusFilter || appliedClassificationFilter || appliedCreatedFrom || appliedCreatedTo)}
                            onSearch={handleApplyFilters}
                            onClear={handleClearFilters}
                        >
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Status</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <Select
                                        variant='borderless'
                                        value={statusFilter}
                                        onChange={handleStatusFilterChange}
                                        popupMatchSelectWidth={false}
                                        options={[
                                            { value: '', label: 'All' },
                                            { value: 'active', label: 'Active' },
                                            { value: 'inactive', label: 'Inactive' },
                                        ]}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Classification</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <Select
                                        variant='borderless'
                                        value={classificationFilter}
                                        onChange={handleClassificationFilterChange}
                                        popupMatchSelectWidth={false}
                                        options={[
                                            { value: '', label: 'All' },
                                            { value: 'INDIVIDUAL', label: 'Individual' },
                                            { value: 'NON-INDIVIDUAL', label: 'Non-Individual' },
                                        ]}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Date Created</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <DatePicker
                                        placeholder='Date From'
                                        value={createdFrom}
                                        onChange={(date) => handleCreatedDateChange(date, 'from')}
                                    />
                                    <DatePicker
                                        placeholder='Date To'
                                        disabled={!createdFrom}
                                        value={createdTo}
                                        onChange={(date) => handleCreatedDateChange(date, 'to')}
                                    />
                                </div>
                            </div>
                        </FilterPopoverButton>
                        <ColumnsDropdownButton
                            options={columns.filter(c => c.optional).map(c => ({ key: c.key, title: c.title }))}
                            selectedKeys={selectedOptionalKeys}
                            onToggle={toggleOptionalColumn}
                        />
                    </>
                }
            />

            <ColumnFilterTable
                rowKey='id'
                columns={columns}
                dataSource={dataSource}
                loading={loader}
                width={tableWidth || undefined}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
                selectedOptionalKeys={selectedOptionalKeys}
                pagination={{
                    current: filter.currentPage,
                    pageSize: filter.recordsLimit,
                    total: client.totalClients,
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

Clients_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

export default Clients_V;
