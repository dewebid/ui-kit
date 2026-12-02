// @ts-nocheck
import * as React from 'react'
import { FormatDate } from './format-date'
import type { FormatDateProps } from './format-date'

export interface FormatTimeProps extends Omit<FormatDateProps, 'format'> {
  // Semua prop dari FormatDate diwarisi, kecuali 'format' (karena sudah pasti 'time')
}

export function FormatTime(props: FormatTimeProps) {
  return <FormatDate {...props} format="time" />
}
