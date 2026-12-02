import { SupplierErr, SupplierObj } from './types'
import { useRouter } from 'next/router';
import useQuerySuppliers from './api/queries'
import useMutationSuppliers from './api/mutations'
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
        return { title: 'Supplier already exists', message: data?.message || 'This supplier could not be saved.' }
    }

    if (status === 401) {
        return { title: 'Session expired', message: 'Please log in again.' }
    }

    return { title: 'Something went wrong', message: data?.message || 'An unexpected error occurred. Please try again.' }
}

const useSaveSupplier = () => {
    const {
        handleBlur,
        handleResubmit,
        handleRemoveErr
    } = useGlobal()
    const {
        useGetSupplier,
    } = useQuerySuppliers()
    const {
        status,
        supplier,
        setStatus,
        setSupplier,

        useCreateSupplier,
        useUpdateSupplier,
    } = useMutationSuppliers()
    const router = useRouter()
    const { supplierID } = router.query
    const supplierIdNumber = Number(supplierID)
    const [submitError, setSubmitError] = useState<ToastError | null>(null)
    const [successTitle, setSuccessTitle] = useState('')

    // One idempotency key per create attempt, so a replayed submit maps to the same key.
    useEffect(() => {
        if (!supplierID && !supplier.supplierObj.idempotency_key) {
            setSupplier(prev => ({
                ...prev,
                supplierObj: { ...prev.supplierObj, idempotency_key: crypto.randomUUID() }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [supplierID])

    const fieldValidations = {
        tin: {
            usename: 'TIN No.',
            required: true,
            regex: { pattern: /^\d{3}-\d{3}-\d{3}$/, message: 'TIN number is not a valid TIN number' },
        },
        last_name: { usename: 'Last Name', ifCondition: {
            condition: supplier.supplierObj.classification === 'INDIVIDUAL',
            required: true
        }},
        first_name: { usename: 'First Name', ifCondition: {
            condition: supplier.supplierObj.classification === 'INDIVIDUAL',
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
            condition: supplier.supplierObj.classification === 'NON-INDIVIDUAL',
            required: true
        }},
    }

    const { data, isLoading } = useGetSupplier(supplierIdNumber, {
        enabled: !!supplierID && !isNaN(supplierIdNumber)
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
                    setSupplier({
                        ...supplier,
                        supplierObj: {
                            ...supplier.supplierObj,
                            [name]: value,
                            registered_name: ''
                        },
                        supplierErr: {}
                    })
                }
                if (value === 'NON-INDIVIDUAL') {
                    setSupplier({
                        ...supplier,
                        supplierObj: {
                            ...supplier.supplierObj,
                            [name]: value,
                            last_name: '',
                            first_name: '',
                            middle_name: ''
                        },
                        supplierErr: {}
                    })
                }
                return;
            case 'tin':
                setSupplier({
                    ...supplier,
                    supplierObj: {
                        ...supplier.supplierObj,
                        tin: formatTIN(value)
                    }
                })
                break;
            case 'phone_number':
                setSupplier({
                    ...supplier,
                    supplierObj: {
                        ...supplier.supplierObj,
                        phone_number: formatPhoneNumber(value)
                    }
                })
                break;
            default:
                setSupplier({
                    ...supplier,
                    supplierObj: {
                        ...supplier.supplierObj,
                        [name]: value
                    }
                })
                break;
        }
        handleRemoveErr(supplier.supplierErr, name)
    }

    const handleSelectProvince = (code: string, name: string) => {
        setSupplier({
            ...supplier,
            supplierObj: {
                ...supplier.supplierObj,
                province_code: code,
                province: name,
                city_municipality_code: '',
                city_municipality: '',
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(supplier.supplierErr, 'province')
    }

    const handleSelectCityMunicipality = (code: string, name: string) => {
        setSupplier({
            ...supplier,
            supplierObj: {
                ...supplier.supplierObj,
                city_municipality_code: code,
                city_municipality: name,
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(supplier.supplierErr, 'city_municipality')
    }

    const handleSelectBarangay = (code: string, name: string) => {
        setSupplier({
            ...supplier,
            supplierObj: {
                ...supplier.supplierObj,
                barangay_code: code,
                barangay: name,
            }
        })
        handleRemoveErr(supplier.supplierErr, 'barangay')
    }

    const clearSubmitError = () => setSubmitError(null)

    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status.loader) return
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, supplier.supplierObj)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setSupplier({
                    ...supplier,
                    supplierErr: validation_errors as SupplierErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        useCreateSupplier.mutate(supplier.supplierObj, {
            onSuccess: () => {
                sessionStorage.setItem(
                    'successMessage',
                    JSON.stringify({ title: 'Supplier created', message: 'Supplier has been created successfully!' })
                )
                setStatus({...status, loader: false})
                router.push('/bookkeeper/users/suppliers')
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
        } = ValidatorV3(fieldValidations, supplier.supplierObj)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setSupplier({
                    ...supplier,
                    supplierErr: validation_errors as SupplierErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        useUpdateSupplier.mutate(supplier.supplierObj, {
            onSuccess: (res) => {
                const { supplier } = res
                if (supplier?.id) {
                    sessionStorage.setItem(
                        'successMessage',
                        JSON.stringify({ title: 'Supplier updated', message: 'Supplier has been updated successfully!' })
                    )
                    setStatus({...status, loader: false})
                    router.push(`/bookkeeper/users/suppliers/${supplier.id}`)
                }
            },
            onError: (error: any) => {
                setSubmitError(getErrorToast(error))
                setStatus(prev => ({ ...prev, loader: false }))
            },
        })
    }

    useEffect(() => {
        if (data && supplierID) {
            const fetchedSupplier = data as unknown as SupplierObj
            setSupplier(prev => ({
                ...prev,
                supplierObj: {
                    ...prev.supplierObj,
                    ...fetchedSupplier,
                    id: fetchedSupplier.id || null,
                    // Backend stores tin/phone as digits only — reformat with dashes for display/editing.
                    tin: fetchedSupplier.tin ? formatTIN(fetchedSupplier.tin) : '',
                    phone_number: fetchedSupplier.phone_number ? formatPhoneNumber(fetchedSupplier.phone_number) : '',
                    email: fetchedSupplier.email || '',
                    last_name: fetchedSupplier.last_name || '',
                    first_name: fetchedSupplier.first_name || '',
                    trade_name: fetchedSupplier.trade_name || '',
                    middle_name: fetchedSupplier.middle_name || '',
                    postal_code: fetchedSupplier.postal_code || '',
                    first_address: fetchedSupplier.first_address || '',
                    second_address: fetchedSupplier.second_address || '',
                    classification: fetchedSupplier.classification || '',
                    registered_name: fetchedSupplier.registered_name || '',
                    substreet: fetchedSupplier.substreet || '',
                    street: fetchedSupplier.street || '',
                    barangay: fetchedSupplier.barangay || '',
                    barangay_code: fetchedSupplier.barangay_code || '',
                    city_municipality: fetchedSupplier.city_municipality || '',
                    city_municipality_code: fetchedSupplier.city_municipality_code || '',
                    province: fetchedSupplier.province || '',
                    province_code: fetchedSupplier.province_code || '',
                }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, supplierID])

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
        supplier,
        isLoading,
        submitError,
        successTitle,

        // SET STATES
        setSupplier,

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

export default useSaveSupplier;
