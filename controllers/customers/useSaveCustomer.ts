import { CustomerErr, CustomerObj } from './types'
import { useRouter } from 'next/router';
import useQueryCustomers from './api/queries'
import useMutationCustomers from './api/mutations'
import useGlobal from '@/controllers/global/useGlobal'
import { ChangeEvent, SyntheticEvent, useEffect, useState } from 'react'
import ValidatorV3 from '@/components/reusables/validation/ValidatorV3'

interface ToastError {
    title: string
    message: string
}

const getErrorToast = (error: any): ToastError => {
    const status = error?.response?.status
    const data = error?.response?.data

    if (!error?.response) {
        return { title: 'Connection problem', message: 'Check your connection and try again.' }
    }

    if (status === 422) {
        const firstFieldError = data?.errors ? Object.values(data.errors)[0] as string | undefined : undefined
        return { title: 'Please verify your information', message: firstFieldError || data?.message || 'Validation failed' }
    }

    if (status === 400) {
        return { title: 'Customer already exists', message: data?.message || 'This customer could not be saved.' }
    }

    if (status === 401) {
        return { title: 'Session expired', message: 'Please log in again.' }
    }

    return { title: 'Something went wrong', message: data?.message || 'An unexpected error occurred. Please try again.' }
}

const useSaveCustomer = () => {
    const {
        handleBlur,
        handleResubmit,
        handleRemoveErr
    } = useGlobal()
    const {
        useGetCustomer,
    } = useQueryCustomers()
    const {
        status,
        customer,
        setStatus,
        setCustomer,

        useCreateCustomer,
        useUpdateCustomer,
    } = useMutationCustomers()
    const router = useRouter()
    const { customerID } = router.query
    const customerIdNumber = Number(customerID)
    const [submitError, setSubmitError] = useState<ToastError | null>(null)
    const [successTitle, setSuccessTitle] = useState('')

    // One idempotency key per create attempt, so a replayed submit maps to the same key.
    useEffect(() => {
        if (!customerID && !customer.customerObj.idempotency_key) {
            setCustomer(prev => ({
                ...prev,
                customerObj: { ...prev.customerObj, idempotency_key: crypto.randomUUID() }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [customerID])

    const fieldValidations = {
        tin: {
            usename: 'TIN No.',
            required: true,
            regex: { pattern: /^\d{3}-\d{3}-\d{3}$/, message: 'TIN number is not a valid TIN number' },
        },
        last_name: { usename: 'Last Name', ifCondition: {
            condition: customer.customerObj.classification === 'INDIVIDUAL',
            required: true
        }},
        first_name: { usename: 'First Name', ifCondition: {
            condition: customer.customerObj.classification === 'INDIVIDUAL',
            required: true
        }},
        email: { usename: 'Email', email: true },
        phone_number: {
            usename: 'Phone',
            regex: { pattern: /^\d{3}-\d{3}-\d{4}$/, message: 'Phone number is not a valid phone number' },
        },
        street: { usename: 'Street', required: true },
        barangay: { usename: 'Barangay', required: true },
        city_municipality: { usename: 'City/Municipality', required: true },
        province: { usename: 'Province', required: true },
        postal_code: {
            usename: 'Postal Code',
            regex: { pattern: /^\d{4}$/, message: 'Postal code must be 4 digits' },
        },
        registered_name: { usename: 'Registered Name', ifCondition: {
            condition: customer.customerObj.classification === 'NON-INDIVIDUAL',
            required: true
        }},
    }

    const { data, isLoading } = useGetCustomer(customerIdNumber, {
        enabled: !!customerID && !isNaN(customerIdNumber)
    })

    const formatPhoneNumber = (value: string) => {
        // remove all non-digits
        const digits = value.replace(/\D/g, "");

        // remove leading 63 if user types it
        let cleaned = digits.startsWith("63") ? digits.slice(2) : digits;

        // limit to 10 digits (PH mobile number, no country code — PH-only field)
        cleaned = cleaned.slice(0, 10);

        const part1 = cleaned.slice(0, 3);  // 926
        const part2 = cleaned.slice(3, 6);  // 123
        const part3 = cleaned.slice(6, 10); // 4567

        let formatted = "";

        if (part1) formatted += part1;
        if (part2) formatted += `-${part2}`;
        if (part3) formatted += `-${part3}`;

        return formatted;
    };
    const formatTIN = (value: string) => {
        // remove non-numeric
        const digits = value.replace(/\D/g, "").slice(0, 9);

        // format: XXX-XXX-XXX
        const parts = digits.match(/.{1,3}/g);
        return parts ? parts.join("-") : "";
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target
        switch (name) {
            case 'classification':
                if (value === 'INDIVIDUAL') {
                    setCustomer({
                        ...customer,
                        customerObj: {
                            ...customer.customerObj,
                            [name]: value,
                            registered_name: ''
                        },
                        customerErr: {}
                    })
                }
                if (value === 'NON-INDIVIDUAL') {
                    setCustomer({
                        ...customer,
                        customerObj: {
                            ...customer.customerObj,
                            [name]: value,
                            last_name: '',
                            first_name: '',
                            middle_name: ''
                        },
                        customerErr: {}
                    })
                }
                return;
            case 'tin':
                setCustomer({
                    ...customer,
                    customerObj: {
                        ...customer.customerObj,
                        tin: formatTIN(value)
                    }
                })
                break;
            case 'phone_number':
                setCustomer({
                    ...customer,
                    customerObj: {
                        ...customer.customerObj,
                        phone_number: formatPhoneNumber(value)
                    }
                })
                break;
            default:
                setCustomer({
                    ...customer,
                    customerObj: {
                        ...customer.customerObj,
                        [name]: value
                    }
                })
                break;
        }
        handleRemoveErr(customer.customerErr, name)
    }

    const handleSelectProvince = (code: string, name: string) => {
        setCustomer({
            ...customer,
            customerObj: {
                ...customer.customerObj,
                province_code: code,
                province: name,
                city_municipality_code: '',
                city_municipality: '',
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(customer.customerErr, 'province')
    }

    const handleSelectCityMunicipality = (code: string, name: string) => {
        setCustomer({
            ...customer,
            customerObj: {
                ...customer.customerObj,
                city_municipality_code: code,
                city_municipality: name,
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(customer.customerErr, 'city_municipality')
    }

    const handleSelectBarangay = (code: string, name: string) => {
        setCustomer({
            ...customer,
            customerObj: {
                ...customer.customerObj,
                barangay_code: code,
                barangay: name,
            }
        })
        handleRemoveErr(customer.customerErr, 'barangay')
    }

    const clearSubmitError = () => setSubmitError(null)

    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status.loader) return
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, customer.customerObj)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setCustomer({
                    ...customer,
                    customerErr: validation_errors as CustomerErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        useCreateCustomer.mutate(customer.customerObj, {
            onSuccess: () => {
                sessionStorage.setItem(
                    'successMessage',
                    JSON.stringify({ title: 'Customer created', message: 'Customer has been created successfully!' })
                )
                setStatus({...status, loader: false})
                router.push('/bookkeeper/users/customers')
            },
            onError: (error: any) => {
                setSubmitError(getErrorToast(error))
                setStatus(prev => ({ ...prev, loader: false }))
            },
        })
    }

    const handleUpdateSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status.loader) return
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, customer.customerObj)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setCustomer({
                    ...customer,
                    customerErr: validation_errors as CustomerErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        useUpdateCustomer.mutate(customer.customerObj, {
            onSuccess: (res) => {
                const { customer } = res
                if (customer?.id) {
                    sessionStorage.setItem(
                        'successMessage',
                        JSON.stringify({ title: 'Customer updated', message: 'Customer has been updated successfully!' })
                    )
                    setStatus({...status, loader: false})
                    router.push(`/bookkeeper/users/customers/${customer.id}`)
                }
            },
            onError: (error: any) => {
                setSubmitError(getErrorToast(error))
                setStatus(prev => ({ ...prev, loader: false }))
            },
        })
    }

    useEffect(() => {
        if (data && customerID) {
            const fetchedCustomer = data as unknown as CustomerObj
            setCustomer(prev => ({
                ...prev,
                customerObj: {
                    ...prev.customerObj,
                    ...fetchedCustomer,
                    id: fetchedCustomer.id || null,
                    // Backend stores tin/phone as digits only — reformat with dashes for display/editing.
                    tin: fetchedCustomer.tin ? formatTIN(fetchedCustomer.tin) : '',
                    phone_number: fetchedCustomer.phone_number ? formatPhoneNumber(fetchedCustomer.phone_number) : '',
                    email: fetchedCustomer.email || '',
                    last_name: fetchedCustomer.last_name || '',
                    first_name: fetchedCustomer.first_name || '',
                    trade_name: fetchedCustomer.trade_name || '',
                    middle_name: fetchedCustomer.middle_name || '',
                    postal_code: fetchedCustomer.postal_code || '',
                    first_address: fetchedCustomer.first_address || '',
                    second_address: fetchedCustomer.second_address || '',
                    classification: fetchedCustomer.classification || '',
                    registered_name: fetchedCustomer.registered_name || '',
                    substreet: fetchedCustomer.substreet || '',
                    street: fetchedCustomer.street || '',
                    barangay: fetchedCustomer.barangay || '',
                    barangay_code: fetchedCustomer.barangay_code || '',
                    city_municipality: fetchedCustomer.city_municipality || '',
                    city_municipality_code: fetchedCustomer.city_municipality_code || '',
                    province: fetchedCustomer.province || '',
                    province_code: fetchedCustomer.province_code || '',
                }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, customerID])

    useEffect(() => {
        const stored = sessionStorage.getItem('successMessage')
        if (stored) {
            let title = ''
            let message = stored
            try {
                const parsed = JSON.parse(stored)
                title = parsed.title || ''
                message = parsed.message || stored
            } catch {}
            setSuccessTitle(title)
            setStatus(prev => ({ ...prev, message }))
            sessionStorage.removeItem('successMessage')
        }
    },[])

    const clearSuccessMessage = () => {
        setSuccessTitle('')
        setStatus(prev => ({ ...prev, message: '' }))
    }

    return {
        // STATES
        status,
        customer,
        isLoading,
        submitError,
        successTitle,

        // SET STATES
        setCustomer,

        // HANDLES
        handleBlur,
        handleSubmit,
        handleChange,
        handleResubmit,
        handleUpdateSubmit,
        clearSubmitError,
        clearSuccessMessage,
        handleSelectProvince,
        handleSelectCityMunicipality,
        handleSelectBarangay,
    }
}

export default useSaveCustomer;
