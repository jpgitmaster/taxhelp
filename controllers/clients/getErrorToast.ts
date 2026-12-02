export interface ToastError {
    title: string
    message: string
}

const getErrorToast = (error: any): ToastError => {
    const status = error?.response?.status
    const data = error?.response?.data

    if (!error?.response) {
        return { title: 'Connection problem', message: 'Check your connection and try again.' }
    }

    if (status === 404) {
        return { title: 'Client not found', message: data?.message || 'This client no longer exists or you don\'t have access to it.' }
    }

    if (status === 422) {
        const firstFieldError = data?.errors ? Object.values(data.errors)[0] as string | undefined : undefined
        return { title: 'Please verify your information', message: firstFieldError || data?.message || 'Validation failed' }
    }

    if (status === 403) {
        return { title: 'Upgrade required', message: data?.message || 'Your plan does not allow this action.' }
    }

    if (status === 400) {
        return { title: 'Client already exists', message: data?.message || 'This client could not be created.' }
    }

    if (status === 401) {
        return { title: 'Session expired', message: 'Please log in again.' }
    }

    return { title: 'Something went wrong', message: data?.message || 'An unexpected error occurred. Please try again.' }
}

export default getErrorToast
