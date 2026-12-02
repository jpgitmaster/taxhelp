import { useState } from 'react'
import { initClient } from '../states'
import { Client, ClientObj } from '../types'
import api from '@/components/reusables/axios'
import { Status } from '@/controllers/global/types'
import { initStatus } from '@/controllers/global/states'
import { useMutation, useQueryClient } from '@tanstack/react-query'
const useMutationClients = () => {
    const queryClient = useQueryClient()
    const apiVersion = process.env?.NEXT_PUBLIC_API_VERSION
    const [client, setClient] = useState<Client>(initClient)
    const [status, setStatus] = useState<Status>(initStatus)
    
    const useCreateClient = useMutation({
        mutationFn: async (client: ClientObj) => {
            const res = await api.post(`/api/${apiVersion}/clients`, {
                tin: client.tin.replace(/-/g, ''),
                email: client.email,
                period: client.period,
                rdo_code: client.rdo_code,
                last_name: client.last_name,
                first_name: client.first_name,
                trade_name: client.trade_name,
                description: client.description,
                middle_name: client.middle_name,
                postal_code: client.postal_code,
                month_end: Number(client.month_end),
                first_address: client.first_address,
                second_address: client.second_address,
                classification: client.classification,
                registered_name: client.registered_name,
                business_nature: client.business_nature,
                substreet: client.substreet,
                street: client.street,
                barangay: client.barangay,
                barangay_code: client.barangay_code,
                city_municipality: client.city_municipality,
                city_municipality_code: client.city_municipality_code,
                province: client.province,
                province_code: client.province_code,
                idempotency_key: client.idempotency_key,
                representative: {
                    email: client.representative_email,
                    phone_number: client.representative_phone.replace(/-/g, ''),
                    last_name: client.representative_last_name,
                    first_name: client.representative_first_name,
                    middle_name: client.representative_middle_name,
                }
            })
            return res.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['clients']
            })
        }
    })

    const useUpdateClient = useMutation({
        mutationFn: async (client: ClientObj) => {
            const res = await api.put(`/api/${apiVersion}/clients/${client.id}`, {
                tin: client.tin.replace(/-/g, ''),
                email: client.email,
                period: client.period,
                rdo_code: client.rdo_code,
                last_name: client.last_name,
                first_name: client.first_name,
                trade_name: client.trade_name,
                description: client.description,
                middle_name: client.middle_name,
                postal_code: client.postal_code,
                month_end: Number(client.month_end),
                first_address: client.first_address,
                second_address: client.second_address,
                classification: client.classification,
                registered_name: client.registered_name,
                business_nature: client.business_nature,
                substreet: client.substreet,
                street: client.street,
                barangay: client.barangay,
                barangay_code: client.barangay_code,
                city_municipality: client.city_municipality,
                city_municipality_code: client.city_municipality_code,
                province: client.province,
                province_code: client.province_code,
                representative: {
                    email: client.representative_email,
                    phone_number: client.representative_phone.replace(/-/g, ''),
                    last_name: client.representative_last_name,
                    first_name: client.representative_first_name,
                    middle_name: client.representative_middle_name,
                }
            })
            return res.data
        },
        onSuccess: (data, variables) => {
            queryClient.setQueryData(
                ['client', variables.id],
                data.client
            )

            queryClient.invalidateQueries({
                queryKey: ['clients']
            })
        }
    });

    const useToggleClientStatus = useMutation({
        mutationFn: async ({ id, isActive }: { id: number, isActive: boolean }) => {
            const res = await api.delete(`/api/${apiVersion}/clients/${id}`, {
                data: { is_active: isActive }
            })
            return res.data
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['clients']
            })
            queryClient.invalidateQueries({
                queryKey: ['client', variables.id]
            })
        }
    })

    return {
        //STATES
        status,
        client,

        // SET STATES
        setStatus,
        setClient,

        // MUTATIONS
        useCreateClient,
        useUpdateClient,
        useToggleClientStatus
    }
}
export default useMutationClients;