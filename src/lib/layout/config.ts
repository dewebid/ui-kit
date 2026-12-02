import layoutConfig from '../../config/layout.json'
import type { BlockDefinition, LayoutSchema, LayoutSettings } from './types'

/** Global Layout Settings default -- max site width, content spacing, dst. */
export const DEFAULT_LAYOUT_SETTINGS = layoutConfig.settings as LayoutSettings

/** Block registry default -- sumber data (nama/type/componentKey/html) yang dibaca dari config/layout.json. */
export const DEFAULT_BLOCKS = layoutConfig.blocks as unknown as Record<string, BlockDefinition>

/** Preset layout default -- tiap key adalah nama preset (default/homepage/blog, dst). */
export const DEFAULT_LAYOUT_PRESETS = layoutConfig.presets as unknown as Record<string, LayoutSchema>
