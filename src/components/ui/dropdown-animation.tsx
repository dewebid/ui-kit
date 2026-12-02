export type DropdownAnimationType = 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none'

export function getDropdownAnimationClass(animation: DropdownAnimationType = 'default', isUp: boolean = false) {
    if (animation === 'none') return ''
    if (animation === 'fade') return 'deweb-anim-fade'
    if (animation === 'zoom') return 'deweb-anim-zoom'
    if (animation === 'bounce') return isUp ? 'deweb-anim-bounce-up' : 'deweb-anim-bounce-down'
    // 'default' dan 'slide' diseragamkan ke micro-slide 8px halus
    return isUp ? 'deweb-anim-slide-up' : 'deweb-anim-slide-down'
}

export const DROPDOWN_ANIMATION_OPTIONS: { value: DropdownAnimationType; label: string; name: string }[] = [
    { value: 'default', name: 'Slide Down (Standar Halus)', label: 'Slide Down (Standar Halus)' },
    { value: 'fade', name: 'Fade In (Transparansi)', label: 'Fade In (Transparansi)' },
    { value: 'zoom', name: 'Scale / Zoom In (Membesar)', label: 'Scale / Zoom In (Membesar)' },
    { value: 'bounce', name: 'Bounce (Membal)', label: 'Bounce (Membal)' },
    { value: 'none', name: 'Instan (Tanpa Animasi)', label: 'Instan (Tanpa Animasi)' },
]

