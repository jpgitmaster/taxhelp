import dayjs from 'dayjs'
import Image from 'next/image'
import { Dayjs } from 'dayjs'
import { DatePicker, TimePicker } from 'antd'
import { ChangeEvent, Dispatch, KeyboardEvent, SetStateAction, SyntheticEvent } from 'react'
import FormModal from '@/components/reusables/FormModal'
import Loader from '@/components/reusables/RotatingLoader'
import SearchDropdown from '@/components/reusables/SearchDropdown'
import CustomContainer from '@/components/reusables/CustomContainer'
import formatFullName from '@/controllers/clients/formatFullName'
import { ClientObj } from '@/controllers/clients/types'
import { Dashboard } from '@/controllers/dashboard/types'
import WizardField from '@/components/pages/bookkeeper/sales/wizard/WizardField'
import wizardScss from '@/components/pages/bookkeeper/sales/wizard/styles/Wizard.module.scss'
import ScheduleCategoryDropdown from '@/components/pages/bookkeeper/dashboard/ScheduleCategoryDropdown'
import scss from '@/pages/bookkeeper/dashboard/styles/Dashboard.module.scss'

const { RangePicker } = DatePicker

interface PropsDefinition {
    open: boolean
    onCancel(): void
    dashboard: Dashboard
    isEditMode: boolean
    isPro: boolean
    loader: boolean
    doc: {
        clientSearch: string
        selectedCategory: { id: null | number, name: string, color: string }
        client: {
            id: number | null,
            last_name: string
            first_name: string
            trade_name: string
            registered_name: string
        },
    }
    clientArr?: ClientObj[]
    clientLoader: boolean
    categorySearch: string
    categoryLoader: boolean
    displayCategory: boolean
    schedCategories: { id: number, name: string, color: string }[] | undefined
    setIsEditMode(value: boolean): void
    setCategorySearch: Dispatch<SetStateAction<string>>
    setDisplayCategory: Dispatch<SetStateAction<boolean>>
    handleBlur(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>): void
    handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void
    handleResubmit(event: KeyboardEvent<HTMLButtonElement>): void
    handleSubmit(event: SyntheticEvent<HTMLFormElement>): void
    handleDate(dates: [Dayjs | null, Dayjs | null] | null): void
    handleTimeFrom(time: Dayjs | null): void
    handleTimeTo(time: Dayjs | null): void
    handleToggle(dropdown: string): void
    handleSelectClient(client: ClientObj): void
    handleSelectCategory(selectedCategory: { name: string, color: string }): void
    handleDeleteRecord(id: number): void
}

// Friendly label for the read-only Schedule view ("Dec 02, 2026 – Dec 04,
// 2026", collapsed to a single date when the range is one day).
// Display-only — stored values stay plain dates.
const formatScheduleLabel = (schedule: [Dayjs | null, Dayjs | null] | null) => {
    const start = schedule?.[0]
    const end = schedule?.[1]
    if (start && end && start.isSame(end, 'day')) return start.format('MMM DD, YYYY')
    return `${start?.format('MMM DD, YYYY') ?? ''} – ${end?.format('MMM DD, YYYY') ?? ''}`
}

