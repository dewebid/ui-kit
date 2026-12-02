import * as React from 'react'
import { useDataViewContext } from './DataView'

export interface DataViewContentProps {
  children: React.ReactNode
}

export function DataViewContent({ children }: DataViewContentProps) {
  const { viewMode, registerView } = useDataViewContext()

  React.useEffect(() => {
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child) && child.props && child.props.viewId) {
        registerView({ id: child.props.viewId })
      }
    })
  }, [children, registerView])

  let selectedChild: React.ReactNode = null

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.props.viewId === viewMode) {
        selectedChild = child
      }
    }
  })

  if (!selectedChild) {
    return (
      <div className="flex items-center justify-center p-8 text-[color:var(--color-text-color)] text-[13px]">
        Tidak ada komponen tampilan yang cocok untuk mode: {viewMode}
      </div>
    )
  }

  return <>{selectedChild}</>
}
