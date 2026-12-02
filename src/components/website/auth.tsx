import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { InputPassword, InputEmail, InputErrorText } from '../ui/form'
import { InputCode } from '../ui/input-code'
import { Alert } from '../ui/alert'
import { Checkbox } from '../ui/form'
export interface AuthSocialProvider {
  id: string
  name: string
  icon: React.ReactNode
  onClick?: () => void
}

export interface AuthProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSubmit' | 'title'> {
  type?: 'login' | 'register' | 'otp' | 'verification' | 'forgot-password'
  template?: 'split' | 'card' | 'minimal'
  mobileFullWidth?: boolean

  title?: React.ReactNode
  subtitle?: React.ReactNode
  logo?: React.ReactNode
  termsNode?: React.ReactNode
  coverImage?: string
  coverContent?: React.ReactNode

  isLoading?: boolean
  error?: React.ReactNode
  errorTitle?: string
  success?: React.ReactNode
  successTitle?: string

  fieldErrors?: Record<string, string>

  onSubmit?: (e: React.FormEvent) => void
  onResendOtp?: () => void

  loginUrl?: string
  registerUrl?: string
  forgotPasswordUrl?: string

  otpLength?: number
  otpPattern?: RegExp

  socialProviders?: AuthSocialProvider[]

  submitText?: string
  children?: React.ReactNode
}

