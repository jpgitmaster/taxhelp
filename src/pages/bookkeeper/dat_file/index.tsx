import Image from 'next/image'
import { useState, useRef, ChangeEvent } from 'react'
import { DatePicker, Segmented } from 'antd'
import PageHeader from '@/components/reusables/PageHeader'
import scss from './styles/DatFile.module.scss'
import { signOut, getSession } from 'next-auth/react'
import Loader from '@/components/reusables/RotatingLoader'
import ProComponent from '@/components/reusables/ProComponent'
import type { GetServerSideProps, GetServerSidePropsContext } from 'next'
import { Session, PageProps } from '@/controllers/layouts/types/cms_types'
import useUploadDocuments from '@/controllers/documents/useUploadDocument'
import ClientsDropdown from '@/components/pages/bookkeeper/documents/ClientsDropdown'
import DocumentsChildTableDropdown from '@/components/pages/bookkeeper/documents/DocumentsChildTableDropdown'
import SectionHeader from '@/components/reusables/SectionHeader'
import FilterPopoverButton from '@/components/reusables/FilterPopoverButton'
import filterPopoverScss from '@/components/reusables/styles/FilterPopoverButton.module.scss'
import ColumnsDropdownButton from '@/components/reusables/ColumnsDropdownButton'
import ConfirmLeaveModal from '@/components/reusables/ConfirmLeaveModal'
import ConfirmDeleteModal from '@/components/reusables/ConfirmDeleteModal'
import LoadingModal from '@/components/reusables/LoadingModal'
import Toast from '@/components/reusables/Toast'
import ColumnFilterTable, { ColumnFilterTableColumn, orderColumns } from '@/components/reusables/ColumnFilterTable'
import { Table } from 'antd'
import useWizard from '@/controllers/wizard/useWizard'
import WizardNav from '@/components/pages/bookkeeper/sales/wizard/WizardNav'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import type { WizardStepDefinition } from '@/components/pages/bookkeeper/sales/wizard/WizardSteps'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'

const WIZARD_STEPS: WizardStepDefinition[] = [
    { key: 1, title: 'Step 1', subtitle: 'Upload Document' },
    { key: 2, title: 'Step 2', subtitle: 'Generate DAT File' },
]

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

