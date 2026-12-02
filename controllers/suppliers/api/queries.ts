import { useState } from 'react'
import { SupplierObj } from '../types'
import api from '@/components/reusables/axios'
import { Status } from '@/controllers/global/types'
import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { initFilter, initStatus } from '@/controllers/global/states'
type UseGetSupplierOptions = Omit<
    UseQueryOptions<SupplierObj, Error>,
    'queryKey' | 'queryFn'
>
const useQuerySuppliers = () => {
    const [filter, setFilter] = useState(initFilter)
    const [status, setStatus] = useState<Status>(initStatus)
    const apiVersion = process.env?.NEXT_PUBLIC_API_VERSION
    
    const useGetSuppliers = (
        page: number,
        limit: number,
        filter: { roleId: string[] | number[] },
        search: string,
        isActive?: boolean,
        showAllStatuses?: boolean,
        classification?: string,
        createdFrom?: string,
        createdTo?: string,
        sortBy?: string | null,
        sortOrder?: 'asc' | 'desc'
    ) => {
        return useQuery({
            queryKey: [
                'suppliers',
                page,
                limit,
                search,
                (filter?.roleId ?? []).join(','),
                isActive ?? null,
                showAllStatuses ?? false,
                classification ?? null,
                createdFrom ?? null,
                createdTo ?? null,
                sortBy ?? null,
                sortOrder ?? 'asc'
            ],
            queryFn: async () => {
                const res = await api({
                    method: 'GET',
                    url: `/api/${apiVersion}/suppliers`,
                    params: {
                        page,
                        search,
                        page_size: limit,
                        filter: JSON.stringify(filter),
                        ...(isActive !== undefined ? { is_active: isActive } : {}),
                        ...(showAllStatuses !== undefined ? { show_all_statuses: showAllStatuses } : {}),
                        ...(classification ? { classification } : {}),
                        ...(createdFrom ? { created_from: createdFrom } : {}),
                        ...(createdTo ? { created_to: createdTo } : {}),
                        ...(sortBy ? { sort_by: sortBy, sort_order: sortOrder || 'asc' } : {})
                    }
                })

                return {
                    suppliers: res.data?.suppliers ?? [],
                    totalSuppliers: res.data?.total ?? 0
                }
            },

            // ✅ keeps previous page while fetching new one
            placeholderData: (prev) => prev,
        })
    }

    const useGetSupplier = (
        id: number,
        options?: UseGetSupplierOptions
    ) => {
        return useQuery<SupplierObj, Error>({
            queryKey: ['supplier', id],
            queryFn: async () => {
                const res = await api({
                    method: 'GET',
                    url: `/api/${apiVersion}/suppliers/${id}`
                })
                return res.data.supplier
            },
            ...options,
        })
    }

    return {
        // STATES
        filter,
        status,
        // SET STATES
        setFilter,
        setStatus,

        // QUERIES
        useGetSupplier,
        useGetSuppliers,

    }
}

export default useQuerySuppliers