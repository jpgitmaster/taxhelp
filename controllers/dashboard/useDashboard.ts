import dayjs, { Dayjs } from 'dayjs';
import useQuerySchedules from './api/queries';
import { EventClickArg } from '@fullcalendar/core';
import { DateClickArg } from '@fullcalendar/interaction';
import { ScheduleErr, ScheduleObj } from './types';
import useMutationSchedules from './api/mutations';
import useQueryClients from '../clients/api/queries';
import useGlobal from '@/controllers/global/useGlobal';
import useQueryUsers from '@/controllers/users/api/queries';
import ValidatorV3 from '@/components/reusables/validation/ValidatorV3'

// Rounds up to the next half-hour from now, for a fresh "Add Schedule" default.
const getDefaultTimeRange = (): [Dayjs, Dayjs] => {
    const now = dayjs()
    // Include seconds so e.g. 10:00:45 rounds to 10:30, not 10:00 (already past).
    const totalSecondsPastHour = now.minute() * 60 + now.second()
    const roundedUpMinutes = Math.ceil(totalSecondsPastHour / (30 * 60)) * 30
    const start = now.minute(0).second(0).millisecond(0).add(roundedUpMinutes, 'minute')
    return [start, start.add(1, 'hour')]
}

type EventLike = {
    id: number | null
    title: string;
    start: Date | string;
    end: Date | string | null;
    backgroundColor?: string;
    extendedProps?: EventExtendedProps;
};
type EventExtendedProps = {
    client?: {
        id: number | null,
        last_name: string
        first_name: string
        trade_name: string
        registered_name: string
    }; // or proper client type
    description?: string;
    categoryId?: number;
    categoryName?: string;
    categoryColor?: string;
    // Full ISO datetimes, kept separate from the date-only start/end used for calendar rendering.
    timeFrom?: string;
    timeTo?: string;
};
import { useState, useEffect, ChangeEvent, SyntheticEvent } from "react";



