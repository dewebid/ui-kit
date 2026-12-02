import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

export type FormLabelPosition = 'top' | 'left'

export interface FormContextValue {
    labelPosition: FormLabelPosition
    labelWidth: string
    isDirty: boolean
    setIsDirty: (dirty: boolean) => void
}

const FormContext = createContext<FormContextValue>({
    labelPosition: 'top',
    labelWidth: '140px',
    isDirty: false,
    setIsDirty: () => {},
})

export const useFormContext = () => useContext(FormContext)

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
    labelPosition?: FormLabelPosition
    labelWidth?: string
    /** Otomatis aktifkan peringatan browser saat refresh/tutup tab jika form telah diisi (default: true) */
    preventUnload?: boolean
    /** Status dirty manual (opsional, otomatis terdeteksi jika tidak diisi) */
    isDirty?: boolean
}

function FormRoot({ 
    labelPosition = 'top', 
    labelWidth = '140px', 
    preventUnload = true,
    isDirty: isDirtyProp,
    children, 
    className, 
    onSubmit, 
    ...props 
}: FormProps) {
    const [autoDirty, setAutoDirty] = useState(false)
    const isSubmittingRef = useRef(false)

    const effectiveIsDirty = isDirtyProp !== undefined ? isDirtyProp : autoDirty

    // 1. Browser Tab Close / Refresh Protection
    useEffect(() => {
        if (!preventUnload || !effectiveIsDirty) return

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isSubmittingRef.current) return
            e.preventDefault()
            e.returnValue = ''
        }

        window.addEventListener('beforeunload', handleBeforeUnload)
        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [preventUnload, effectiveIsDirty])

    const handleUserInteraction = useCallback((e: React.SyntheticEvent) => {
        if (!autoDirty) {
            setAutoDirty(true)
        }
    }, [autoDirty])

    const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
        isSubmittingRef.current = true
        setAutoDirty(false)
        if (onSubmit) {
            onSubmit(e)
        }
    }, [onSubmit])

    return (
        <FormContext.Provider value={{ labelPosition, labelWidth, isDirty: effectiveIsDirty, setIsDirty: setAutoDirty }}>
            <form 
                className={`flex flex-col flex-1 min-h-0 ${className}`} 
                onInputCapture={handleUserInteraction}
                onChangeCapture={handleUserInteraction}
                onSubmit={handleSubmit}
                {...props}
            >
                {children}
            </form>
        </FormContext.Provider>
    )
}
;(FormRoot as any).__isModalLayoutChild = true
export { FormRoot }