const ScheduleFormModal = ({
    open,
    onCancel,
    dashboard,
    isEditMode,
    isPro,
    loader,
    doc,
    clientArr,
    clientLoader,
    categorySearch,
    categoryLoader,
    displayCategory,
    schedCategories,
    setIsEditMode,
    setCategorySearch,
    setDisplayCategory,
    handleBlur,
    handleChange,
    handleResubmit,
    handleSubmit,
    handleDate,
    handleTimeFrom,
    handleTimeTo,
    handleToggle,
    handleSelectClient,
    handleSelectCategory,
    handleDeleteRecord,
}: PropsDefinition) => {
    const displayText =
        ((doc.client.registered_name || '') ||
            (doc.client.first_name ? `${doc.client.first_name} ${doc.client.last_name}` : '')) +
        (doc.client.trade_name ? ` - ${doc.client.trade_name}` : '')

    const isViewMode = !!dashboard.scheduleObj.id && !isEditMode

    return (
        <FormModal open={open} width={520} onCancel={onCancel}>
            <div className={scss.addSchedule}>
                <h3 className={scss.addSchedLbl}>
                    {!dashboard.scheduleObj.id ? 'Add' : isEditMode ? 'Edit' : 'View'}  Schedule
                </h3>
                {
                    isViewMode ? (
                        <div className={wizardScss.fieldGrid}>
                            <WizardField span={12} label='Title'>
                                <input type='text' readOnly disabled value={dashboard.scheduleObj.title} />
                            </WizardField>
                            <WizardField span={12} label='Schedule'>
                                <input
                                    type='text'
                                    readOnly
                                    disabled
                                    value={
                                        formatScheduleLabel(dashboard.scheduleObj.schedule) +
                                        (dashboard.scheduleObj.timeFrom && dashboard.scheduleObj.timeTo
                                            ? ', ' + dashboard.scheduleObj.timeFrom.format('h:mma') + ' – ' + dashboard.scheduleObj.timeTo.format('h:mma')
                                            : '')
                                    }
                                />
                            </WizardField>
                            <WizardField span={12} label='Category'>
                                <div className={scss.viewCategoryValue}>
                                    <span className={scss.dot} style={{ backgroundColor: doc.selectedCategory.color }} />
                                    {doc.selectedCategory.name}
                                </div>
                            </WizardField>
                            <WizardField span={12} label='Client'>
                                <input type='text' readOnly disabled value={displayText} />
                            </WizardField>
                            <WizardField span={12} label='Agenda'>
                                <input type='text' readOnly disabled value={dashboard.scheduleObj.description} />
                            </WizardField>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className={scss.schedForm}>
                            { loader && <Loader scss={scss} position='absolute' />}
                            <div className={scss.cards}>
                                <CustomContainer
                                    scss={scss}
                                    plainLabel
                                    width={100}
                                    required={true}
                                    label='Title'
                                    labelFor='title'
                                    err={dashboard.scheduleErr.title as string}
                                >
                                    <input
                                        type='text'
                                        id='title'
                                        name='title'
                                        value={dashboard.scheduleObj.title}
                                        onKeyUp={handleBlur}
                                        onChange={handleChange}
                                    />
                                </CustomContainer>
                                <CustomContainer
                                    scss={scss}
                                    plainLabel
                                    width={100}
                                    required={true}
                                    label='Schedule'
                                    labelFor='schedule'
                                    err={(dashboard.scheduleErr.schedule || dashboard.scheduleErr.timeFrom || dashboard.scheduleErr.timeTo) as string}
                                >
                                    <div className={scss.timeChipsRow}>
                                        {
                                            isPro ? (
                                                <RangePicker
                                                    suffixIcon={''}
                                                    format='MMM DD, YYYY'
                                                    inputReadOnly
                                                    separator={<span className={scss.chipSep}>–</span>}
                                                    className={
                                                        scss.scheduleChips +
                                                        (dashboard.scheduleErr.schedule ? ' '+scss.chipErr : '')
                                                    }
                                                    onChange={handleDate}
                                                    value={dashboard.scheduleObj.schedule}
                                                    disabledDate={(current) => {
                                                        return current && current < dayjs().startOf('day');
                                                    }}
                                                />
                                            ) : (
                                                <DatePicker
                                                    suffixIcon={''}
                                                    format='MMM DD, YYYY'
                                                    inputReadOnly
                                                    placeholder='Select date'
                                                    className={
                                                        scss.scheduleChips +
                                                        (dashboard.scheduleErr.schedule ? ' '+scss.chipErr : '')
                                                    }
                                                    onChange={(date) => {
                                                        handleDate([date, date])
                                                    }}
                                                    value={dashboard.scheduleObj.schedule?.[0]}
                                                    disabledDate={(current) => {
                                                        return current && current < dayjs().startOf('day');
                                                    }}
                                                />
                                            )
                                        }
                                        <TimePicker
                                            suffixIcon={''}
                                            format='h:mma'
                                            minuteStep={15}
                                            inputReadOnly
                                            placeholder='Start time'
                                            className={
                                                scss.scheduleChips + ' ' + scss.timeChip +
                                                (dashboard.scheduleErr.timeFrom ? ' '+scss.chipErr : '')
                                            }
                                            onChange={handleTimeFrom}
                                            value={dashboard.scheduleObj.timeFrom}
                                        />
                                        <span className={scss.chipSep}>–</span>
                                        <TimePicker
                                            suffixIcon={''}
                                            format='h:mma'
                                            minuteStep={15}
                                            inputReadOnly
                                            placeholder='End time'
                                            className={
                                                scss.scheduleChips + ' ' + scss.timeChip +
                                                (dashboard.scheduleErr.timeTo ? ' '+scss.chipErr : '')
                                            }
                                            onChange={handleTimeTo}
                                            value={dashboard.scheduleObj.timeTo}
                                        />
                                    </div>
                                </CustomContainer>
                                <CustomContainer
                                    scss={scss}
                                    plainLabel
                                    width={100}
                                    required={true}
                                    label='Category'
                                    labelFor='category'
                                    err={dashboard.scheduleErr.category as string}
                                >
                                    <ScheduleCategoryDropdown
                                        doc={doc}
                                        categorySearch={categorySearch}
                                        categoryLoader={categoryLoader}
                                        displayCategory={displayCategory}
                                        schedCategories={schedCategories || []}
                                        err={dashboard.scheduleErr.category ? true : false}
                                        setCategorySearch={setCategorySearch}
                                        setDisplayCategory={setDisplayCategory}

                                        handleToggle={handleToggle}
                                        handleSelectCategory={handleSelectCategory}
                                    />
                                </CustomContainer>
                                <CustomContainer
                                    scss={scss}
                                    plainLabel
                                    width={100}
                                    label='Client'
                                    labelFor='client'
                                    err={dashboard.scheduleErr.client as string}
                                >
                                    <SearchDropdown
                                        value={doc.client.id ? String(doc.client.id) : ''}
                                        placeholder='Search by Client Name or TIN'
                                        emptyLabel='No client found.'
                                        loading={clientLoader}
                                        triggerClassName={scss.searchDropdownTrigger}
                                        options={(clientArr || []).filter((client: ClientObj) => client.id).map((client: ClientObj) => ({
                                            value: String(client.id),
                                            label: client.registered_name || formatFullName(client.first_name, client.last_name),
                                            sublabel: client.trade_name,
                                        }))}
                                        onSelect={(value) => {
                                            const client = clientArr?.find((c: ClientObj) => String(c.id) === value)
                                            if (client) handleSelectClient(client)
                                        }}
                                    />
                                </CustomContainer>
                                <CustomContainer
                                    scss={scss}
                                    plainLabel
                                    width={100}
                                    label='Agenda'
                                    labelFor='description'
                                    err={dashboard.scheduleErr.description as string}
                                >
                                    <textarea
                                        id='description'
                                        name='description'
                                        maxLength={1000}
                                        style={{minHeight: '100px', resize: 'none'}}
                                        value={dashboard.scheduleObj.description}
                                        onKeyUp={handleBlur}
                                        onChange={handleChange}
                                    />
                                </CustomContainer>
                            </div>
                            {
                                !dashboard.scheduleObj.id &&
                                <button type='submit' className={scss.button+' '+scss.btnblue} style={{display: 'block', maxWidth: '300px', margin: '20px auto 0'}} onKeyDown={handleResubmit}>
                                    Save Schedule
                                </button>
                            }
                            {
                                isEditMode &&
                                <div className={scss.actionsFoot}>
                                    <button type='button' className={scss.action+' '+scss.back}
                                        onClick={() => setIsEditMode(false)}
                                    >
                                        <span>← Back</span>
                                    </button>
                                    <button type='submit' className={scss.action+' '+scss.edit} onKeyDown={handleResubmit}>
                                        <span>Save Changes</span>
                                    </button>
                                </div>
                            }
                        </form>
                    )
                }
                {
                    isViewMode &&
                    <>
                        <div className={scss.actionsFoot}>
                            <button type='button' className={scss.action+' '+scss.edit}
                                onClick={() => setIsEditMode(true)}
                            >
                                <Image src='/svgs/edit.svg' alt='Edit' priority width={20} height={20} unoptimized={true} />
                                <span>Edit</span>
                            </button>
                            <button type='button' className={scss.action+' '+scss.delete}
                                onClick={() => handleDeleteRecord(Number(dashboard.scheduleObj.id))}
                            >
                                <Image src='/svgs/delete.svg' alt='Delete' priority width={18} height={18} unoptimized={true} />
                                <span>Delete</span>
                            </button>
                        </div>
                        <span className={scss.permanentNote}>Deleting is permanent and cannot be undone.</span>
                    </>
                }
            </div>
        </FormModal>
    )
}

export default ScheduleFormModal