export function Auth({
  type = 'login',
  template = 'card',
  mobileFullWidth = false,
  title,
  subtitle,
  logo,
  termsNode,
  coverImage,
  coverContent,
  isLoading = false,
  error,
  errorTitle,
  success,
  successTitle,
  fieldErrors,
  onSubmit,
  onResendOtp,
  loginUrl = '#',
  registerUrl = '#',
  forgotPasswordUrl = '#',
  otpLength = 6,
  otpPattern,
  socialProviders,
  submitText,
  children,
  className,
  ...props
}: AuthProps) {

  const [otpValue, setOtpValue] = React.useState('')
  const idPrefix = React.useId()
  const emailId = `${idPrefix}-email`
  const passwordId = `${idPrefix}-password`
  const nameId = `${idPrefix}-name`
  const rememberId = `${idPrefix}-remember`

  const defaultTitle = React.useMemo(() => {
    if (title) return title;
    switch (type) {
      case 'login': return 'Welcome back'
      case 'register': return 'Create an account'
      case 'otp': return 'Verify your email'
      case 'verification': return 'Account Verification'
      case 'forgot-password': return 'Reset password'
      default: return 'Authentication'
    }
  }, [type, title])

  const defaultSubtitle = React.useMemo(() => {
    if (subtitle) return subtitle;
    switch (type) {
      case 'login': return 'Enter your credentials to access your account'
      case 'register': return 'Sign up to get started with our platform'
      case 'otp': return 'We sent a 6-digit code to your email'
      case 'verification': return 'Complete the steps below to verify your account'
      case 'forgot-password': return 'Enter your email to receive a password reset link'
      default: return ''
    }
  }, [type, subtitle])

  const defaultSubmitText = React.useMemo(() => {
    if (submitText) return submitText;
    switch (type) {
      case 'login': return 'Sign In'
      case 'register': return 'Sign Up'
      case 'otp': return 'Verify Code'
      case 'verification': return 'Continue'
      case 'forgot-password': return 'Send Reset Link'
      default: return 'Submit'
    }
  }, [type, submitText])

  const [internalErrors, setInternalErrors] = React.useState<Record<string, string>>({})
  const [registerPassword, setRegisterPassword] = React.useState('')

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const form = e.currentTarget
    if (!form.checkValidity()) {
      const newErrors: Record<string, string> = {}
      const elements = Array.from(form.elements) as (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]
      for (const el of elements) {
        if (!el.validity.valid && el.name) {
          newErrors[el.name] = el.validationMessage
        }
      }
      setInternalErrors(newErrors)
      return
    }
    setInternalErrors({})

    if (type === 'otp') {
      const isValid = otpValue.length === otpLength
      if (!isValid) return
    }
    onSubmit?.(e as React.FormEvent)
  }

  const errors = { ...internalErrors, ...fieldErrors }

  const renderSocials = () => {
    if (!socialProviders || socialProviders.length === 0) return null;
    return (
      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[color:var(--color-border)]" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-[var(--color-background)] px-2 text-[color:var(--color-muted-foreground)]">
              Or continue with
            </span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {socialProviders.map((provider) => (
            <Button
              key={provider.id}
              variant="outline"
              className="w-full bg-[var(--color-background)]"
              onClick={provider.onClick}
              disabled={isLoading}
              type="button"
            >
              {provider.icon}
              <span className="ml-2">{provider.name}</span>
            </Button>
          ))}
        </div>
      </div>
    )
  }

  const renderFooterLinks = () => {
    if (type === 'login') {
      return (
        <p className="mt-6 text-center text-sm text-[color:var(--color-muted-foreground)]">
          Don't have an account?{' '}
          <a href={registerUrl} className="font-semibold text-[color:var(--color-primary)] hover:underline">
            Sign up
          </a>
        </p>
      )
    }
    if (type === 'register') {
      return (
        <p className="mt-6 text-center text-sm text-[color:var(--color-muted-foreground)]">
          Already have an account?{' '}
          <a href={loginUrl} className="font-semibold text-[color:var(--color-primary)] hover:underline">
            Sign in
          </a>
        </p>
      )
    }
    if (type === 'otp') {
      return (
        <div className="mt-6 text-center text-sm text-[color:var(--color-muted-foreground)] flex flex-col space-y-2">
          <p>
            Didn't receive the code?{' '}
            <button type="button" onClick={onResendOtp} disabled={isLoading} className="font-semibold text-[color:var(--color-primary)] hover:underline disabled:opacity-50">
              Resend Code
            </button>
          </p>
          <p>
            Back to{' '}
            <a href={loginUrl} className="font-semibold text-[color:var(--color-primary)] hover:underline">
              Login
            </a>
          </p>
        </div>
      )
    }
    if (type === 'forgot-password' || type === 'verification') {
       return (
        <p className="mt-6 text-center text-sm text-[color:var(--color-muted-foreground)]">
          Back to{' '}
          <a href={loginUrl} className="font-semibold text-[color:var(--color-primary)] hover:underline">
            Login
          </a>
        </p>
      )
    }
    return null;
  }

  const renderDefaultForm = () => {
    if (type === 'login') {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor={emailId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
            <InputEmail id={emailId} name="email" placeholder="name@example.com" required disabled={isLoading} aria-invalid={!!errors?.email} />
            {errors?.email && <InputErrorText message={errors.email} />}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor={passwordId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
              <a href={forgotPasswordUrl} className="text-xs font-semibold text-[color:var(--color-primary)] hover:underline">
                Forgot password?
              </a>
            </div>
            <InputPassword id={passwordId} name="password" required disabled={isLoading} aria-invalid={!!errors?.password} />
            {errors?.password && <InputErrorText message={errors.password} />}
          </div>
          <div className="flex flex-col space-y-1.5 pt-1">
            <div className="flex items-center space-x-2">
              <Checkbox id={rememberId} name="remember" disabled={isLoading} aria-invalid={!!errors?.remember} />
              <label htmlFor={rememberId} className="text-sm font-medium text-[color:var(--color-muted-foreground)] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer select-none">
                Remember me
              </label>
            </div>
            {errors?.remember && <InputErrorText message={errors.remember} />}
          </div>
        </div>
      )
    }
    if (type === 'register') {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor={nameId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Full Name</label>
            <Input id={nameId} name="name" placeholder="John Doe" required disabled={isLoading} aria-invalid={!!errors?.name} />
            {errors?.name && <InputErrorText message={errors.name} />}
          </div>
          <div className="space-y-2">
            <label htmlFor={emailId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
            <InputEmail id={emailId} name="email" placeholder="name@example.com" required disabled={isLoading} aria-invalid={!!errors?.email} />
            {errors?.email && <InputErrorText message={errors.email} />}
          </div>
          <div className="space-y-2">
            <label htmlFor={passwordId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
            <InputPassword 
              id={passwordId} 
              name="password" 
              required 
              disabled={isLoading} 
              aria-invalid={!!errors?.password}
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
              showStrength
            />
            {errors?.password && <InputErrorText message={errors.password} />}
          </div>
          <div className="flex flex-col space-y-1.5 pt-1">
            <div className="flex items-center space-x-2">
              <Checkbox id={`${idPrefix}-terms`} name="terms" required disabled={isLoading} aria-invalid={!!errors?.terms} />
              <label htmlFor={`${idPrefix}-terms`} className="text-sm font-medium text-[color:var(--color-muted-foreground)] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer select-none">
                {termsNode || (
                  <>I agree to the <a href="#" className="text-[color:var(--color-primary)] hover:underline">Terms & Conditions</a></>
                )}
              </label>
            </div>
            {errors?.terms && <InputErrorText message={errors.terms} />}
          </div>
        </div>
      )
    }
    if (type === 'otp') {
      return (
        <div className="space-y-4 text-center flex flex-col items-center">
          <div className="w-full flex justify-center">
            <InputCode 
              length={otpLength}
              pattern={otpPattern}
              value={otpValue}
              onChange={setOtpValue}
              onComplete={() => {
                if (onSubmit) {
                  const fakeEvent = { preventDefault: () => {} } as any;
                  handleSubmit(fakeEvent);
                }
              }}
              disabled={isLoading} 
              className="mt-4"
            />
          </div>
        </div>
      )
    }
    if (type === 'forgot-password') {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor={emailId} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email Address</label>
            <InputEmail id={emailId} name="email" placeholder="name@example.com" required disabled={isLoading} aria-invalid={!!errors?.email} />
            {errors?.email && <InputErrorText message={errors.email} />}
          </div>
        </div>
      )
    }
    return null
  }

const FormContent = (
  <form onSubmit={handleSubmit} className="w-full" noValidate>
    {error && (
      <Alert type="error" title={errorTitle} className="mb-4">
        {error}
      </Alert>
    )}
    {success && (
      <Alert type="success" title={successTitle} className="mb-4">
        {success}
      </Alert>
    )}

    {children || renderDefaultForm()}

    <Button type="submit" className="w-full mt-6" disabled={isLoading}>
      {isLoading ? 'Processing...' : defaultSubmitText}
    </Button>
  </form>
)

const MainLayout = (
  <div className="flex flex-col w-full space-y-6">
    <div className="flex flex-col items-center space-y-1 text-center">
      {logo && <div className="mb-3">{logo}</div>}
      <h1 className="text-2xl font-bold tracking-tight text-[color:var(--color-foreground)]">
        {defaultTitle}
      </h1>
      {defaultSubtitle && (
        <p className="text-sm text-[color:var(--color-muted-foreground)]">
          {defaultSubtitle}
        </p>
      )}
    </div>

    {FormContent}
    {renderSocials()}
    {renderFooterLinks()}
  </div>
)

if (template === 'minimal') {
  return (
    <div className={cn("w-full bg-[var(--color-background)] p-4 md:p-8", className)} {...props}>
      <div className="w-full max-w-md mx-auto">
        {MainLayout}
      </div>
    </div>
  )
}

if (template === 'split') {
  return (
    <div className={cn("w-full min-h-[600px] bg-[var(--color-background)] flex border border-[color:var(--color-border)] rounded-2xl overflow-hidden shadow-sm", className)} {...props}>
      {/* Left Side (Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-md mx-auto">
          {MainLayout}
        </div>
      </div>
      {/* Right Side (Image/Branding) */}
      <div className="hidden lg:flex w-1/2 bg-[var(--color-secondary)] relative overflow-hidden items-center justify-center">
        {coverImage && (
          <img
            src={coverImage}
            alt="Cover"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 w-full p-12 text-white">
          {coverContent}
        </div>
      </div>
    </div>
  )
}

// default: card
return (
  <div className={cn("w-full flex flex-col p-4 md:p-8 min-h-full", mobileFullWidth && "max-sm:p-0 max-sm:bg-[var(--color-card)]", className)} {...props}>
    <div className="flex-1" />
    <div className={cn(
      "w-full max-w-[400px] mx-auto bg-[var(--color-card)] shrink-0",
      "border border-[color:var(--color-border)] rounded-2xl shadow-sm px-8 py-8 sm:px-10 sm:py-10",
      mobileFullWidth && "max-sm:max-w-full max-sm:min-h-[100dvh] max-sm:border-none max-sm:rounded-none max-sm:shadow-none max-sm:flex max-sm:flex-col max-sm:justify-center"
    )}>
      {MainLayout}
    </div>
    <div className="flex-1" />
  </div>
)
}

