import { useState, useEffect, useSyncExternalStore } from 'react'
import { Undo2, Redo2 } from 'lucide-react'
import { Modal, ModalBody, ModalFooter } from './modal'
import { Drawer, DrawerHeader, DrawerBody, DrawerFooter } from './drawer'
import { Button } from './button'
import { Input } from './input'
import { RangeSlider } from './form'
import { Dropdown, DropdownTrigger, DropdownContent } from './dropdown'
import { Select, SelectPill } from './form-advanced'
import type { SelectOption } from './form-advanced'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from './tabs'
import { Icon } from '../../lib/icon'
import { HexColorPicker, HexColorInput } from 'react-colorful'
import {
  exportColorConfig,
  importColorConfig,
  setBrandColor,
  setThemeColor,
  setColorFormula,
  resolveBaseHex,
  subscribeColorHistory,
  canUndoColorPalette,
  canRedoColorPalette,
  undoColorPalette,
  redoColorPalette,
  setBoxConfig,
} from '../../lib/color/engine'
import { DEFAULT_THEME_COLORS, HIDDEN_COMPONENTS } from '../../lib/color/config'
import type { ColorConfig } from '../../lib/color/engine'

/** Undo/Redo Color Engine -- history module-level (BUKAN React state), subscribe lewat
 * useSyncExternalStore supaya tombol ini re-render tiap history berubah tanpa Color
 * Engine sendiri depend ke React. Sesi ini saja, TIDAK persist -- lihat catatan lengkap
 * di lib/color/engine.ts § UNDO/REDO. */
function ColorHistoryControls() {
  const canUndo = useSyncExternalStore(subscribeColorHistory, canUndoColorPalette)
  const canRedo = useSyncExternalStore(subscribeColorHistory, canRedoColorPalette)
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="secondary"
        size="sm"
        onClick={undoColorPalette}
        disabled={!canUndo}
        title="Undo (sesi ini saja, tidak persist ke JSON)"
      >
        <Undo2 size={14} />
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={redoColorPalette}
        disabled={!canRedo}
        title="Redo (sesi ini saja, tidak persist ke JSON)"
      >
        <Redo2 size={14} />
      </Button>
    </div>
  )
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : ''
}

function rgbToHex(rgb: string) {
  const parts = rgb.split(',').map(s => parseInt(s.trim(), 10))
  if (parts.length !== 3 || parts.some(isNaN)) return null
  const [r, g, b] = parts
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase()
}

function parseComputedRgb(rgbStr: string) {
  if (rgbStr === 'rgba(0, 0, 0, 0)' || rgbStr === 'transparent') return null
  const match = rgbStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([^)]+))?\)/)
  if (!match) return null
  if (match[4] && parseFloat(match[4]) === 0) return null
  const r = parseInt(match[1])
  const g = parseInt(match[2])
  const b = parseInt(match[3])
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase()
}

function getEffectiveBgColor(el: HTMLElement | null): string | null {
  let current = el
  while (current) {
    const style = window.getComputedStyle(current)
    const bg = parseComputedRgb(style.backgroundColor)
    if (bg) return bg
    current = current.parentElement
  }
  return null
}

