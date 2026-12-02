import { ClientErr, ClientObj } from './types'
import { useRouter } from 'next/router';
import useQueryClients from './api/queries';
import useMutationClients from './api/mutations';
import useGlobal from '@/controllers/global/useGlobal'
import useQueryUsers from '@/controllers/users/api/queries'
import { useEffect, useRef, useState, ChangeEvent, SyntheticEvent } from 'react'
import ValidatorV3 from '@/components/reusables/validation/ValidatorV3'
import getErrorToast, { ToastError } from './getErrorToast'

const STEP_FIELDS: Record<number, string[]> = {
    1: ['representative_first_name', 'representative_last_name', 'representative_email', 'representative_phone'],
    2: ['tin', 'rdo_code', 'classification', 'period', 'month_end', 'first_name', 'last_name', 'trade_name', 'registered_name', 'email', 'street', 'barangay', 'city_municipality', 'province', 'postal_code'],
}

const useSaveClient = () => {
    const {
        handleBlur,
        handleResubmit,
        handleRemoveErr
    } = useGlobal()
    const {
        filter,
        getClient,
        getClients
    } = useQueryClients()
    const {
        client,
        status,

        setClient,
        setStatus,
        useUpdateClient,
        useCreateClient
    } = useMutationClients()
    const router = useRouter()
    const { clientID } = router.query
    // Derived from the route, not user.app_type, since that can still be loading at submit time.
    const isUsersTree = router.pathname.startsWith('/bookkeeper/users/clients')
    const {
        getUser
    } = useQueryUsers()
    const { data: user } = getUser()
    const [submitError, setSubmitError] = useState<ToastError | null>(null)
    const [successTitle, setSuccessTitle] = useState('')
    const [toastType, setToastType] = useState<'success' | 'error'>('success')
    const validationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Clear any pending validation timer on unmount to avoid setState after unmount.
    useEffect(() => {
        return () => {
            if (validationTimerRef.current) clearTimeout(validationTimerRef.current)
        }
    }, [])

    // One idempotency key per create attempt, so a replayed submit maps to the same key.
    useEffect(() => {
        if (!clientID && !client.clientObj.idempotency_key) {
            setClient(prev => ({
                ...prev,
                clientObj: { ...prev.clientObj, idempotency_key: crypto.randomUUID() }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clientID])

    const { data: dataClient } = getClients(
        filter.currentPage,
        filter.recordsLimit,
        filter.filter,
        filter.search
    )
    const fieldValidations = {
        tin: {
            usename: 'TIN No.',
            required: true,
            regex: { pattern: /^\d{3}-\d{3}-\d{3}$/, message: 'TIN number is not a valid TIN number' },
        },
        last_name: { usename: 'Last Name', ifCondition: {
            condition: client.clientObj.classification === 'INDIVIDUAL',
            required: true
        }},
        first_name: { usename: 'First Name', ifCondition: {
            condition: client.clientObj.classification === 'INDIVIDUAL',
            required: true
        }},
        rdo_code: { usename: 'RDO Code', required: true },
        classification: { usename: 'Taxpayer Classification', required: true },
        period: { usename: 'Accounting Period', required: true },
        month_end: { usename: 'Fiscal Month End', required: true },
        email: { usename: 'Email', required: true, email: true },
        representative_phone: {
            usename: 'Phone',
            required: true,
            regex: { pattern: /^\d{3}-\d{3}-\d{4}$/, message: 'Phone number is not a valid phone number' },
        },
        trade_name: { usename: 'Trade Name', ifCondition: {
            condition: client.clientObj.classification === 'NON-INDIVIDUAL',
            required: true
        }},
        registered_name: { usename: 'Registered Name', ifCondition: {
            condition: client.clientObj.classification === 'NON-INDIVIDUAL',
            required: true
        }},
        street: { usename: 'Street', required: true },
        barangay: { usename: 'Barangay', required: true },
        city_municipality: { usename: 'City/Municipality', required: true },
        province: { usename: 'Province', required: true },
        representative_last_name: { usename: 'Last Name', required: true },
        representative_first_name: { usename: 'First Name', required: true },
        representative_email: { usename: 'Email', required: true, email: true },
        postal_code: {
            usename: 'Postal Code',
            regex: { pattern: /^\d{4}$/, message: 'Postal code must be 4 digits' },
        },
    }

    const validateFields = (fieldNames?: string[]) => {
        const scopedValidations = fieldNames
            ? Object.fromEntries(Object.entries(fieldValidations).filter(([key]) => fieldNames.includes(key)))
            : fieldValidations

        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(scopedValidations, client.clientObj)

        setClient(prev => {
            const nextErr = { ...prev.clientErr }
            Object.keys(scopedValidations).forEach(key => delete nextErr[key])
            return { ...prev, clientErr: { ...nextErr, ...validation_errors } as ClientErr }
        })

        return !validation_has_error
    }

    const validateStep = (step: number) => validateFields(STEP_FIELDS[step])

    const { data, isLoading, isError } = getClient(Number(clientID))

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

        // format: XXX-XXX-XXX-XXX
        const parts = digits.match(/.{1,3}/g);
        return parts ? parts.join("-") : "";
    };
    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target
        const alphaNumeric = /^[a-zA-Z0-9]+$/
        const regexNumericOnly = /^(0|[1-9]\d*)$/
        switch (name) {
            case 'classification':
                if (value === 'INDIVIDUAL') {
                    setClient({
                        ...client,
                        clientObj: {
                            ...client.clientObj,
                            [name]: value,
                            registered_name: ''
                        },
                        clientErr: {}
                    })
                }
                if (value === 'NON-INDIVIDUAL') {
                    setClient({
                        ...client,
                        clientObj: {
                            ...client.clientObj,
                            [name]: value,
                            last_name: '',
                            first_name: '',
                            middle_name: ''
                        },
                        clientErr: {}
                    })
                }
                return;
            case 'month_end':
                if (value === '' || regexNumericOnly.test(value)) {
                    const numericValue = Number(value)
                    const maxMonth =
                        client.clientObj.period === 'FISCAL' ? 11 : 12

                    if (value === '' || numericValue <= maxMonth) {
                        setClient({
                            ...client,
                            clientObj: {
                                ...client.clientObj,
                                [name]: value
                            }
                        })
                    }
                }
                break;
            case 'rdo_code':
                if(value === '' || alphaNumeric.test(value)){
                    setClient({
                        ...client,
                        clientObj: {
                            ...client.clientObj,
                            [name]: value?.toUpperCase()
                        }
                    })
                }
                break;
            case 'tin':
                setClient({
                    ...client,
                    clientObj: {
                        ...client.clientObj,
                        tin: formatTIN(value)
                    }
                })
                break;
            case 'period':
                setClient({
                    ...client,
                    clientObj: {
                        ...client.clientObj,
                        period: value,
                        month_end: value === 'CALENDAR' ? '12' : ''
                    }
                })
                break;
            case 'representative_phone':
                setClient({
                    ...client,
                    clientObj: {
                        ...client.clientObj,
                        representative_phone: formatPhoneNumber(value)
                    }
                })
                break;
            default:
                setClient({
                    ...client,
                    clientObj: {
                        ...client.clientObj,
                        [name]: value
                    }
                })
                break;
        }
        handleRemoveErr(client.clientErr, name)
    }

    const handleSelectRdoCode = (value: string) => {
        setClient({
            ...client,
            clientObj: {
                ...client.clientObj,
                rdo_code: value
            }
        })
        handleRemoveErr(client.clientErr, 'rdo_code')
    }

    const handleSelectProvince = (code: string, name: string) => {
        setClient({
            ...client,
            clientObj: {
                ...client.clientObj,
                province_code: code,
                province: name,
                city_municipality_code: '',
                city_municipality: '',
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(client.clientErr, 'province')
    }

    const handleSelectCityMunicipality = (code: string, name: string) => {
        setClient({
            ...client,
            clientObj: {
                ...client.clientObj,
                city_municipality_code: code,
                city_municipality: name,
                barangay_code: '',
                barangay: '',
            }
        })
        handleRemoveErr(client.clientErr, 'city_municipality')
    }

    const handleSelectBarangay = (code: string, name: string) => {
        setClient({
            ...client,
            clientObj: {
                ...client.clientObj,
                barangay_code: code,
                barangay: name,
            }
        })
        handleRemoveErr(client.clientErr, 'barangay')
    }

    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status.loader) return
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, client.clientObj)
        if (validation_has_error) {
            validationTimerRef.current = setTimeout(() => {
                setClient({
                    ...client,
                    clientErr: validation_errors as ClientErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return
        }

        // CLIENT CREATION
        useCreateClient.mutate(client.clientObj, {
            onSuccess: () => {
                sessionStorage.setItem(
                    'successMessage',
                    JSON.stringify({ title: 'Client created', message: 'Client has been created successfully!' })
                )
                setStatus({...status, loader: false})
                // Rotate the key so a surviving hook instance can't replay it into the next create.
                setClient(prev => ({
                    ...prev,
                    clientObj: { ...prev.clientObj, idempotency_key: crypto.randomUUID() }
                }))
                router.push(isUsersTree ? '/bookkeeper/users/clients' : '/bookkeeper/clients')
            },
            onError: (error: any) => {
                setSubmitError(getErrorToast(error))
                setStatus(prev => ({ ...prev, loader: false }));
            },
        })
    }

    const clearSubmitError = () => setSubmitError(null)

    const handleUpdateSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status.loader) return
        // Guard against submitting before the existing client data has loaded into the form.
        if (isLoading) return
        setStatus({...status, loader: true})
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, client.clientObj)
        if (validation_has_error) {
            validationTimerRef.current = setTimeout(() => {
                setClient({
                    ...client,
                    clientErr: validation_errors as ClientErr
                })
                setStatus({...status, loader: false})
                return false
            }, 500)
            return
        }

        // CLIENT UPDATE
        useUpdateClient.mutate(client.clientObj, {
            onSuccess: (res) => {
                const { client } = res;
                if (client?.id) {
                    sessionStorage.setItem(
                        'successMessage',
                        JSON.stringify({ title: 'Client updated', message: 'Client has been updated successfully!' })
                    );
                    setStatus({...status, loader: false})
                    router.push(isUsersTree
                        ? `/bookkeeper/users/clients/${client.id}`
                        : `/bookkeeper/clients/${client.id}`);
                }
            },
            onError: (error: any) => {
                setSubmitError(getErrorToast(error))
                setStatus(prev => ({ ...prev, loader: false }));
            },
        })
    }

    useEffect(() => {
        if (data && clientID) {
            const fetchedClient = data as unknown as { tin?: string, representative?: ClientObj['representative'] }

            setClient(prev => ({
                ...prev,
                clientObj: {
                    ...prev.clientObj,
                    ...fetchedClient,
                    // Backend stores tin/phone as digits only — reformat with dashes for display/editing.
                    tin: fetchedClient.tin ? formatTIN(fetchedClient.tin) : '',
                    representative_email:
                        fetchedClient.representative?.email || '',
                    representative_phone:
                        fetchedClient.representative?.phone_number
                            ? formatPhoneNumber(fetchedClient.representative.phone_number)
                            : '',
                    representative_last_name:
                        fetchedClient.representative?.last_name || '',
                    representative_first_name:
                        fetchedClient.representative?.first_name || '',
                    representative_middle_name:
                        fetchedClient.representative?.middle_name || '',
                }
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, clientID])

    // Redirect to the list with a toast if the client ID 404s instead of rendering blank fields.
    useEffect(() => {
        if (!isError || !clientID) return

        sessionStorage.setItem(
            'successMessage',
            JSON.stringify({
                title: 'Client not found',
                message: 'That client doesn\'t exist or you don\'t have access to it.',
                type: 'error',
            })
        )

        if (!isUsersTree) {
            router.push('/bookkeeper/clients')
        } else {
            router.push('/bookkeeper/users/clients')
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isError, clientID])

    useEffect(() => {
        const stored = sessionStorage.getItem('successMessage')
        if (stored) {
            let title = ''
            let message = stored
            let type: 'success' | 'error' = 'success'
            try {
                const parsed = JSON.parse(stored)
                title = parsed.title || ''
                message = parsed.message || stored
                type = parsed.type === 'error' ? 'error' : 'success'
            } catch {}
            setSuccessTitle(title)
            setToastType(type)
            setStatus(prev => ({ ...prev, message }))
            sessionStorage.removeItem('successMessage')
        }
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
        isLoading,
        submitError,
        successTitle,
        toastType,
        clients: dataClient?.clients,

        // SET STATES
        setClient,

        // HANDLES
        handleBlur,
        handleSubmit,
        handleChange,
        handleResubmit,
        validateStep,
        handleUpdateSubmit,
        clearSubmitError,
        clearSuccessMessage,
        handleSelectRdoCode,
        handleSelectProvince,
        handleSelectCityMunicipality,
        handleSelectBarangay,

    }
}

export default useSaveClient;