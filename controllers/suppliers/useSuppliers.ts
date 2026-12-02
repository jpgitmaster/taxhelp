import { Dayjs } from 'dayjs';
import useQuerySuppliers from './api/queries';
import { useState, useEffect, ChangeEvent, SyntheticEvent } from "react";
import useMutationSuppliers from './api/mutations';
import useGlobal from '@/controllers/global/useGlobal';

const useSuppliers = () => {
    const { handleBlur, handleResubmit } = useGlobal()
    const {
        supplier,
        setSupplier
    } = useMutationSuppliers()

    const {
        filter,
        status,

        setFilter,
        setStatus,

        useGetSuppliers
    } = useQuerySuppliers()
    const [tableWidth, setTableWidth] = useState(0)
    const [successTitle, setSuccessTitle] = useState('')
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
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
    const isActive = appliedStatusFilter === '' ? undefined : appliedStatusFilter === 'active'
    const showAllStatuses = appliedStatusFilter === ''
    const { data, isLoading, isFetching } = useGetSuppliers(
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

    useEffect(() => {
        if(data?.suppliers?.length){
            setSupplier(
                {
                    ...supplier,
                    supplierArr: data.suppliers,
                    totalSuppliers: data.totalSuppliers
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
            try {
                const parsed = JSON.parse(stored)
                title = parsed.title || ''
                message = parsed.message || stored
            } catch {
                // legacy plain-string value — show as message with no title
            }

            setSuccessTitle(title)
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
        setStatus(prev => ({ ...prev, message: '' }))
    }

    return {
        // STATES
        status,
        filter,
        search,
        supplier,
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
        handleStatusFilterChange,
        handleClassificationFilterChange,
        handleCreatedDateChange,
        handleSortChange,
        clearSuccessMessage,

    }
}

export default useSuppliers;
