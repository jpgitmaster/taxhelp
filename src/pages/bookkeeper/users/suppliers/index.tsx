import dayjs from 'dayjs'
import Link from 'next/link'
import { DatePicker, Select } from 'antd'
import { ReactElement, useState } from 'react'
import { signOut, getSession } from 'next-auth/react'
import useSuppliers from '@/controllers/suppliers/useSuppliers'
import ListToolbar from '@/components/reusables/ListToolbar'
import CMS_Layout from '@/components/layouts/CMS_Layout'
import PageHeader from '@/components/reusables/PageHeader'
import { SupplierRow } from '@/controllers/suppliers/types'
import Toast from '@/components/reusables/Toast'
import formatTinDisplay from '@/components/reusables/formatTin'
import RowActionsMenu from '@/components/reusables/RowActionsMenu'
import ColumnsDropdownButton from '@/components/reusables/ColumnsDropdownButton'
import FilterPopoverButton from '@/components/reusables/FilterPopoverButton'
import filterPopoverScss from '@/components/reusables/styles/FilterPopoverButton.module.scss'
import ColumnFilterTable, { ColumnFilterTableColumn } from '@/components/reusables/ColumnFilterTable'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import type { NextPageWithLayout } from '@/pages/_app'

const formatPhoneDisplay = (phone?: string | null): string => {
    if (!phone) return ''
    const digits = phone.replace(/\D/g, '')
    if (digits.length !== 10) return phone
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`
}

const Suppliers_V: NextPageWithLayout = () => {
    const [selectedOptionalKeys, setSelectedOptionalKeys] = useState<string[]>([])
    const toggleOptionalColumn = (key: string) => {
        setSelectedOptionalKeys(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        )
    }

    const {
        loader,
        filter,
        search,
        status,
        supplier,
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

        handleBlur,
        handleSearch,
        handlePageChange,
        handleSubmitSearch,
        handlePageSizeChange,
        handleApplyFilters,
        handleClearFilters,
        handleStatusFilterChange,
        handleClassificationFilterChange,
        handleCreatedDateChange,
        handleSortChange,
        clearSuccessMessage,
    } = useSuppliers()
    const { message } = status
    const dataSource = supplier.supplierArr?.length ? supplier.supplierArr.map(supplier => (
        {
            id: supplier.id,
            tin: supplier.tin,
            email: supplier.email,
            trade_name: supplier.trade_name,
            phone_number: supplier.phone_number,
            first_address: supplier.first_address,
            second_address: supplier.second_address,
            classification: supplier.classification,
            registered_name: supplier.registered_name,
            supplier_name: [supplier.first_name, supplier.last_name].filter(Boolean).join(' '),
            created_at: supplier.created_at ? dayjs(supplier.created_at).format('MM/DD/YYYY h:mm A') : '',
            is_active: supplier.is_active ?? true,
        }
    )) : []

    const columns: ColumnFilterTableColumn<SupplierRow>[] = [
        { key: 'tin', title: 'TIN', dataIndex: 'tin', width: 170, frozen: 'left', sorter: true, render: formatTinDisplay },
        { key: 'registered_name', title: 'Registered Name', dataIndex: 'registered_name', flexible: true, minWidth: 220, sorter: true },
        { key: 'trade_name', title: 'Trade Name', dataIndex: 'trade_name', flexible: true, minWidth: 200, sorter: true },
        { key: 'supplier_name', title: 'Supplier Name', dataIndex: 'supplier_name', flexible: true, minWidth: 200, sorter: true },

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
        { key: 'phone_number', title: 'Phone Number', dataIndex: 'phone_number', flexible: true, minWidth: 160, optional: true, render: formatPhoneDisplay },
        { key: 'email', title: 'Email', dataIndex: 'email', flexible: true, minWidth: 200, optional: true },
        { key: 'first_address', title: 'First Address', dataIndex: 'first_address', flexible: true, minWidth: 220, optional: true },
        { key: 'second_address', title: 'Second Address', dataIndex: 'second_address', flexible: true, minWidth: 220, optional: true },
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
            render: (_: unknown, record: SupplierRow) =>
                <RowActionsMenu
                    actions={[
                        {
                            label: 'View',
                            icon: '/svgs/eyecon.svg',
                            href: `/bookkeeper/users/suppliers/${record.id}`,
                        },
                        {
                            label: 'Edit',
                            icon: '/svgs/edit.svg',
                            href: `/bookkeeper/users/suppliers/${record.id}/edit`,
                        },
                    ]}
                />,
        },
    ]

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
                eyebrow={['Users', 'Suppliers']}
                title='Suppliers'
                description='Manage your purchases suppliers and their taxpayer information.'
            />

            <ListToolbar
                action={
                    <Link href='/bookkeeper/users/suppliers/add_supplier'>
                        + Create Supplier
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
                    total: supplier.totalSuppliers,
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

Suppliers_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>

export default Suppliers_V;
