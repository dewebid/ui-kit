import * as React from 'react'
import { createPortal } from 'react-dom'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '../ui/tabs'
import { SelectGroup } from '../ui/form'
import { Code } from '../ui/code'
import { Card } from '../ui/card'
import { Icon } from '../../lib/icon/engine'
import { Code2, Globe, Braces, Monitor, Tablet, Smartphone } from 'lucide-react'
import { cn } from '../../lib/utils'

function IframePreview({ children, className, title, bleed = false }: { children: React.ReactNode, className?: string, title?: string, bleed?: boolean }) {
  const [contentRef, setContentRef] = React.useState<HTMLIFrameElement | null>(null)
  const mountNode = contentRef?.contentWindow?.document?.body

  React.useEffect(() => {
    if (!contentRef || !contentRef.contentWindow) return
    const doc = contentRef.contentWindow.document
    
    // Add viewport meta tag to ensure media queries work correctly
    if (!doc.head.querySelector('meta[name="viewport"]')) {
      const meta = doc.createElement('meta')
      meta.name = "viewport"
      meta.content = "width=device-width, initial-scale=1"
      doc.head.appendChild(meta)
    }

    // Copy stylesheets
    const styles = document.querySelectorAll('style, link[rel="stylesheet"]')
    styles.forEach(style => {
      doc.head.appendChild(style.cloneNode(true))
    })

    // Inject scrollbar-hiding & reset CSS directly
    if (!doc.head.querySelector('#deweb-preview-reset')) {
      const resetStyle = doc.createElement('style')
      resetStyle.id = 'deweb-preview-reset'
      resetStyle.textContent = `
        *, *::before, *::after {
          box-sizing: border-box !important;
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        *::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        html {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          background: var(--color-background, #ffffff) !important;
        }
        body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          min-height: 100% !important;
          background: var(--color-background, #ffffff) !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
        }
      `
      doc.head.appendChild(resetStyle)
    }
    
    // Copy classes and inline styles (for CSS variables / themes)
    const syncHtmlAttributes = () => {
      doc.documentElement.className = document.documentElement.className
      doc.documentElement.style.cssText = document.documentElement.style.cssText
    }
    syncHtmlAttributes()
    doc.body.className = "bg-[var(--color-background)] text-[color:var(--color-foreground)] m-0 p-0"

    // Observe future theme changes
    const themeObserver = new MutationObserver(syncHtmlAttributes)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })

    return () => {
      themeObserver.disconnect()
    }
  }, [contentRef])

  return (
    <iframe
      ref={setContentRef}
      className={className}
      title={title}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        border: 'none',
        margin: 0,
        padding: 0
      }}
    >
      {mountNode && createPortal(
        <div style={{
          width: '100%',
          minHeight: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: bleed ? 'flex-start' : 'center',
          alignItems: bleed ? 'stretch' : 'center',
          padding: bleed ? 0 : '1.5rem'
        }}>
          {children}
        </div>,
        mountNode
      )}
    </iframe>
  )
}

export interface CodePreviewProps {
  id?: string
  title?: string
  description?: string
  reactCode?: string
  htmlCode?: string
  jsonCode?: string
  jsxCode?: string
  children?: React.ReactNode // For the live demo
  /** Whether to show the desktop/tablet/mobile viewport toggles */
  responsive?: boolean
  /** Whether to show automatic section numbering (e.g. "1. Title"). Defaults to false */
  numbered?: boolean
  /** Hilangkan padding internal agar komponen full-width (Hero, Banner, Navbar, Footer) merentang penuh ke tepi kanvas preview */
  bleed?: boolean
}

