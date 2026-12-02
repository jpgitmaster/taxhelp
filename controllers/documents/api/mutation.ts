import { useState } from 'react'
import axios, { AxiosError } from "axios";
import api from '@/components/reusables/axios'
import { Status } from '@/controllers/global/types'
import { useMutation } from '@tanstack/react-query'
import { initStatus } from '@/controllers/global/states'
interface DatRecord {
    taxable_month: string
    tin: string
    registered_name: string

    first_name?: string
    last_name?: string
    middle_name?: string

    first_address: string
    second_address: string

    branch_code: string

    exempt_sales?: number
    zero_rated_sales?: number
    vatable_sales?: number

    exempt_purchases?: number
    zero_rated_purchases?: number
    vatable_purchases?: number
    vatable_purchase_of_services?: number
    vatable_purchase_of_capital_goods?: number
    vatable_purchase_of_other_goods?: number

    vat_rate?: number

    atc_code?: string
    amount_of_income_payment?: number
    tax_rate?: number
    amount_of_tax_withheld?: number
}
// Backend error shapes vary: TaxHelpException → errors.message, 422 validation → errors.<field>,
// 429 rate limiter → no `errors` key at all. `error.errors.message` alone breaks on the latter two.
interface ApiError {
  success?: boolean;
  message?: string;
  errors?: Record<string, string>;
}

// Picks a displayable message regardless of which of the above shapes the
// backend actually returned.
export const extractApiErrorMessage = (error: ApiError, fallback = 'Something went wrong. Please try again.') =>
  error.errors?.message
  ?? error.message
  ?? Object.values(error.errors ?? {})[0]
  ?? fallback

interface Payload {
    client_id: number
    month: number
    year: number
    form_type: string
    sub_form_type: string
    records: DatRecord[]
}

const useMutationDocuments = () => {
    const apiVersion = process.env?.NEXT_PUBLIC_API_VERSION
    const [status, setStatus] = useState<Status>(initStatus)

    const useDownloadDatFile = useMutation<
        { data: Blob; filename: string },
        ApiError,
        Payload
    >({
        mutationFn: async (payload) => {
            try {
                const response = await api.post(
                    `/api/${apiVersion}/files/upload-and-download`,
                    payload,
                    {
                        responseType: 'blob',
                    }
                )

                const disposition = response.headers['content-disposition']
                const filename =
                    disposition?.match(/filename="?([^"]+)"?/)?.[1] ??
                    'download.dat'

                return {
                    data: response.data,
                    filename,
                }
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    const axiosError = error as AxiosError<Blob>

                    if (
                        axiosError.response?.data instanceof Blob &&
                        axiosError.response.data.type.includes('application/json')
                    ) {
                        const text = await axiosError.response.data.text()
                        const json: ApiError = JSON.parse(text)

                        throw json
                    }
                }

                throw error
            }
        },
    })

    
    return {
        //STATES
        status,
        
        // SET STATES
        setStatus,

        // MUTATIONS
        useDownloadDatFile
    }
}
export default useMutationDocuments;