const DAT_File_V = () => {
    const {
        doc,
        rows,
        user,
        file,
        status,
        fileSizeError,
        options,
        clientArr,
        datLoader,
        isPreparingDownload,
        uploadError,
        childOptions,
        rowSelection,
        clientLoader,
        isDownloading,
        selectedMonth,
        displayClients,
        selectedRowKeys,
        displayChildDocsTbl,

        setSelectedMonth,
        setUploadError,
        setDeletedRowIds,
        setSelectedRowKeys,
        setDisplayClients,
        setDisplayChildDocsTbl,

        getColumns,
        
        handleChange,
        handleToggle,
        handleDAT_Upload,
        handleFileChange,
        handleRemoveFile,
        handleSelectTable,
        handleSelectClient,
        handleDeleteSelected,
        handleSelectChildTable,
        handleDownloadTemplate
    } = useUploadDocuments()
    const isReady = !!user
    const { loader } = status
    const hasPermission = user?.app_type === 'dat'
    type NumericFields =
        | 'exempt_sales'
        | 'zero_rated_sales'
        | 'vatable_sales'
        | 'gross_amount'
        | 'vat_amount'
        | 'gross_taxable'
        | 'exempt_purchases'
        | 'zero_rated_purchases'
        | 'vatable_purchases'
        | 'vatable_purchase_of_services'
        | 'vatable_purchase_of_other_goods'
        | 'vatable_purchase_of_capital_goods'
        | 'income_payment'
        | 'tax_amount'
    const total = (field: NumericFields) =>
      rows.reduce(
        (sum, row) => sum + Number(row[field] || 0),
        0
      )
    const formatNumber = (value: number) =>
        Number(value || 0).toLocaleString(navigator.language, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        })

    const [selectedOptionalKeys, setSelectedOptionalKeys] = useState<string[]>([])
    const toggleOptionalColumn = (key: string) => {
        setSelectedOptionalKeys(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        )
    }
    const allColumns = getColumns() as ColumnFilterTableColumn<(typeof rows)[number]>[]
    // Same ordering ColumnFilterTable applies internally, for the Table.Summary row's cell positions.
    const summaryOrderedColumns = orderColumns(allColumns, selectedOptionalKeys)

    const [sortBy, setSortBy] = useState<string | null>(null)
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
    const sortedRows = sortBy
        ? [...rows].sort((a, b) => {
            const aVal = a[sortBy as keyof typeof a]
            const bVal = b[sortBy as keyof typeof b]
            const cmp = String(aVal ?? '').localeCompare(String(bVal ?? ''), undefined, { numeric: true })
            return sortOrder === 'desc' ? -cmp : cmp
        })
        : rows

    const [tablePage, setTablePage] = useState(1)
    const [tablePageSize, setTablePageSize] = useState(10)
    const pageCount = Math.max(1, Math.ceil(rows.length / tablePageSize))
    const currentTablePage = Math.min(tablePage, pageCount)
    const pagedRows = sortedRows.slice(
        (currentTablePage - 1) * tablePageSize,
        currentTablePage * tablePageSize
    )
    const isDownloadDisabled =
        !doc.client.id ||
        !selectedMonth ||
        !doc.selectedTable.value ||
        (childOptions.length > 0 && !doc.selectedChildTable.value) ||
        rows.length === 0 || selectedRowKeys.length > 0 ||
        // Prevents rapid double-clicks firing multiple download requests.
        isPreparingDownload || datLoader

    const isStep1Complete = !!doc.client.id && !!file && rows.length > 0

    const { step, goNext, goBack, isFirstStep } = useWizard({
        totalSteps: WIZARD_STEPS.length,
        validateStep: (s) => (s === 1 ? isStep1Complete : true),
    })

    const rootRef = useRef<HTMLDivElement>(null)

    const handleBackStep = () => {
        scrollToTop(rootRef.current)
        goBack()
    }

    // Going back to Step 1 abandons Step 2 filters/selections — confirm first.
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
    const requestGoBackToStep1 = () => setShowLeaveConfirm(true)
    const confirmGoBackToStep1 = () => {
        setShowLeaveConfirm(false)
        // Keep client/file; only restore deleted rows and reset Step 2's view state.
        setDeletedRowIds([])
        handleSelectTable({ value: 'SALES', label: 'SUMMARY LIST OF SALES (SLS)' })
        handleSelectChildTable({ value: '', label: '', parentValue: '' })
        setSelectedMonth(null)
        setSortBy(null)
        setSortOrder('asc')
        setTablePage(1)
        setTablePageSize(10)
        setSelectedOptionalKeys([])
        setSelectedRowKeys([])
        handleBackStep()
    }

    // Set only inside handleNextStep, never derived reactively, so field changes can't arm them.
    const [showClientError, setShowClientError] = useState(false)
    const [showFileError, setShowFileError] = useState(false)

    const displayedStep1Errors = {
        client: showClientError && !doc.client.id ? 'Please select a client.' : undefined,
        file: fileSizeError || (showFileError && (!file || rows.length === 0)
            ? 'Please upload a valid file before continuing.'
            : undefined),
    }

    // Clear the file error immediately on direct interaction, rather than waiting for Next.
    const handleFileChangeWrapped = (e: ChangeEvent<HTMLInputElement>) => {
        setShowFileError(false)
        handleFileChange(e)
    }

    const handleRemoveFileClick = () => {
        setShowFileError(false)
        handleRemoveFile()
    }

    const handleNextStep = () => {
        scrollToTop(rootRef.current)

        if (!doc.client.id) {
            setShowClientError(true)
            setShowFileError(false)
            return
        }

        setShowClientError(false)

        if (!file || rows.length === 0) {
            setShowFileError(true)
            return
        }

        setShowFileError(false)
        goNext()
    }

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const requestDeleteSelected = () => setShowDeleteConfirm(true)
    const confirmDeleteSelected = () => {
        setShowDeleteConfirm(false)
        handleDeleteSelected()
    }

    const DOC_TYPE_OPTIONS = [
        { label: 'SLS', value: 'SALES' },
        { label: 'SLP', value: 'PURCHASES' },
        { label: 'QAP', value: 'QAP' },
        { label: 'SAWT', value: 'SAWT' },
    ]
    const docTypeShortLabel = (value: string) => DOC_TYPE_OPTIONS.find(o => o.value === value)?.label ?? value

    // DAT Settings selections are drafts; the table only switches once Search is clicked.
    const [draftTable, setDraftTable] = useState(doc.selectedTable)
    const [draftMonth, setDraftMonth] = useState(selectedMonth)
    const [draftChildTable, setDraftChildTable] = useState(doc.selectedChildTable)

    // Resync drafts only when applied values change (Search/Clear), never mid-edit.
    // Updated during render, not in a useEffect, per React's reset-on-prop-change pattern.
    const [prevApplied, setPrevApplied] = useState({
        table: doc.selectedTable,
        month: selectedMonth,
        childTable: doc.selectedChildTable,
    })
    if (
        prevApplied.table !== doc.selectedTable ||
        prevApplied.month !== selectedMonth ||
        prevApplied.childTable !== doc.selectedChildTable
    ) {
        setPrevApplied({ table: doc.selectedTable, month: selectedMonth, childTable: doc.selectedChildTable })
        setDraftTable(doc.selectedTable)
        setDraftMonth(selectedMonth)
        setDraftChildTable(doc.selectedChildTable)
    }

    const draftChildOptions = options.find(o => o.value === draftTable.value)?.children || []

    const handleApplyFilters = () => {
        handleSelectTable(draftTable)
        if (draftChildTable.value) handleSelectChildTable(draftChildTable)
        setSelectedMonth(draftMonth)
    }

    return (
        <ProComponent loading={isReady} hasPermission={hasPermission} err='404'>
            <ConfirmDeleteModal
                open={showDeleteConfirm}
                title={`Delete ${selectedRowKeys.length} selected record${selectedRowKeys.length === 1 ? '' : 's'}?`}
                description='This action cannot be undone.'
                onConfirm={confirmDeleteSelected}
                onCancel={() => setShowDeleteConfirm(false)}
            />
            <ConfirmLeaveModal
                open={showLeaveConfirm}
                onConfirm={confirmGoBackToStep1}
                onCancel={() => setShowLeaveConfirm(false)}
            />
            {/* uploadError can be set from either step (Step 1's file-read/
                template-download failures, or Step 2's validation/download
                failures), so this renders regardless of which step is active —
                it used to live only inside the step===2 branch and silently
                never showed for Step 1 errors. */}
            <Toast
                show={!!uploadError}
                type='error'
                title='Upload Failed'
                description={uploadError ?? ''}
                durationMs={6000}
                onClose={() => setUploadError(null)}
            />
            <div className={scss.pageGradient} ref={rootRef}>
            <div className={scss.heroBanner}>
                <div className={scss.left}>
                    <PageHeader
                        eyebrow={['DAT File']}
                        title='DAT File'
                        description='Generate BIR DAT files for VAT Sales, Purchases, and Expanded Withholding Tax.'
                    />

                    <p className={scss.heroDescription}>
                        Upload your Excel file and instantly generate
                        compliant DAT files for VAT Sales, Purchases,
                        and Expanded Withholding Tax.
                    </p>

                    <div className={scss.featureRow}>
                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <path d='M9 12l2 2 4-4' />
                                    <circle cx='12' cy='12' r='9' />
                                </svg>
                            </span>
                            <span>BIR Ready</span>
                        </div>

                        <span className={scss.featureDivider} />

                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <path d='M12 3v12' />
                                    <path d='M7 8l5-5 5 5' />
                                    <path d='M5 21h14' />
                                </svg>
                            </span>
                            <span>No Installation</span>
                        </div>

                        <span className={scss.featureDivider} />

                        <div className={scss.featureItem}>
                            <span className={scss.featureIcon}>
                                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                                    <path d='M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10Z' />
                                </svg>
                            </span>
                            <span>Secure Cloud Processing</span>
                        </div>
                    </div>
                </div>

                <div className={scss.right}>
                    <div className={scss.imageStack}>
                        <span className={scss.imageAccent} />
                        <span className={scss.imageAccentDots} />
                        <div className={scss.imageContainer}>
                            <Image src='/images/taxhelp_image4_.JPG' alt='Generate BIR DAT files' width={320} height={220} />
                        </div>
                        <div className={scss.imageChip}>
                            <span className={scss.imageChipIcon}>✓</span>
                            BIR-ready output
                        </div>
                    </div>
                </div>
            </div>

            {
                step === 2 ?
                <form onSubmit={handleDAT_Upload} className={scss.formFilters}>
                    <LoadingModal
                        open={isPreparingDownload || datLoader}
                        title='Generating your DAT file'
                        subtitle='Please wait while we prepare your file for download.'
                    />

                    <div className={scss.step2Header}>
                        <div className={scss.clientChip}>
                            Client: <strong>{doc.client.registered_name || `${doc.client.first_name} ${doc.client.last_name}`}</strong>
                            <button type='button' onClick={requestGoBackToStep1}>Change</button>
                        </div>

                        <FilterPopoverButton
                            label={(() => {
                                const parts = [
                                    selectedMonth ? selectedMonth.format('MMM YYYY') : null,
                                    docTypeShortLabel(doc.selectedTable.value),
                                    doc.selectedChildTable.value || null,
                                ].filter(Boolean)
                                return parts.length ? (
                                    <>
                                        <span>DAT Settings:</span>
                                        <span className={scss.dateSettingsValue}>{parts.join(' · ')}</span>
                                    </>
                                ) : 'DAT Settings'
                            })()}
                            requiredUnmet={!selectedMonth || (childOptions.length > 0 && !doc.selectedChildTable.value)}
                            active={!!(selectedMonth || doc.selectedChildTable.value)}
                            onSearch={handleApplyFilters}
                            onClear={() => { setSelectedMonth(null); handleSelectChildTable({ value: '', label: '', parentValue: '' }) }}
                        >
                            <p className={scss.settingsHint}>
                                Pick a single type and period to enable Download.
                            </p>
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Document Type</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <Segmented
                                        className={scss.datTypeSegmented}
                                        value={draftTable.value}
                                        onChange={(value) => {
                                            const match = DOC_TYPE_OPTIONS.find(o => o.value === value)
                                            const fullMatch = options.find(o => o.value === value)
                                            if (match) {
                                                setDraftTable({ value: match.value, label: fullMatch?.label ?? match.label })
                                                setDraftChildTable({ value: '', label: '', parentValue: '' })
                                            }
                                        }}
                                        options={DOC_TYPE_OPTIONS}
                                    />
                                </div>
                            </div>
                            <div className={filterPopoverScss.fieldRow}>
                                <span className={filterPopoverScss.fieldLabel}>Taxable Month</span>
                                <div className={filterPopoverScss.fieldValue}>
                                    <DatePicker
                                        picker="month"
                                        value={draftMonth}
                                        onChange={(date) => setDraftMonth(date)}
                                    />
                                </div>
                            </div>
                            {draftChildOptions.length > 0 && (
                                <div className={filterPopoverScss.fieldRow}>
                                    <span className={filterPopoverScss.fieldLabel}>{docTypeShortLabel(draftTable.value)}</span>
                                    <div className={filterPopoverScss.fieldValue}>
                                        <DocumentsChildTableDropdown
                                            doc={{ ...doc, selectedChildTable: draftChildTable }}
                                            options={draftChildOptions}
                                            displayDocsTbl={displayChildDocsTbl}
                                            handleToggle={handleToggle}
                                            handleSelectTable={(selected) => setDraftChildTable({ value: selected.value, label: selected.label, parentValue: selected.parentValue ?? '' })}
                                            setDisplayDocsTbl={setDisplayChildDocsTbl}
                                        />
                                    </div>
                                </div>
                            )}
                        </FilterPopoverButton>

                        <div className={scss.columnsSlot}>
                            <ColumnsDropdownButton
                                options={allColumns.filter(c => c.optional).map(c => ({ key: c.key, title: c.title }))}
                                selectedKeys={selectedOptionalKeys}
                                onToggle={toggleOptionalColumn}
                            />
                        </div>

                        <button
                            type='button'
                            className={scss.outlinedDangerBtn}
                            onClick={requestDeleteSelected}
                            disabled={!selectedRowKeys.length}
                        >
                            Delete{selectedRowKeys.length > 0 ? ` (${selectedRowKeys.length})` : ' Selected'}
                        </button>
                        <button type='submit' className={scss.primaryBtn} disabled={isDownloadDisabled}>
                            <span className={scss.downloadIcon} />
                            Download as DAT File
                        </button>
                    </div>
                    <div className={scss.tableRecords} style={{marginTop: '15px'}}>
                        { (loader || isDownloading) && <Loader scss={scss} position='absolute' />}
                        <ColumnFilterTable
                            rowKey='id'
                            columns={allColumns}
                            dataSource={pagedRows}
                            loading={loader || isDownloading}
                            selectedOptionalKeys={selectedOptionalKeys}
                            rowSelection={rowSelection}
                            scrollY={450}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSortChange={(field, order) => { setSortBy(field); setSortOrder(order); setTablePage(1) }}
                            pagination={{
                                current: currentTablePage,
                                pageSize: tablePageSize,
                                total: rows.length,
                                onChange: setTablePage,
                                onPageSizeChange: (size) => { setTablePageSize(size); setTablePage(1) },
                            }}
                            summary={() => {
                                // Built from visible columns, not hardcoded indices, so toggling columns can't misalign totals.
                                const NON_NUMERIC_KEYS = new Set([
                                    'taxableMonth', 'tin', 'branchCode', 'individualName',
                                    'registeredName', 'address1', 'address2', 'atc_code',
                                    'vat_rate', 'tax_rate',
                                ])

                                return (
                                    <Table.Summary fixed>
                                        <Table.Summary.Row className={scss.summaryRow}>
                                            {/* Checkbox column */}
                                            <Table.Summary.Cell index={0} />

                                            {summaryOrderedColumns.map((col, i) => (
                                                <Table.Summary.Cell key={col.key} index={i + 1}>
                                                    {i === 0
                                                        ? 'TOTAL'
                                                        : !NON_NUMERIC_KEYS.has(col.key)
                                                            ? formatNumber(total(col.key as NumericFields))
                                                            : null}
                                                </Table.Summary.Cell>
                                            ))}
                                        </Table.Summary.Row>
                                    </Table.Summary>
                                )
                            }}
                        />
                    </div>

                    <div className={scss.bottomNav}>
                        <button type='button' className={scss.ghostBtn} onClick={requestGoBackToStep1}>
                            ← Back
                        </button>
                    </div>
                </form>
                :
                <div className={wizardScss.wizard}>
                    <div className={wizardScss.panel + ' ' + scss.stepOneField}>
                        { isDownloading && <Loader scss={scss} position='absolute' />}

                        <SectionHeader title='DAT File Upload' />

                        <div className={wizardScss.fieldGrid}>
                            <WizardField span={12} label='Select Client' required err={displayedStep1Errors.client}>
                                <div className={scss.uploader}>
                                    <ClientsDropdown
                                        doc={doc}
                                        err={displayedStep1Errors.client}
                                        clients={clientArr}
                                        loader={clientLoader}
                                        displayClients={displayClients}

                                        setDisplayClients={setDisplayClients}

                                        handleChange={handleChange}
                                        handleSelectClient={handleSelectClient}
                                        handleToggle={handleToggle}
                                    />
                                </div>
                            </WizardField>

                            <WizardField span={12} err={displayedStep1Errors.file}>
                                <div className={scss.uploadFieldHeader}>
                                    <label>
                                        Upload File <em>*</em>
                                    </label>
                                    <button type='button' className={scss.downloadTemplateLink} onClick={handleDownloadTemplate}>
                                        <span className={scss.downloadIcon} />
                                        Download Template
                                    </button>
                                </div>

                                <div className={scss.customFile}>
                                    {file ? (
                                        <div className={scss.selectedFileCard}>
                                            <div className={scss.selectedFileIcon}>
                                                <Image
                                                    src="/svgs/reports.svg"
                                                    alt=""
                                                    width={22}
                                                    height={22}
                                                    unoptimized
                                                />
                                            </div>
                                            <div className={scss.selectedFileInfo}>
                                                <strong>{file.name}</strong>
                                                <span>{rows.length > 0 ? 'File ready' : 'Parsing…'}</span>
                                            </div>
                                            <button
                                                type='button'
                                                className={scss.removeFileBtn}
                                                onClick={handleRemoveFileClick}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className={scss.customFileUpload + (!doc.client.id ? ' '+scss.disabled : '') + (displayedStep1Errors.file ? ' '+scss.err : '')}>
                                                <label className={scss.customFile}>
                                                    <input
                                                        name="file"
                                                        type="file"
                                                        accept=".xlsx, .xls"
                                                        onChange={handleFileChangeWrapped}
                                                    />
                                                    <div className={scss.empty_image}>
                                                        <Image
                                                            src="/svgs/reports.svg"
                                                            alt="Empty Image"
                                                            width={26}
                                                            height={26}
                                                            unoptimized
                                                        />
                                                    </div>
                                                    <>
                                                        <p>Browse or drag your file here</p>
                                                        <span>
                                                            Supported formats: .xls, .xlsx<br />
                                                            Maximum file size: 5 MB
                                                        </span>
                                                    </>
                                                </label>
                                            </div>

                                            {!doc.client.id && !displayedStep1Errors.file && (
                                                <div className={scss.disabledHint}>Select a client above to enable file upload.</div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </WizardField>
                        </div>
                    </div>

                    <WizardNav
                        isFirstStep={isFirstStep}
                        isLastStep={false}
                        submitLabel=''
                        nextLabel='Next →'
                        onBack={handleBackStep}
                        onNext={handleNextStep}
                    />
                </div>
            }
            <br />
            </div>
        </ProComponent>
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
export default DAT_File_V;