export function ThemeStyler({ pushTarget = "body" }: { pushTarget?: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [config, setConfig] = useState<ColorConfig | null>(null)
  const [presets, setPresets] = useState<Record<string, ColorConfig>>({})
  const [activePicker, setActivePicker] = useState<string | null>(null)
  const [initialColor, setInitialColor] = useState<string | null>(null)
  const [colorMode, setColorMode] = useState<'HEX' | 'RGB'>('HEX')
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [presetToDelete, setPresetToDelete] = useState<string | null>(null)
  const [renamingPreset, setRenamingPreset] = useState<string | null>(null)
  const [newPresetName, setNewPresetName] = useState('')
  const [isPicking, setIsPicking] = useState(false)
  const [highlightKey, setHighlightKey] = useState<string | null>(null)
  const [hoveredInfo, setHoveredInfo] = useState<{
    tagName: string
    className: string
    bgHex: string | null
    textHex: string | null
    bgMatches: string[]
    textMatches: string[]
    x: number
    y: number
    rect: DOMRect
  } | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('deweb-theme-presets')
    if (saved) {
      try {
        setPresets(JSON.parse(saved))
      } catch (e) {}
    }

    const activeTheme = localStorage.getItem('deweb-active-theme')
    if (activeTheme) {
      try {
        importColorConfig(JSON.parse(activeTheme))
      } catch (e) {}
    }
  }, [])

  useEffect(() => {
    setConfig(exportColorConfig())
    const unsubscribe = subscribeColorHistory(() => {
      setConfig(exportColorConfig())
    })
    return unsubscribe
  }, [])

  // Refresh state everytime modal opens
  useEffect(() => {
    if (isOpen) {
      setConfig(exportColorConfig())
    }
  }, [isOpen])

  const savePreset = () => {
    const name = window.prompt('Masukkan nama preset:')
    if (name && config) {
      const newPresets = { ...presets, [name]: config }
      setPresets(newPresets)
      localStorage.setItem('deweb-theme-presets', JSON.stringify(newPresets))
    }
  }

  const deletePreset = (name: string) => {
    const newPresets = { ...presets }
    delete newPresets[name]
    setPresets(newPresets)
    localStorage.setItem('deweb-theme-presets', JSON.stringify(newPresets))
    setPresetToDelete(null)
  }

  const renamePreset = (oldName: string, newName: string) => {
    if (!newName || oldName === newName || presets[newName]) return
    const newPresets = { ...presets }
    newPresets[newName] = newPresets[oldName]
    delete newPresets[oldName]
    setPresets(newPresets)
    localStorage.setItem('deweb-theme-presets', JSON.stringify(newPresets))
    setRenamingPreset(null)
  }

  const applyPreset = (presetConfig: ColorConfig) => {
    setConfig(presetConfig)
    importColorConfig(presetConfig)
    localStorage.setItem('deweb-active-theme', JSON.stringify(presetConfig))
  }

  // Color Picker Effect
  useEffect(() => {
    if (!isPicking || !config) {
      setHoveredInfo(null)
      document.body.style.cursor = ''
      return
    }

    document.body.style.cursor = 'crosshair'

    const getMatches = (hex: string | null) => {
      const matches: string[] = []
      if (!hex) return matches
      const upperHex = hex.toUpperCase()
      
      // Check theme colors
      for (const [slot, brandKey] of Object.entries(config.themeColors)) {
        if (config.brandColors[brandKey]?.toUpperCase() === upperHex) {
          matches.push(`Theme: ${slot}`)
        }
      }
      // Check brand colors
      for (const [key, val] of Object.entries(config.brandColors)) {
        if (val.toUpperCase() === upperHex) {
          matches.push(`Brand: ${key}`)
        }
      }
      return matches
    }

    const handleMouseMove = (e: MouseEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement
      if (!el) return
      
      // Ignore if inside modal
      if (el.closest('[role="dialog"]')) {
        setHoveredInfo(null)
        return
      }

      const style = window.getComputedStyle(el)
      const bgHex = getEffectiveBgColor(el)
      const textHex = parseComputedRgb(style.color)

      setHoveredInfo({
        tagName: el.tagName.toLowerCase(),
        className: el.className && typeof el.className === 'string' ? el.className : '',
        bgHex,
        textHex,
        bgMatches: getMatches(bgHex),
        textMatches: getMatches(textHex),
        x: e.clientX,
        y: e.clientY,
        rect: el.getBoundingClientRect()
      })
    }

    const handleBlock = (e: Event) => {
      e.preventDefault()
      e.stopPropagation()
    }

    const handleClick = (e: MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsPicking(false)
      document.body.style.cursor = ''
      
      // If we clicked something that matched a brand color, auto-open the picker for it!
      if (hoveredInfo) {
        const allMatches = [...hoveredInfo.bgMatches, ...hoveredInfo.textMatches]
        const brandMatch = allMatches.find(m => m.startsWith('Brand: '))
        if (brandMatch) {
          const brandKey = brandMatch.replace('Brand: ', '')
          setActivePicker(brandKey)
          // Scroll to the picker section
          setTimeout(() => {
            document.getElementById(`brand-color-${brandKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }, 100)
        }
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('click', handleClick, true) // capture phase
    window.addEventListener('mousedown', handleBlock, true)
    window.addEventListener('mouseup', handleBlock, true)
    window.addEventListener('pointerdown', handleBlock, true)
    window.addEventListener('pointerup', handleBlock, true)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('click', handleClick, true)
      window.removeEventListener('mousedown', handleBlock, true)
      window.removeEventListener('mouseup', handleBlock, true)
      window.removeEventListener('pointerdown', handleBlock, true)
      window.removeEventListener('pointerup', handleBlock, true)
      document.body.style.cursor = ''
    }
  }, [isPicking, config, hoveredInfo])



  if (!config) {
    return null
  }

  const handleOpenPicker = (key: string | null) => {
    if (key && config) {
      setInitialColor(config.brandColors[key])
    }
    setActivePicker(key)
  }

  const handleEyeDropper = async (key: string) => {
    if (!('EyeDropper' in window)) {
      alert("Browser Anda belum mendukung fitur EyeDropper.")
      return
    }
    try {
      const eyeDropper = new (window as any).EyeDropper()
      const result = await eyeDropper.open()
      handleBrandChange(key, result.sRGBHex)
    } catch (e) {
      // User cancelled
    }
  }

  const handleBrandChange = (key: string, value: string) => {
    const newConfig = { ...config, brandColors: { ...config.brandColors, [key]: value } }
    setConfig(newConfig)
    setBrandColor({ [key]: value })
    localStorage.setItem('deweb-active-theme', JSON.stringify(exportColorConfig()))
  }

  const handleThemeChange = (key: string, value: string) => {
    const newConfig = { ...config, themeColors: { ...config.themeColors, [key]: value } }
    setConfig(newConfig)
    setThemeColor({ [key]: value })
    localStorage.setItem('deweb-active-theme', JSON.stringify(exportColorConfig()))
  }

  const handleFormulaChange = (key: keyof ColorConfig['formula'], value: number) => {
    const newConfig = { ...config, formula: { ...config.formula, [key]: value } }
    setConfig(newConfig)
    setColorFormula({ [key]: value })
    localStorage.setItem('deweb-active-theme', JSON.stringify(exportColorConfig()))
  }

  const handleExport = () => {
    const currentConfig = exportColorConfig()
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentConfig, null, 2))
    const downloadAnchorNode = document.createElement('a')
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", "deweb-ui-custom.json")
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
  }

  const themeSlots = ['primary', 'secondary', 'accent', 'muted', 'success', 'warning', 'danger', 'info']

  const allBases = [
    ...themeSlots,
    ...Object.keys(config.brandColors),
    ...Object.keys(config.baseColors),
  ]

  const colorOptions = [
    ...allBases,
    ...allBases.flatMap(c => [`${c}-lightest`, `${c}-lighter`, `${c}-light`, `${c}-dark`, `${c}-darker`]),
    'auto'
  ]

  const themeColorOptions: SelectOption[] = colorOptions.map(opt => {
    let hex = 'transparent'
    if (opt !== 'auto') {
      hex = resolveBaseHex(opt) || 'transparent'
    }
    return {
      value: opt,
      name: opt,
      inlineIcon: (
        <div 
          className="h-3.5 w-3.5 flex-shrink-0 rounded-full border border-[color:var(--color-border)]" 
          style={{ backgroundColor: hex }} 
        />
      )
    }
  })

  return (
    <>
      {isPicking && hoveredInfo && (
        <>
          {/* Highlight Box */}
          <div 
            className="fixed z-[9998] pointer-events-none border-[2px] border-indigo-500 bg-indigo-500/10 transition-all duration-75"
            style={{
              left: hoveredInfo.rect.left,
              top: hoveredInfo.rect.top,
              width: hoveredInfo.rect.width,
              height: hoveredInfo.rect.height,
            }}
          />

          {/* Tooltip */}
          <div 
            className="fixed z-[9999] pointer-events-none bg-zinc-900/95 backdrop-blur-sm text-white p-3 rounded-lg shadow-2xl text-xs border border-zinc-700 max-w-[280px]"
            style={{ left: hoveredInfo.x + 20, top: hoveredInfo.y + 20 }}
          >
          <div className="font-mono text-[10px] text-zinc-400 mb-1 truncate">
            &lt;{hoveredInfo.tagName} {hoveredInfo.className ? `class="${hoveredInfo.className}"` : ''}&gt;
          </div>
          
          {hoveredInfo.bgHex && (
            <div className="mb-2">
              <div className="flex items-center gap-1.5 font-semibold text-zinc-100">
                <div className="w-3 h-3 rounded-full border border-zinc-600" style={{ backgroundColor: hoveredInfo.bgHex }} />
                BG: {hoveredInfo.bgHex}
              </div>
              {hoveredInfo.bgMatches.length > 0 && (
                <div className="mt-1 flex flex-col gap-0.5">
                  {hoveredInfo.bgMatches.map(m => (
                    <span key={m} className="text-[10px] bg-indigo-500/20 text-indigo-200 px-1.5 py-0.5 rounded-sm w-fit">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {hoveredInfo.textHex && (
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-zinc-100">
                <div className="w-3 h-3 rounded-full border border-zinc-600" style={{ backgroundColor: hoveredInfo.textHex }} />
                Text: {hoveredInfo.textHex}
              </div>
              {hoveredInfo.textMatches.length > 0 && (
                <div className="mt-1 flex flex-col gap-0.5">
                  {hoveredInfo.textMatches.map(m => (
                    <span key={m} className="text-[10px] bg-emerald-500/20 text-emerald-200 px-1.5 py-0.5 rounded-sm w-fit">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <div className="mt-2 pt-2 border-t border-zinc-700/50 text-[10px] text-zinc-400 italic">
            Klik elemen ini untuk edit warnanya
          </div>
        </div>
        </>
      )}

      <Drawer 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        onOpen={() => setIsOpen(true)}
        variant="push"
        pushTarget={pushTarget}
        position="right"
        size="sm"
        hideBackdrop={true}
        draggable={true}
        trigger={
          <button
            className={`z-[100] bg-[var(--color-primary)] px-2.5 py-4 text-sm font-semibold tracking-widest text-[color:var(--color-primary-foreground)] shadow-[0_0_15px_-3px_rgba(0,0,0,0.3)] hover:bg-[var(--color-primary-darker)] transition-colors select-none rounded-r-lg`}
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)'
            }}
            onClick={() => setIsOpen(!isOpen)}
          >
            STYLER
          </button>
        }
      >
        <DrawerHeader className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Theme Styler</h2>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DrawerHeader>

        <DrawerBody>
          <Tabs defaultIndex={0} transition="fade" effect="underline-sweep" className="w-full">
            <TabList className="mb-4">
              <Tab>Box</Tab>
              <Tab>Colors</Tab>
              <Tab>Typography</Tab>
              <Tab>Icons</Tab>
              <Tab>Forms</Tab>
              <Tab>Tables</Tab>
            </TabList>
            <TabPanels>
              {/* BOX PANEL */}
              <TabPanel>
                <div className="space-y-8 py-2">
                    <section>
                      <h3 className="mb-3 text-sm font-semibold text-[color:var(--color-foreground)]">Border Radius & Box-shadow</h3>
                      <div className="text-sm text-zinc-500 mb-6">Presets ini mengubah skala radius dan bayangan komponen secara global. Mode default adalah Normal.</div>
                      
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Radius</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-zinc-500">{config?.boxConfig?.radiusBase ?? 8}px</span>
                              <button onClick={() => setBoxConfig({ radiusBase: 8 })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                            </div>
                          </div>
                          
                          <div onPointerDown={(e) => e.stopPropagation()}>
                            <RangeSlider 
                              min={0} max={24} step={1} 
                              value={config?.boxConfig?.radiusBase ?? 8} 
                              onChange={(e) => setBoxConfig({ radiusBase: Number(e.target.value) })}
                            />
                          </div>
                          
                          <div className="flex gap-4 mt-4">
                            <div className="w-12 h-12 bg-[var(--color-primary)] opacity-80" style={{ borderRadius: 'var(--ui-radius-sm)' }}></div>
                            <div className="w-16 h-16 bg-[var(--color-primary)] opacity-90" style={{ borderRadius: 'var(--ui-radius-md)' }}></div>
                            <div className="w-20 h-20 bg-[var(--color-primary)]" style={{ borderRadius: 'var(--ui-radius-lg)' }}></div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 mt-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Shadow Intensity</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-zinc-500">{config?.boxConfig?.shadowIntensity ?? 6}</span>
                              <button onClick={() => setBoxConfig({ shadowIntensity: 6 })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                            </div>
                          </div>
                          
                          <div onPointerDown={(e) => e.stopPropagation()}>
                            <RangeSlider 
                              min={0} max={20} step={1} 
                              value={config?.boxConfig?.shadowIntensity ?? 6} 
                              onChange={(e) => setBoxConfig({ shadowIntensity: Number(e.target.value) })}
                            />
                          </div>
                          
                          <div className="flex gap-6 mt-4 p-4 bg-[var(--color-primary)]/10 rounded-xl">
                            <div className="w-16 h-16 bg-white rounded-md flex items-center justify-center text-xs text-zinc-500" style={{ boxShadow: 'var(--ui-shadow-sm)' }}>sm</div>
                            <div className="w-16 h-16 bg-white rounded-md flex items-center justify-center text-xs text-zinc-500" style={{ boxShadow: 'var(--ui-shadow-md)' }}>md</div>
                            <div className="w-16 h-16 bg-white rounded-md flex items-center justify-center text-xs text-zinc-500" style={{ boxShadow: 'var(--ui-shadow-lg)' }}>lg</div>
                          </div>
                        </div>
                        
                        <div className="pt-4 border-t border-zinc-100 mt-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Border Size</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-zinc-500">{config?.boxConfig?.borderSize ?? 1}px</span>
                              <button onClick={() => setBoxConfig({ borderSize: 1 })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                            </div>
                          </div>
                          
                          <div onPointerDown={(e) => e.stopPropagation()}>
                            <RangeSlider 
                              min={0} max={4} step={1} 
                              value={config?.boxConfig?.borderSize ?? 1} 
                              onChange={(e) => setBoxConfig({ borderSize: Number(e.target.value) })}
                            />
                          </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 mt-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Border Contrast</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-zinc-500">{config?.boxConfig?.borderContrast ?? 7}%</span>
                              <button onClick={() => setBoxConfig({ borderContrast: 7 })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                            </div>
                          </div>
                          
                          <div onPointerDown={(e) => e.stopPropagation()}>
                            <RangeSlider 
                              min={0} max={100} step={1} 
                              value={config?.boxConfig?.borderContrast ?? 7} 
                              onChange={(e) => setBoxConfig({ borderContrast: Number(e.target.value) })}
                            />
                          </div>

                          <div className="mt-4 flex flex-col gap-2 flex-1 justify-center">
                            <div className="w-full h-9 rounded-md border-[length:var(--ui-border-width,1px)] border-solid bg-white flex items-center px-3 text-xs text-zinc-400" style={{ borderColor: 'var(--ui-border-input)' }}>Contoh input</div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-zinc-100">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Focus Ring</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-zinc-500">
                                  {config?.boxConfig?.focusRingWidth ?? 3}px / {config?.boxConfig?.focusRingOpacity ?? 25}%
                                </span>
                                <button
                                  onClick={() => setBoxConfig({ focusRingWidth: 3, focusRingOpacity: 25 })}
                                  className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer"
                                  title="Reset to default"
                                >
                                  Reset
                                </button>
                              </div>
                            </div>
                            <div className="space-y-2.5" onPointerDown={(e) => e.stopPropagation()}>
                              <RangeSlider
                                min={0} max={6} step={1}
                                value={config?.boxConfig?.focusRingWidth ?? 3}
                                onChange={(e) => setBoxConfig({ focusRingWidth: Number(e.target.value) })}
                              />
                              <RangeSlider
                                min={10} max={60} step={5}
                                value={config?.boxConfig?.focusRingOpacity ?? 25}
                                onChange={(e) => setBoxConfig({ focusRingOpacity: Number(e.target.value) })}
                              />
                            </div>
                          </div>
                        </div>
                        
                        <div className="pt-4 border-t border-zinc-100 mt-4">
                          <h3 className="text-[10px] font-bold text-zinc-400 tracking-widest uppercase mb-4">Box Animation</h3>
                          
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Animation Speed</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-zinc-500">{config?.boxConfig?.animationSpeed ?? 200}ms</span>
                                <button onClick={() => setBoxConfig({ animationSpeed: 200 })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                              </div>
                            </div>
                            
                            <div onPointerDown={(e) => e.stopPropagation()}>
                              <RangeSlider 
                                min={0} max={1000} step={50} 
                                value={config?.boxConfig?.animationSpeed ?? 200} 
                                onChange={(e) => setBoxConfig({ animationSpeed: Number(e.target.value) })}
                              />
                            </div>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-zinc-100">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">Transition Effect</span>
                              <button onClick={() => setBoxConfig({ transitionEffect: 'ease-out' })} className="text-[10px] text-zinc-400 hover:text-zinc-700 underline cursor-pointer" title="Reset to default">Reset</button>
                            </div>
                            
                            <div className="flex gap-2 flex-wrap">
                              {[
                                { id: 'linear', label: 'Linear' },
                                { id: 'ease', label: 'Ease' },
                                { id: 'ease-out', label: 'Smooth (Out)' },
                                { id: 'ease-in-out', label: 'In-Out' },
                                { id: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', label: 'Bouncy' }
                              ].map(effect => (
                                <SelectPill
                                  key={effect.id}
                                  size="sm"
                                  selected={(config?.boxConfig?.transitionEffect ?? 'ease-out') === effect.id}
                                  onClick={() => setBoxConfig({ transitionEffect: effect.id })}
                                >
                                  {effect.label}
                                </SelectPill>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                </div>
              </TabPanel>

              {/* COLORS PANEL */}
          <TabPanel>
            {/* Highlight Style Injector */}
            {highlightKey && (
              <style dangerouslySetInnerHTML={{
                __html: `
                  :root {
                    --color-${highlightKey}: #ff00ff !important;
                    --color-${highlightKey}-dimmy: #ff00ff !important;
                    --color-${highlightKey}-dimmer: rgba(255, 0, 255, 0.2) !important;
                    --color-${highlightKey}-text: #ff00ff !important;
                    --color-${highlightKey}-darker: #ff00ff !important;
                  }
                `
              }} />
            )}
            <div className="space-y-8 py-2">
            {/* Presets Section */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[color:var(--color-foreground)]">Presets</h3>
                <div className="flex gap-2">
                  <Button 
                    variant={isPicking ? 'default' : 'secondary'} 
                    size="sm" 
                    className={isPicking ? 'bg-indigo-600 text-white' : ''}
                    onClick={() => setIsPicking(!isPicking)}
                    title="Pick element color from page"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>
                    Pick
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setIsManageOpen(true)}>
                    Manage
                  </Button>
                  <Button variant="secondary" size="sm" onClick={savePreset}>
                    Save
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => {
                    if (window.confirm('Reset all presets AND restore active theme to defaults?')) {
                      localStorage.removeItem('deweb-theme-presets')
                      localStorage.removeItem('deweb-active-theme')
                      setPresets({})
                      import('../../lib/color/engine').then(module => {
                        module.resetColorPalette()
                        setConfig(module.exportColorConfig())
                      })
                    }
                  }}>
                    Reset
                  </Button>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(presets).map((name) => (
                  <Button
                    key={name}
                    variant="secondary"
                    size="sm"
                    onClick={() => applyPreset(presets[name])}
                  >
                    {name}
                  </Button>
                ))}
                {Object.keys(presets).length === 0 && (
                  <span className="text-xs text-[color:var(--color-muted-foreground)]">
                    Belum ada preset tersimpan.
                  </span>
                )}
              </div>
            </section>

            {/* Brand Colors Section */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-[color:var(--color-foreground)]">Brand Colors</h3>
              <div className="space-y-3">
                {Object.entries(config.brandColors).map(([key, hex]) => (
                  <div key={key} id={`brand-color-${key}`} className="flex items-center justify-between">
                    <label 
                      className="text-xs font-medium text-[color:var(--color-muted-foreground)] w-24 cursor-help"
                      onMouseEnter={() => setHighlightKey(key)}
                      onMouseLeave={() => setHighlightKey(null)}
                    >
                      {key}
                    </label>
                    <div className="flex items-center gap-2 flex-1">
                      <Dropdown 
                        open={activePicker === key}
                        onOpenChange={(open) => handleOpenPicker(open ? key : null)}
                      >
                        <DropdownTrigger className="flex-none flex items-center h-[30px]">
                          <div 
                            className="h-[30px] w-[30px] rounded-md shadow-sm cursor-pointer outline-none flex-none"
                            style={{ backgroundColor: hex }}
                            title="Pilih warna"
                          />
                        </DropdownTrigger>
                        <DropdownContent className="min-w-0 w-[200px] p-3">
                          <div className="flex flex-col gap-3" onPointerDown={(e) => e.stopPropagation()}>
                            <HexColorPicker color={hex} onChange={(val) => handleBrandChange(key, val)} style={{ width: '100%' }} />
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost"
                                size="sm"
                                onClick={() => setColorMode(colorMode === 'HEX' ? 'RGB' : 'HEX')}
                                className="px-2"
                              >
                                {colorMode}
                              </Button>
                              {colorMode === 'HEX' ? (
                                <HexColorInput
                                  color={hex}
                                  onChange={(val) => handleBrandChange(key, val)}
                                  prefixed
                                  className="w-full flex-1 flex rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] h-[30px] px-2.5 text-xs uppercase text-[color:var(--color-foreground)] outline-none transition-colors focus:border-[color:var(--color-border-hover)]"
                                />
                              ) : (
                                <Input
                                  inputSize="sm"
                                  inputClassName="w-full uppercase"
                                  value={hexToRgb(hex)}
                                  onChange={(e) => {
                                    const newHex = rgbToHex(e.target.value)
                                    if (newHex) handleBrandChange(key, newHex)
                                  }}
                                />
                              )}
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-[color:var(--color-border)]">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEyeDropper(key)}
                              >
                                <Icon name="pipette" size={14} />
                                Pick Color
                              </Button>
                              {initialColor && initialColor.toLowerCase() !== hex.toLowerCase() && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleBrandChange(key, initialColor)}
                                  title="Reset color"
                                >
                                  <Icon name="rotateCcw" size={13} />
                                  Reset
                                </Button>
                              )}
                            </div>
                          </div>
                        </DropdownContent>
                      </Dropdown>
                      <Input 
                        inputSize="sm"
                        inputClassName="uppercase"
                        value={hex}
                        onChange={(e) => handleBrandChange(key, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Theme Colors Section */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-[color:var(--color-foreground)]">Theme Colors</h3>
              <div className="space-y-3">
                {Object.entries(config.themeColors)
                  .filter(([key]) => ['primary', 'secondary', 'accent', 'muted', 'success', 'warning', 'danger', 'info'].includes(key))
                  .map(([key, target]) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <label 
                      className="text-xs font-medium text-[color:var(--color-muted-foreground)] w-20 flex-shrink-0 truncate cursor-help" 
                      title={key}
                      onMouseEnter={() => setHighlightKey(key)}
                      onMouseLeave={() => setHighlightKey(null)}
                    >
                      {key}
                    </label>
                    <Select
                      value={target}
                      onChange={(val) => handleThemeChange(key, val)}
                      options={themeColorOptions}
                      searchable={true}
                      size="sm"
                      menuMaxHeight="max-h-[300px]"
                      className="flex-1 min-w-0"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Component Colors Section */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-[color:var(--color-foreground)]">Component Colors (Elements)</h3>
              <div className="space-y-3">
                {Object.entries(config.themeColors)
                  .filter(([key]) => !Object.keys(DEFAULT_THEME_COLORS).includes(key) && !HIDDEN_COMPONENTS.includes(key))
                  .sort(([a], [b]) => {
                    const order: Record<string, number> = { foreground: 1, background: 2 }
                    const orderA = order[a] || 3
                    const orderB = order[b] || 3
                    if (orderA !== orderB) return orderA - orderB
                    return a.localeCompare(b)
                  })
                  .map(([key, target]) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <label 
                      className="text-xs font-medium text-[color:var(--color-muted-foreground)] w-24 flex-shrink-0 truncate cursor-help capitalize" 
                      title={key}
                      onMouseEnter={() => setHighlightKey(key)}
                      onMouseLeave={() => setHighlightKey(null)}
                    >
                      {key}
                    </label>
                    <Select
                      value={target}
                      onChange={(val) => handleThemeChange(key, val)}
                      options={themeColorOptions}
                      searchable={true}
                      size="sm"
                      menuMaxHeight="max-h-[300px]"
                      className="flex-1 min-w-0"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Formula Section */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-[color:var(--color-foreground)]">Formula Adjustments</h3>
              <div className="space-y-4">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-[color:var(--color-muted-foreground)]">
                      Dimmy Lightness
                    </label>
                    <span className="text-xs font-mono text-[color:var(--color-foreground)]">{config.formula.dimmyLightness}</span>
                  </div>
                  <RangeSlider 
                    min="10" max="99"
                    value={config.formula.dimmyLightness}
                    onChange={(e) => handleFormulaChange('dimmyLightness', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-[color:var(--color-muted-foreground)]">
                      Text Darken By
                    </label>
                    <span className="text-xs font-mono text-[color:var(--color-foreground)]">{config.formula.textDarkenBy}</span>
                  </div>
                  <RangeSlider 
                    min="0" max="50"
                    value={config.formula.textDarkenBy}
                    onChange={(e) => handleFormulaChange('textDarkenBy', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                </div>
              </section>
            </div>
          </TabPanel>

          {/* TYPOGRAPHY PANEL */}
          <TabPanel><div className="py-8 text-center text-sm text-zinc-500">Typography Settings (Coming Soon)</div></TabPanel>
          
          {/* ICONS PANEL */}
          <TabPanel><div className="py-8 text-center text-sm text-zinc-500">Icons Settings (Coming Soon)</div></TabPanel>
          
          {/* FORMS PANEL */}
          <TabPanel><div className="py-8 text-center text-sm text-zinc-500">Forms Settings (Coming Soon)</div></TabPanel>
          
          {/* TABLES PANEL */}
          <TabPanel><div className="py-8 text-center text-sm text-zinc-500">Tables Settings (Coming Soon)</div></TabPanel>

          </TabPanels>
        </Tabs>
        </DrawerBody>
        <DrawerFooter>
          <div className="flex w-full items-center gap-2">
            <ColorHistoryControls />
            <Button
              variant="default"
              className="flex-1"
              onClick={handleExport}
            >
              Export JSON
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                if (window.confirm('Yakin ingin mereset ke warna bawaan sistem? Semua perubahan akan hilang.')) {
                  localStorage.removeItem('deweb-active-theme')
                  window.location.reload()
                }
              }}
            >
              Reset to Default
            </Button>
          </div>
        </DrawerFooter>
      </Drawer>

      <Modal
        isOpen={isManageOpen}
        onClose={() => {
          setIsManageOpen(false)
          setRenamingPreset(null)
          setPresetToDelete(null)
        }}
        title="Manage Presets"
        maxWidth="sm"
      >
        <ModalBody>
          <div className="space-y-2">
            {Object.keys(presets).map((name) => (
              <div key={name} className="flex items-center justify-between p-2 border rounded border-[color:var(--color-border)]">
                {renamingPreset === name ? (
                  <div className="flex gap-2 flex-1 items-center">
                    <input 
                      type="text" 
                      value={newPresetName}
                      onChange={(e) => setNewPresetName(e.target.value)}
                      className="flex-1 rounded-md border border-[color:var(--color-border)] bg-[var(--color-input)] px-2 py-1 text-sm text-[color:var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                    />
                    <Button size="sm" onClick={() => renamePreset(name, newPresetName)}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setRenamingPreset(null)}>Cancel</Button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-medium text-[color:var(--color-foreground)]">{name}</span>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => { setRenamingPreset(name); setNewPresetName(name); }}>
                        Rename
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setPresetToDelete(name)}>
                        Delete
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {Object.keys(presets).length === 0 && (
              <p className="text-sm text-center text-[color:var(--color-muted-foreground)]">No presets saved yet.</p>
            )}
          </div>
        </ModalBody>
      </Modal>

      <Modal
        isOpen={!!presetToDelete}
        onClose={() => setPresetToDelete(null)}
        title="Delete Preset"
        maxWidth="sm"
      >
        <ModalBody>
          <p className="text-sm text-[color:var(--color-foreground)]">
            Are you sure you want to delete the preset <strong>{presetToDelete}</strong>?
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setPresetToDelete(null)}>Cancel</Button>
          <Button className="bg-red-500 text-white hover:bg-red-600" onClick={() => presetToDelete && deletePreset(presetToDelete)}>Delete</Button>
        </ModalFooter>
      </Modal>
    </>
  )
}

