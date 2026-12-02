export interface LoginFormBlockProps {
  /** WAJIB -- tidak ada default masuk akal untuk endpoint submit, harus dikonfigurasi
   * lewat defaultProps saat registrasi (setBlockComponents) atau di-override per instance. */
  action: string
  title?: string
  /** Warna tombol submit -- contoh field type "color" (WidgetFieldSchema), pakai
   * InputColor di form Edit Props Layout Builder. */
  buttonColor?: string
  /** Logo di atas form -- contoh field type "image" (WidgetFieldSchema), text input
   * URL + preview thumbnail di form Edit Props Layout Builder. */
  logoUrl?: string
}

/** Contoh Widget dengan prop WAJIB (`action`) -- register lewat bentuk
 * `{ component: LoginFormBlock, defaultProps: { action: '/login' } }`, BUKAN bentuk
 * component-polos lama, supaya live preview & render tanpa konfigurasi tetap aman. */
export function LoginFormBlock({ action, title = 'Masuk', buttonColor, logoUrl }: LoginFormBlockProps) {
  return (
    <form action={action} method="post" className="flex flex-col gap-2 p-3 bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-lg">
      {logoUrl && <img src={logoUrl} alt="" className="h-8 w-auto self-center object-contain" />}
      <h3 className="text-[14px] font-bold text-[color:var(--color-foreground)]">{title}</h3>
      <input
        type="email"
        name="email"
        placeholder="Email"
        className="rounded border border-[color:var(--color-border)] bg-[var(--color-secondary)] px-3 py-1.5 text-sm"
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        className="rounded border border-[color:var(--color-border)] bg-[var(--color-secondary)] px-3 py-1.5 text-sm"
      />
      <button
        type="submit"
        style={buttonColor ? { backgroundColor: buttonColor } : undefined}
        className={`mt-1 rounded-md px-3 py-1.5 text-[13px] font-semibold text-[color:var(--color-primary-foreground)] ${buttonColor ? '' : 'bg-[var(--color-primary)]'}`}
      >
        {title}
      </button>
    </form>
  )
}