export function CodePreview({
  id,
  title,
  description,
  reactCode,
  htmlCode,
  jsonCode,
  jsxCode,
  responsive = false,
  numbered = false,
  bleed = false,
  children
}: CodePreviewProps) {
  const [viewport, setViewport] = React.useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [codeExpanded, setCodeExpanded] = React.useState(false)

  const hasCode = !!(reactCode || htmlCode || jsonCode || jsxCode)

  return (
    <section className={cn("mb-14", numbered && "[counter-increment:doc-section]")} id={id}>
      {title && (
        <h2 className="text-lg font-bold text-[color:var(--color-foreground)] scroll-mt-20 mb-1.5 flex items-center gap-1.5">
          {numbered && <span className="before:content-[counter(doc-section)] after:content-['.']"></span>}
          <span>{numbered ? title.replace(/^\d+\.\s*/, '') : title}</span>
        </h2>
      )}
      
      {description && (
        <p className="text-sm text-[color:var(--color-muted-foreground)] mb-5 leading-relaxed max-w-3xl">
          {description}
        </p>
      )}

      {(children || hasCode) && (
        <Card className="mb-6 flex flex-col border-[color:var(--color-border)] overflow-hidden shadow-sm">
          {children && (
            <>
              <div className="border-b border-[color:var(--color-border)] bg-[var(--color-card)] py-2 px-4 flex items-center justify-between">
                <h3 className="text-[11px] font-semibold text-[color:var(--color-foreground)]/70 uppercase tracking-widest">
                  Preview
                </h3>
                
                {/* Viewport Toggles (Segmented Control style) */}
                {responsive && (
                  <SelectGroup
                    size="sm"
                    value={viewport}
                    onChange={(val) => setViewport(val as any)}
                    options={[
                      { label: <div className="flex items-center gap-1.5"><Monitor size={14} /><span className="hidden sm:inline">Desktop</span></div>, value: 'desktop' },
                      { label: <div className="flex items-center gap-1.5"><Tablet size={14} /><span className="hidden sm:inline">Tablet</span></div>, value: 'tablet' },
                      { label: <div className="flex items-center gap-1.5"><Smartphone size={14} /><span className="hidden sm:inline">Mobile</span></div>, value: 'mobile' },
                    ]}
                  />
                )}
              </div>
              
              {/* Canvas Viewport Area */}
              <div className={cn(
                "relative transition-all duration-300 overflow-x-auto",
                viewport === 'desktop' 
                  ? "w-full bg-[var(--color-card)]" 
                  : "bg-[color:color-mix(in_srgb,var(--color-foreground)_3%,transparent)] flex justify-center p-4 md:p-6"
              )}>
                {viewport === 'desktop' ? (
                  <div className={cn(
                    "w-full min-h-[300px] relative bg-[var(--color-card)] flex flex-col",
                    bleed 
                      ? "p-0 justify-start items-stretch" 
                      : "p-6 md:p-10 items-center justify-center"
                  )}>
                    <div className={cn(
                      "w-full text-sm text-[color:var(--color-foreground)]",
                      !bleed && "flex justify-center items-center flex-wrap gap-4"
                    )}>
                      {children}
                    </div>
                  </div>
                ) : (
                  <div 
                    className={cn(
                      "transition-all duration-300 ease-out origin-top shadow-2xl overflow-hidden shrink-0 bg-zinc-800 dark:bg-zinc-950",
                      viewport === 'tablet' && "w-[768px] h-[580px] p-[10px] rounded-[24px]",
                      viewport === 'mobile' && "w-[375px] h-[667px] p-[10px] rounded-[24px]"
                    )}
                  >
                    <div className="w-full h-full overflow-hidden rounded-[14px] bg-[var(--color-background)]">
                      <IframePreview className="w-full h-full border-0 block bg-[var(--color-background)]" title={title} bleed={bleed}>
                        {children}
                      </IframePreview>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {hasCode && (() => {
            const tabs = []
            const panels = []

            if (reactCode) {
              tabs.push(
                <Tab key="react" className="text-[13px] font-medium text-zinc-400 hover:text-zinc-200 aria-selected:text-white">
                  <div className="flex items-center gap-1.5"><Code2 size={14} /> React</div>
                </Tab>
              )
              panels.push(
                <TabPanel key="react" className="p-0">
                  <Code mode="block" lang="jsx" expandable={5} expanded={codeExpanded} onExpandedChange={setCodeExpanded} className="rounded-none" downloadFilename={`${(title || 'code').replace(/\s+/g, '-').toLowerCase()}-react.jsx`}>{reactCode}</Code>
                </TabPanel>
              )
            }
            if (htmlCode) {
              tabs.push(
                <Tab key="html" className="text-[13px] font-medium text-zinc-400 hover:text-zinc-200 aria-selected:text-white">
                  <div className="flex items-center gap-1.5"><Globe size={14} /> HTML</div>
                </Tab>
              )
              panels.push(
                <TabPanel key="html" className="p-0">
                  <Code mode="block" lang="html" expandable={5} expanded={codeExpanded} onExpandedChange={setCodeExpanded} className="rounded-none" downloadFilename={`${(title || 'code').replace(/\s+/g, '-').toLowerCase()}-html.html`}>{htmlCode}</Code>
                </TabPanel>
              )
            }
            if (jsonCode) {
              tabs.push(
                <Tab key="json" className="text-[13px] font-medium text-zinc-400 hover:text-zinc-200 aria-selected:text-white">
                  <div className="flex items-center gap-1.5"><Braces size={14} /> JSON</div>
                </Tab>
              )
              panels.push(
                <TabPanel key="json" className="p-0">
                  <Code mode="block" lang="json" expandable={5} expanded={codeExpanded} onExpandedChange={setCodeExpanded} className="rounded-none" downloadFilename={`${(title || 'code').replace(/\s+/g, '-').toLowerCase()}-data.json`}>{jsonCode}</Code>
                </TabPanel>
              )
            }
            if (jsxCode) {
              tabs.push(
                <Tab key="jsx" className="text-[13px] font-medium text-zinc-400 hover:text-zinc-200 aria-selected:text-white">
                  <div className="flex items-center gap-1.5"><Code2 size={14} /> JSX</div>
                </Tab>
              )
              panels.push(
                <TabPanel key="jsx" className="p-0">
                  <Code mode="block" lang="jsx" expandable={5} expanded={codeExpanded} onExpandedChange={setCodeExpanded} className="rounded-none" downloadFilename={`${(title || 'code').replace(/\s+/g, '-').toLowerCase()}-template.jsx`}>{jsxCode}</Code>
                </TabPanel>
              )
            }

            return (
              <Tabs defaultIndex={0} className="w-full">
                <div className={cn(
                  "bg-[#181818] border-b border-white/10 px-4 flex items-center justify-between",
                  children && "border-t border-white/10"
                )}>
                  <h3 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest py-2">
                    Source
                  </h3>
                  <TabList>
                    {tabs}
                  </TabList>
                </div>
                <TabPanels className="">
                  {panels}
                </TabPanels>
              </Tabs>
            )
          })()}
        </Card>
      )}

    </section>
  )
}

