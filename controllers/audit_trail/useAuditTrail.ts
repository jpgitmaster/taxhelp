import { useState, ChangeEvent, SyntheticEvent } from 'react'
import useQueryAuditTrail from './api/queries'

const useAuditTrail = () => {
    const {
        filter,
        setFilter,
        getAuditLogs
    } = useQueryAuditTrail()

    const [search, setSearch] = useState('')
    const [appliedSearch, setAppliedSearch] = useState('')
    const [actionFilter, setActionFilter] = useState('')
    const [appliedActionFilter, setAppliedActionFilter] = useState('')
    const [resourceTypeFilter, setResourceTypeFilter] = useState('')
    const [appliedResourceTypeFilter, setAppliedResourceTypeFilter] = useState('')
    const [sortBy, setSortBy] = useState<string | null>(null)
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

    const { data, isLoading, isFetching } = getAuditLogs(
        filter.currentPage,
        filter.recordsLimit,
        appliedActionFilter,
        appliedResourceTypeFilter,
        appliedSearch,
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

    const handleActionFilterChange = (value: string) => {
        setActionFilter(value)
    }

    const handleResourceTypeFilterChange = (value: string) => {
        setResourceTypeFilter(value)
    }

    const handleSortChange = (field: string | null, order: 'asc' | 'desc') => {
        setSortBy(field)
        setSortOrder(order)
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
    }

    const handleApplyFilters = () => {
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
        setAppliedActionFilter(actionFilter)
        setAppliedResourceTypeFilter(resourceTypeFilter)
    }

    const handleClearFilters = () => {
        setFilter((prev) => ({ ...prev, currentPage: 1 }))
        setActionFilter('')
        setAppliedActionFilter('')
        setResourceTypeFilter('')
        setAppliedResourceTypeFilter('')
    }

    return {
        // STATES
        data,
        filter,
        search,
        actionFilter,
        appliedActionFilter,
        resourceTypeFilter,
        appliedResourceTypeFilter,
        sortBy,
        sortOrder,

        loader: isLoading || isFetching,

        // HANDLES
        handleSearch,
        handleSubmitSearch,
        handlePageChange,
        handlePageSizeChange,
        handleActionFilterChange,
        handleResourceTypeFilterChange,
        handleSortChange,
        handleApplyFilters,
        handleClearFilters,
    }
}

export default useAuditTrail
