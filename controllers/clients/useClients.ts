import { Dayjs } from 'dayjs';
import useQueryClients from './api/queries';
import { useState, useEffect, ChangeEvent, SyntheticEvent } from "react";
import useMutationClients from './api/mutations';
import useQueryUsers from '@/controllers/users/api/queries';
import useGlobal from '@/controllers/global/useGlobal';
import getErrorToast from './getErrorToast';

const useClients = () => {
    const { handleBlur, handleResubmit } = useGlobal()
    const {
        filter,
        status,

        setFilter,
        setStatus,

        getClients
    } = useQueryClients()
    const {
        client,
        setClient,
        useToggleClientStatus
    } = useMutationClients()
    const {
        getUser
    } = useQueryUsers()
    const { data: user } = getUser()
    const [tableWidth, setTableWidth] = useState(0)
    const [successTitle, setSuccessTitle] = useState('')
    const [toastType, setToastType] = useState<'success' | 'error'>('success')
    const [search, setSearch] = useState('')
    const [appliedSearch, setAppliedSearch] = useState('')
    const [status_filter, setStatusFilter] = useState<'' | 'active' | 'inactive'>('')
    const [appliedStatusFilter, setAppliedStatusFilter] = useState<'' | 'active' | 'inactive'>('')
    const [classificationFilter, setClassificationFilter] = useState('')
    const [appliedClassificationFilter, setAppliedClassificationFilter] = useState('')
    const [createdFrom, setCreatedFrom] = useState<Dayjs | null>(null)
    const [createdTo, setCreatedTo] = useState<Dayjs | null>(null)
    const [appliedCreatedFrom, setAppliedCreatedFrom] = useState<Dayjs | null>(null)
    const [appliedCreatedTo, setAppliedCreatedTo] = useState<Dayjs | null>(null)
    const [sortBy, setSortBy] = useState<string | null>(null)
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
    const isActive = appliedStatusFilter === '' ? undefined : appliedStatusFilter === 'active'
    const showAllStatuses = appliedStatusFilter === ''
    const { data, isLoading, isFetching } = getClients(
        filter.currentPage,
        filter.recordsLimit,
        filter.filter,
        appliedSearch,
        isActive,
        showAllStatuses,
        appliedClassificationFilter || undefined,
        appliedCreatedFrom ? appliedCreatedFrom.format('YYYY-MM-DD') : undefined,
        appliedCreatedTo ? appliedCreatedTo.format('YYYY-MM-DD') : undefined,
        sortBy,
        sortOrder
    )

    const handlePageChange = (current: number) => {
        setFilter((prev) => ({
            ...prev,
            currentPage: current
        }))
    }

    const handlePageSizeChange = (pageSize: number) => {
        setFilter((prev) => ({
            ...prev,
            recordsLimit: pageSize,
            currentPage: 1
        }))
    }

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
    }

    const handleSubmitSearch = (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
        setAppliedSearch(search)
    }

    const handleStatusFilterChange = (value: '' | 'active' | 'inactive') => {
        setStatusFilter(value)
    }

    const handleClassificationFilterChange = (value: string) => {
        setClassificationFilter(value)
    }

    const handleCreatedDateChange = (date: Dayjs | null, which: 'from' | 'to') => {
        if (which === 'from') {
            setCreatedFrom(date)
            setCreatedTo(null)
        } else {
            setCreatedTo(date)
        }
    }

    const handleSortChange = (field: string | null, order: 'asc' | 'desc') => {
        setSortBy(field)
        setSortOrder(order)
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
    }

    const handleApplyFilters = () => {
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
        setAppliedStatusFilter(status_filter)
        setAppliedClassificationFilter(classificationFilter)
        setAppliedCreatedFrom(createdFrom)
        setAppliedCreatedTo(createdTo)
    }

    const handleClearFilters = () => {
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
        setStatusFilter('')
        setAppliedStatusFilter('')
        setClassificationFilter('')
        setAppliedClassificationFilter('')
        setCreatedFrom(null)
        setCreatedTo(null)
        setAppliedCreatedFrom(null)
        setAppliedCreatedTo(null)
    }

    const handleToggleStatus = (id: number, nextIsActive: boolean) => {
        useToggleClientStatus.mutate({ id, isActive: nextIsActive }, {
            onSuccess: () => {
                setSuccessTitle(nextIsActive ? 'Client activated' : 'Client deactivated')
                setToastType('success')
                setStatus(prev => ({
                    ...prev,
                    message: nextIsActive
                        ? 'Client has been activated successfully!'
                        : 'Client has been deactivated successfully!'
                }))
            },
            onError: (error) => {
                const { title, message } = getErrorToast(error)
                setSuccessTitle(title)
                setToastType('error')
                setStatus(prev => ({ ...prev, message }))
            },
        })
    }

    useEffect(() => {
        // Check `data`, not `data.clients.length` — a zero-result query must still update the table.
        if (data) {
            setClient(
                {
                    ...client,
                    clientArr: data.clients,
                    totalClients: data.totalClients
                }
            )
        }
    }, [data])

    useEffect(() => {
        setFilter(prev => ({ ...prev, recordsLimit: 10 }))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (typeof window === 'undefined') return

        const main = document.querySelector('main')
        if (!main) return

        const updateTableWidth = () => {
            const rect = main.getBoundingClientRect()
            setTableWidth(Math.max(0, Math.floor(rect.width) - 40))
        }

        updateTableWidth()
        const observer = new ResizeObserver(updateTableWidth)
        observer.observe(main)

        const stored = sessionStorage.getItem('successMessage');
        if (stored) {
            let title = ''
            let message = stored
            let type: 'success' | 'error' = 'success'
            try {
                const parsed = JSON.parse(stored)
                title = parsed.title || ''
                message = parsed.message || stored
                type = parsed.type === 'error' ? 'error' : 'success'
            } catch {
                // legacy plain-string value — show as message with no title
            }

            setSuccessTitle(title)
            setToastType(type)
            setStatus(prev => ({
                ...prev,
                message
            }))
            sessionStorage.removeItem('successMessage')
        }

        return () => observer.disconnect()
    },[])

    const clearSuccessMessage = () => {
        setSuccessTitle('')
        setToastType('success')
        setStatus(prev => ({ ...prev, message: '' }))
    }
    return {
        // STATES
        user,
        client,
        status,
        filter,
        search,
        tableWidth,
        statusFilter: status_filter,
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
        loader: isLoading || isFetching,

        // SET STATES
        setFilter,

        // HANDLES
        handleBlur,
        handleSearch,
        handleResubmit,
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

    }
}

export default useClients;