const useDashboard = () => {
    const {
        handleBlur,
        handleResubmit,
        handleRemoveErr
    } = useGlobal()
    // const {
    //     status,
    //     dashboard,

    //     setStatus,
    //     setDashboard,
        
    //     useUpdateSchedule,
    //     useCreateSchedule,
    //     useDeleteSchedule
    // } = useDashboardAPI()
    const {
        status,
        dashboard,
        initScheduleObj,

        setStatus,
        setDashboard,
        
        deleteSchedule,
        createSchedule,
        updateSchedule,
    } = useMutationSchedules()
    const {
        getSchedules,
        getScheduleCategories,
    } = useQuerySchedules()
    const {
        filter: clientFilter,
        setFilter: clientSetFilter,

        getClients
    } = useQueryClients()
    const {
        getUser
    } = useQueryUsers()
    const { data: user } = getUser()
    const [mounted, setMounted] = useState(false)
    const [successTitle, setSuccessTitle] = useState('')
    const [toastType, setToastType] = useState<'success' | 'error'>('success')
    const [isEditMode, setIsEditMode] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [calendarHeight, setCalendarHeight] = useState(500)
    const [displayClients, setDisplayClients] = useState(false)
    const [displayCategory, setDisplayCategory] = useState(false)
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState({
        name: '',
        email: '',
        description: '',
        images: [] as string[],
        review_type: '',
    });
    const [review, setReview] = useState({
        name: '',
        email: '',
        description: '',
        images: [
            "https://example.com/screenshot.png"
        ],
        rating: 5,
        review_type: ''
    })
    const [doc, setDoc] = useState<{
        clientSearch: string
        selectedCategory: {
            id: null | number
            name: string
            color: string
        },
        client: {
            id: number | null,
            last_name: string
            first_name: string
            trade_name: string
            registered_name: string
        },
    }>({
        clientSearch: '',
        selectedCategory: {
            id: null,
            name: '',
            color: '',
        },
        client: {
            id: null,
            last_name: '',
            first_name: '',
            trade_name: '',
            registered_name: '',
        },
    })
    const { data: scheds } = getSchedules()
    const [categorySearch, setCategorySearch] = useState('')
    const { data, isLoading: isLoadingCategories, isFetching: isFetchingCategories } = getScheduleCategories(categorySearch)
    const schedCategories = data?.schedCategories
    const events =
        scheds?.schedules?.map((schedule: ScheduleObj) => ({
            id: schedule.id,
            title: schedule.title,
            client_id: schedule.client_id,
            client: schedule.client,
            // FullCalendar's all-day `end` is exclusive; schedule_date_to is inclusive, so +1 day here.
            start: dayjs(schedule.schedule_date_from).format('YYYY-MM-DD'),
            end: dayjs(schedule.schedule_date_to).add(1, 'day').format('YYYY-MM-DD'),
            backgroundColor: schedule.category?.color,
            borderColor: schedule.category?.color,
            extendedProps: {
                client: schedule.client,
                description: schedule.description,
                categoryId: schedule.category?.id,
                categoryName: schedule.category?.name,
                categoryColor: schedule.category?.color,
                timeFrom: schedule.schedule_date_from,
                timeTo: schedule.schedule_date_to,
            }
        })) || [];
    // `events` feeds the calendar grid and includes past schedules; the sidebar needs future-only.
    const now = dayjs()
    const upcomingEvents = events
        .filter((event: { extendedProps: { timeTo?: string } }) => dayjs(event.extendedProps.timeTo).isAfter(now))
        .sort((a: { extendedProps: { timeFrom?: string } }, b: { extendedProps: { timeFrom?: string } }) =>
            dayjs(a.extendedProps.timeFrom).valueOf() - dayjs(b.extendedProps.timeFrom).valueOf()
        )
    const fieldValidations = {
        title: { usename: 'Title', required: true },
        schedule: { usename: 'Schedule', required: true },
        category: { usename: 'Category', required: true },
        timeFrom: { usename: 'Start Time', required: true },
        timeTo: { usename: 'End Time', required: true },
    }
    const { data: dataClients, isLoading: isLoadingClients, isFetching: isFetchingClients } = getClients(    
        clientFilter.currentPage,
        clientFilter.recordsLimit,
        clientFilter.filter,
        clientFilter.search
    )
    const clientArr = dataClients?.clients;

    const handleOpenReport = (report: any) => {
        setSelectedReport(report);
        setIsReportModalOpen(true);
    };
    const handleDeleteRecord = (id: number) => {
        setStatus({...status, loader: true})
        deleteSchedule.mutate(id, {
            onSuccess: () => {
                setDashboard({
                    ...dashboard,
                    scheduleObj: initScheduleObj
                })
                setSuccessTitle('Schedule deleted')
                setToastType('success')
                setStatus(prev => ({
                    ...prev,
                    loader: false,
                    message: 'Your schedule record has been deleted.'
                }))
                setDoc({
                    clientSearch: '',
                    selectedCategory: {
                        id: null,
                        name: '',
                        color: '',
                    },
                    client: {
                        id: null,
                        last_name: '',
                        first_name: '',
                        trade_name: '',
                        registered_name: '',
                    },
                })
                handleCloseModal()
            },
            onError: () => {
                setSuccessTitle('Something went wrong')
                setToastType('error')
                setStatus(prev => ({ ...prev, loader: false, message: 'Could not delete this schedule. Please try again.' }))
            },
        })
    }

    const openEventModal = (event: EventLike) => {
        const start = event.start ? dayjs(event.start) : null;
        const end = event.end ? dayjs(event.end) : start;

        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
            ...prev.scheduleObj,
                id: event.id,
                title: event.title,
                schedule: start
                    ? [start, (end ?? start).subtract(1, 'day')]
                    : null,
                description: event.extendedProps?.description || '',
                timeFrom: event.extendedProps?.timeFrom ? dayjs(event.extendedProps.timeFrom) : null,
                timeTo: event.extendedProps?.timeTo ? dayjs(event.extendedProps.timeTo) : null,
                // Needed for the validator, not just doc.selectedCategory (display only).
                category: {
                    id: event.extendedProps?.categoryId ?? null,
                    name: event.extendedProps?.categoryName ?? '',
                    color: event.extendedProps?.categoryColor ?? event.backgroundColor ?? ''
                },
            }
        }));

        setDoc(prev => ({
            ...prev,
            selectedCategory: {
                id: event.extendedProps?.categoryId ?? null,
                name: event.extendedProps?.categoryName ?? '',
                color: event.extendedProps?.categoryColor ?? event.backgroundColor ?? ''
            },
            client: event.extendedProps?.client || {
                id: null,
                last_name: '',
                first_name: '',
                trade_name: '',
                registered_name: '',
            }
        }));

        handleOpenModal();
    };
    
    const handleOpenModal = () => {
        // Only a fresh "+ Create Schedule" gets a default time + idempotency key.
        setDashboard(prev => {
            if (prev.scheduleObj.id || prev.scheduleObj.timeFrom) return prev
            const [timeFrom, timeTo] = getDefaultTimeRange()
            return {
                ...prev,
                scheduleObj: {
                    ...prev.scheduleObj,
                    timeFrom,
                    timeTo,
                    idempotency_key: crypto.randomUUID(),
                }
            }
        })
        setIsModalOpen(true);
    }
    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleReviewChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target
        setReview(prev => ({
            ...prev,
            [name]: value
        }))
    }
    
    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target
        if (name === 'search') {
            clientSetFilter(prev => ({
                ...prev,
                search: value,
                currentPage: 1
            }))

            setDoc(prev => ({
                ...prev,
                [name]: value
            }))
            return
        }
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...prev.scheduleObj,
                [name]: value
            }
        }))
        handleRemoveErr(dashboard.scheduleErr, name)
    }

    const handleSelectCategory = (selectedCategory: {
        id: null | number
        name: string,
        color: string
    }) => {
        setDoc({
            ...doc,
            selectedCategory: selectedCategory
        })
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...prev.scheduleObj,
                category: selectedCategory
            }
        }))
        handleRemoveErr(dashboard.scheduleErr, 'category')
    }

    const handleToggle = (dropdown: string) => {
        if(dropdown === 'categories'){
            setDisplayCategory(prevState => !prevState)
        }
    }

    const handleSelectClient = (client: {
        id: number | null,
        tin: string
        last_name: string
        first_name: string
        trade_name: string
        middle_name: string
        classification: string
        registered_name: string
    }) => {
        setDoc({
            ...doc,
            client: client
        })
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...prev.scheduleObj,
                client_id: client.id
            }
        }))
    }

    const handleDate = (
        dates: [Dayjs | null, Dayjs | null] | null,
        // dateStrings: [string, string]
        ) => {
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
            ...prev.scheduleObj,
            schedule: dates
            }
        }))

        handleRemoveErr(dashboard.scheduleErr, 'schedule')
    }

    const handleTimeFrom = (time: Dayjs | null) => {
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...prev.scheduleObj,
                timeFrom: time
            }
        }))

        handleRemoveErr(dashboard.scheduleErr, 'timeFrom')
    }

    const handleTimeTo = (time: Dayjs | null) => {
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...prev.scheduleObj,
                timeTo: time
            }
        }))

        handleRemoveErr(dashboard.scheduleErr, 'timeTo')
    }

    const handleEventClick = (clickInfo: EventClickArg) => {
        const event = clickInfo.event;
        const props = event.extendedProps as EventExtendedProps;

        const start = event.start;
        const end = event.end;

        setDashboard({
            ...dashboard,
            scheduleObj: {
                ...dashboard.scheduleObj,
                id: Number(event.id),
                title: event.title,
                schedule: start
                    ? [
                        dayjs(start),
                        dayjs(end ?? start).subtract(1, 'day')
                    ]
                    : null,
                description: props.description || '',
                timeFrom: props.timeFrom ? dayjs(props.timeFrom) : null,
                timeTo: props.timeTo ? dayjs(props.timeTo) : null,
                // Needed for the validator, not just doc.selectedCategory (display only).
                category: {
                    id: props.categoryId ?? null,
                    name: props.categoryName ?? '',
                    color: props.categoryColor ?? '',
                },
            }
        });

        setDoc({
            ...doc,
            selectedCategory: {
                id: props.categoryId ?? null,
                name: props.categoryName ?? '',
                color: props.categoryColor ?? '',
            },
            client: props.client || {
                id: null,
                last_name: '',
                first_name: '',
                trade_name: '',
                registered_name: '',
            }
        });

        handleOpenModal();
    };

    // Clicking a blank date on the calendar opens a fresh "Add Schedule"
    // pre-filled with that date, instead of requiring the sidebar button.
    const handleDateClick = (info: DateClickArg) => {
        const clicked = dayjs(info.dateStr)
        // "Round up from now" only makes sense for today; other dates default to 9–10am.
        const [timeFrom, timeTo] = clicked.isSame(dayjs(), 'day')
            ? getDefaultTimeRange()
            : [clicked.hour(9).minute(0).second(0), clicked.hour(10).minute(0).second(0)]
        setDashboard(prev => ({
            ...prev,
            scheduleObj: {
                ...initScheduleObj,
                schedule: [clicked, clicked],
                timeFrom,
                timeTo,
                idempotency_key: crypto.randomUUID(),
            }
        }))
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, {
            ...dashboard.scheduleObj,
            category: dashboard.scheduleObj?.category?.name ? dashboard.scheduleObj.category.name : '',
            schedule: dashboard.scheduleObj?.schedule ? String(dashboard.scheduleObj.schedule) : '',
            timeFrom: dashboard.scheduleObj?.timeFrom ? dashboard.scheduleObj.timeFrom.format('HH:mm') : '',
            timeTo: dashboard.scheduleObj?.timeTo ? dashboard.scheduleObj.timeTo.format('HH:mm') : '',
        })
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setDashboard({
                    ...dashboard,
                    scheduleErr: validation_errors as ScheduleErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return () => clearTimeout(timer)
        }
        if(dashboard.scheduleObj.id){
            updateSchedule.mutate(dashboard.scheduleObj, {
                onSuccess: () => {
                    setSuccessTitle('Schedule updated')
                    setToastType('success')
                    setStatus(prev => ({
                        ...prev,
                        loader: false,
                        message: 'Schedule updated successfully.'
                    }))

                    setDashboard({
                        ...dashboard,
                        scheduleObj: initScheduleObj
                    })
                    setDoc({
                        clientSearch: '',
                        selectedCategory: {
                            id: null,
                            name: '',
                            color: '',
                        },
                        client: {
                            id: null,
                            last_name: '',
                            first_name: '',
                            trade_name: '',
                            registered_name: '',
                        },
                    })
                    handleCloseModal()
                },
                onError: (error) => {
                    setSuccessTitle('Something went wrong')
                    setToastType('error')
                    setStatus(prev => ({ ...prev, loader: false, message: error.errors?.message || 'Could not update this schedule. Please try again.' }))
                },
            })
        }else{
            createSchedule.mutate(dashboard.scheduleObj, {
                onSuccess: () => {
                    setSuccessTitle('Schedule created')
                    setToastType('success')
                    setStatus(prev => ({
                        ...prev,
                        loader: false,
                        message: 'Schedule created successfully.'
                    }))
                    setDashboard({
                        ...dashboard,
                        scheduleObj: initScheduleObj
                    })
                    setDoc({
                        clientSearch: '',
                        selectedCategory: {
                            id: null,
                            name: '',
                            color: '',
                        },
                        client: {
                            id: null,
                            last_name: '',
                            first_name: '',
                            trade_name: '',
                            registered_name: '',
                        },
                    })
                    handleCloseModal()
                },
                onError: (error) => {
                    setSuccessTitle('Something went wrong')
                    setToastType('error')
                    setStatus(prev => ({ ...prev, loader: false, message: error.errors?.message || 'Could not create this schedule. Please try again.' }))
                },
            })
        }
    }
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 800) {
                setCalendarHeight(320); // mobile → scroll
            }
        };

        handleResize(); // run on mount
        setMounted(true);
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);

    }, []);

    const clearSuccessMessage = () => {
        setSuccessTitle('')
        setToastType('success')
        setStatus(prev => ({ ...prev, message: '' }))
    }

    return {
        // STATES
        doc,
        user,
        review,
        events,
        upcomingEvents,
        status,
        mounted,
        dashboard,
        clientArr,
        isEditMode,
        isModalOpen,
        successTitle,
        toastType,
        selectedReport,
        displayClients,
        calendarHeight,
        categorySearch,
        displayCategory,
        schedCategories,
        isReportModalOpen,
        clientLoader: isLoadingClients || isFetchingClients,
        categoryLoader: isLoadingCategories || isFetchingCategories,

        // SET STATES
        setDoc,
        setIsEditMode,
        setDashboard,
        openEventModal,
        setCategorySearch,
        setDisplayClients,
        setDisplayCategory,
        setIsReportModalOpen,

        // HANDLES
        handleDate,
        handleTimeFrom,
        handleTimeTo,
        handleBlur,
        handleToggle,
        handleSubmit,
        handleChange,
        handleResubmit,
        handleRemoveErr,
        handleOpenModal,
        handleOpenReport,
        handleCloseModal,
        handleDateClick,
        handleEventClick,
        handleReviewChange,
        handleDeleteRecord,
        handleSelectClient,
        handleSelectCategory,
        clearSuccessMessage,
    }
}

export default useDashboard;