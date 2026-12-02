import ace from 'ace-builds'

if (typeof window !== 'undefined') {
  ;(window as any).ace = (window as any).ace || ace
}
if (typeof globalThis !== 'undefined') {
  ;(globalThis as any).ace = (globalThis as any).ace || ace
}

// CSS untuk VS Code Dark+ (Persis seperti vscDarkPlus pada komponen <Code>)
export const VSC_DARK_PLUS_CSS = `
.ace-vsc-dark-plus {
  background-color: #1e1e1e !important;
  color: #d4d4d4 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
}

.ace-vsc-dark-plus .ace_gutter {
  background: #1e1e1e !important;
  color: #858585 !important;
  border-right: 1px solid rgba(255, 255, 255, 0.07) !important;
}

.ace-vsc-dark-plus .ace_gutter-active-line {
  background-color: #282828 !important;
  color: #c6c6c6 !important;
}

.ace-vsc-dark-plus .ace_print-margin {
  width: 1px;
  background: rgba(255, 255, 255, 0.08);
}

.ace-vsc-dark-plus .ace_cursor {
  color: #aeafad !important;
}

.ace-vsc-dark-plus .ace_marker-layer .ace_selection {
  background: #264F78 !important;
}

.ace-vsc-dark-plus .ace_marker-layer .ace_step {
  background: #c6dbae !important;
}

.ace-vsc-dark-plus .ace_marker-layer .ace_bracket {
  margin: -1px 0 0 -1px;
  border: 1px solid #747369;
}

.ace-vsc-dark-plus .ace_marker-layer .ace_active-line {
  background: rgba(255, 255, 255, 0.05) !important;
}

.ace-vsc-dark-plus .ace_marker-layer .ace_selected-word {
  border: 1px solid #3d4350;
}

.ace-vsc-dark-plus .ace_fold {
  background-color: #569cd6 !important;
  border-color: #858585 !important;
}

/* 1. KEYWORDS (import, from, export, default, return, if, else, etc.) -> Ungu */
.ace-vsc-dark-plus .ace_keyword {
  color: #c586c0 !important;
}

/* 2. STORAGE / DECLARATION (const, let, var, function, class, type) -> Biru */
.ace-vsc-dark-plus .ace_storage,
.ace-vsc-dark-plus .ace_storage.ace_type {
  color: #569cd6 !important;
}

/* 3. FUNCTION NAMES (InputCodeDemo2, useState, console.log) -> Kuning Emas */
.ace-vsc-dark-plus .ace_entity.ace_name.ace_function,
.ace-vsc-dark-plus .ace_support.ace_function {
  color: #dcdcaa !important;
}

/* 4. REACT COMPONENTS / CLASSES / TYPES (React, InputCode, Button) -> Teal */
.ace-vsc-dark-plus .ace_support.ace_class,
.ace-vsc-dark-plus .ace_support.ace_type,
.ace-vsc-dark-plus .ace_entity.ace_name.ace_type,
.ace-vsc-dark-plus .ace_support.ace_class.ace_component,
.ace-vsc-dark-plus .ace_support.ace_class.ace_identifier {
  color: #4ec9b0 !important;
}

/* 5. IDENTIFIERS & VARIABLES (code3, setCode3, props) -> Biru Muda */
.ace-vsc-dark-plus .ace_identifier,
.ace-vsc-dark-plus .ace_variable,
.ace-vsc-dark-plus .ace_variable.ace_parameter {
  color: #9cdcfe !important;
}

/* 6. STRINGS ('react', '@deweb/ui-kit', "flex") -> Cokelat Oranye */
.ace-vsc-dark-plus .ace_string,
.ace-vsc-dark-plus .ace_string.ace_attribute-value {
  color: #ce9178 !important;
}

/* 7. NUMBERS (6, 10, 100) -> Hijau Muda */
.ace-vsc-dark-plus .ace_constant.ace_numeric {
  color: #b5cea8 !important;
}

/* 8. CONSTANTS & BOOLEANS (true, false, null, undefined) -> Biru */
.ace-vsc-dark-plus .ace_constant.ace_language {
  color: #569cd6 !important;
}

/* 9. COMMENTS (// @ts-nocheck, /* ... * /) -> Hijau */
.ace-vsc-dark-plus .ace_comment {
  color: #6a9955 !important;
  font-style: italic !important;
}

/* 10. REGEX (/^[a-zA-Z0-9]$/) -> Merah Bata */
.ace-vsc-dark-plus .ace_string.ace_regexp {
  color: #d16969 !important;
}

/* 11. HTML / XML / JSX TAGS */
/* Simbol kurung siku tag (<, >, </, />) -> Abu-abu */
.ace-vsc-dark-plus .ace_meta.ace_tag.ace_punctuation,
.ace-vsc-dark-plus .ace_meta.ace_tag .ace_punctuation {
  color: #808080 !important;
}

/* Nama tag bawaan (div, h3, p, span) -> Biru */
.ace-vsc-dark-plus .ace_meta.ace_tag.ace_tag-name,
.ace-vsc-dark-plus .ace_entity.ace_name.ace_tag {
  color: #569cd6 !important;
}

/* Nama tag komponen React (InputCode) -> Teal */
.ace-vsc-dark-plus .ace_support.ace_class.ace_component.ace_xml {
  color: #4ec9b0 !important;
}

/* 12. ATTRIBUTES (className, length, pattern, id, style) -> Biru Muda */
.ace-vsc-dark-plus .ace_entity.ace_other.ace_attribute-name {
  color: #9cdcfe !important;
}

/* 13. CSS RULES */
.ace-vsc-dark-plus .ace_entity.ace_other.ace_attribute-name.ace_class {
  color: #d7ba7d !important;
}
.ace-vsc-dark-plus .ace_entity.ace_other.ace_attribute-name.ace_id {
  color: #569cd6 !important;
}
.ace-vsc-dark-plus .ace_support.ace_type.ace_property-name {
  color: #9cdcfe !important;
}
.ace-vsc-dark-plus .ace_support.ace_constant.ace_property-value {
  color: #ce9178 !important;
}

/* 14. OPERATORS & PUNCTUATION (=, +, -, *, /, =>, {, }, (, )) */
.ace-vsc-dark-plus .ace_keyword.ace_operator {
  color: #d4d4d4 !important;
}
.ace-vsc-dark-plus .ace_paren,
.ace-vsc-dark-plus .ace_punctuation.ace_operator {
  color: #d4d4d4 !important;
}

/* 15. SCROLLBAR MODERN VS CODE DARK */
.ace-vsc-dark-plus .ace_scrollbar {
  z-index: 15 !important;
}
.ace-vsc-dark-plus .ace_scrollbar::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.ace-vsc-dark-plus .ace_scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.ace-vsc-dark-plus .ace_scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.22);
  border-radius: 5px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
.ace-vsc-dark-plus .ace_scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.38);
  background-clip: padding-box;
}

/* 16. FLOATING SEARCHBOX DARK MODE */
.ace-vsc-dark-plus .ace_search {
  background: #252526 !important;
  color: #d4d4d4 !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  border-top: none !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5) !important;
  border-radius: 0 0 6px 6px !important;
  padding: 6px 10px !important;
}
.ace-vsc-dark-plus .ace_search_field {
  background: #3c3c3c !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 4px !important;
  padding: 3px 8px !important;
  outline: none !important;
}
.ace-vsc-dark-plus .ace_search_field:focus {
  border-color: #569cd6 !important;
}
.ace-vsc-dark-plus .ace_searchbtn {
  background: #333333 !important;
  color: #cccccc !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  border-radius: 4px !important;
  margin: 0 2px !important;
}
.ace-vsc-dark-plus .ace_searchbtn:hover {
  background: #444444 !important;
  color: #ffffff !important;
}
.ace-vsc-dark-plus .ace_button {
  background: #333333 !important;
  color: #cccccc !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  border-radius: 4px !important;
}
.ace-vsc-dark-plus .ace_button.checked {
  background: #094771 !important;
  border-color: #007acc !important;
  color: #ffffff !important;
}
.ace-vsc-dark-plus .ace_search_counter {
  color: #858585 !important;
}
`

// CSS untuk VS Code Light+
export const VSC_LIGHT_PLUS_CSS = `
.ace-vsc-light-plus {
  background-color: #ffffff !important;
  color: #000000 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
}

.ace-vsc-light-plus .ace_gutter {
  background: #ffffff !important;
  color: #237893 !important;
  border-right: 1px solid rgba(0, 0, 0, 0.08) !important;
}

.ace-vsc-light-plus .ace_gutter-active-line {
  background-color: #f3f3f3 !important;
  color: #0b216f !important;
}

.ace-vsc-light-plus .ace_print-margin {
  width: 1px;
  background: rgba(0, 0, 0, 0.08);
}

.ace-vsc-light-plus .ace_cursor {
  color: #000000 !important;
}

.ace-vsc-light-plus .ace_marker-layer .ace_selection {
  background: #add6ff !important;
}

.ace-vsc-light-plus .ace_marker-layer .ace_active-line {
  background: #f8f8f8 !important;
}

.ace-vsc-light-plus .ace_fold {
  background-color: #0000ff !important;
  border-color: #237893 !important;
}

/* 1. KEYWORDS (import, from, export, default, return) -> Ungu */
.ace-vsc-light-plus .ace_keyword {
  color: #af00db !important;
}

/* 2. STORAGE (const, let, var, function, class) -> Biru */
.ace-vsc-light-plus .ace_storage,
.ace-vsc-light-plus .ace_storage.ace_type {
  color: #0000ff !important;
}

/* 3. FUNCTION NAMES -> Cokelat Emas */
.ace-vsc-light-plus .ace_entity.ace_name.ace_function,
.ace-vsc-light-plus .ace_support.ace_function {
  color: #795e26 !important;
}

/* 4. REACT COMPONENTS / CLASSES -> Teal Biru */
.ace-vsc-light-plus .ace_support.ace_class,
.ace-vsc-light-plus .ace_support.ace_type,
.ace-vsc-light-plus .ace_entity.ace_name.ace_type,
.ace-vsc-light-plus .ace_support.ace_class.ace_component,
.ace-vsc-light-plus .ace_support.ace_class.ace_identifier {
  color: #267f99 !important;
}

/* 5. IDENTIFIERS & VARIABLES -> Biru Tua */
.ace-vsc-light-plus .ace_identifier,
.ace-vsc-light-plus .ace_variable,
.ace-vsc-light-plus .ace_variable.ace_parameter {
  color: #001080 !important;
}

/* 6. STRINGS -> Merah Gelap */
.ace-vsc-light-plus .ace_string,
.ace-vsc-light-plus .ace_string.ace_attribute-value {
  color: #a31515 !important;
}

/* 7. NUMBERS -> Hijau Gelap */
.ace-vsc-light-plus .ace_constant.ace_numeric {
  color: #098658 !important;
}

/* 8. CONSTANTS -> Biru */
.ace-vsc-light-plus .ace_constant.ace_language {
  color: #0000ff !important;
}

/* 9. COMMENTS -> Hijau */
.ace-vsc-light-plus .ace_comment {
  color: #008000 !important;
  font-style: italic !important;
}

/* 10. TAGS & PUNCTUATION */
.ace-vsc-light-plus .ace_meta.ace_tag.ace_punctuation,
.ace-vsc-light-plus .ace_meta.ace_tag .ace_punctuation {
  color: #800000 !important;
}

.ace-vsc-light-plus .ace_meta.ace_tag.ace_tag-name,
.ace-vsc-light-plus .ace_entity.ace_name.ace_tag {
  color: #800000 !important;
}

.ace-vsc-light-plus .ace_support.ace_class.ace_component.ace_xml {
  color: #267f99 !important;
}

/* 11. ATTRIBUTES -> Merah */
.ace-vsc-light-plus .ace_entity.ace_other.ace_attribute-name {
  color: #e50000 !important;
}

/* 12. CSS RULES */
.ace-vsc-light-plus .ace_entity.ace_other.ace_attribute-name.ace_class {
  color: #267f99 !important;
}
.ace-vsc-light-plus .ace_support.ace_type.ace_property-name {
  color: #001080 !important;
}

.ace-vsc-light-plus .ace_keyword.ace_operator {
  color: #000000 !important;
}

/* 13. SCROLLBAR MODERN VS CODE LIGHT */
.ace-vsc-light-plus .ace_scrollbar {
  z-index: 15 !important;
}
.ace-vsc-light-plus .ace_scrollbar::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.ace-vsc-light-plus .ace_scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.ace-vsc-light-plus .ace_scrollbar::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.22);
  border-radius: 5px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
.ace-vsc-light-plus .ace_scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.4);
  background-clip: padding-box;
}

/* 14. FLOATING SEARCHBOX LIGHT MODE */
.ace-vsc-light-plus .ace_search {
  background: #f3f3f3 !important;
  color: #333333 !important;
  border: 1px solid #d4d4d4 !important;
  border-top: none !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15) !important;
  border-radius: 0 0 6px 6px !important;
  padding: 6px 10px !important;
}
.ace-vsc-light-plus .ace_search_field {
  background: #ffffff !important;
  color: #000000 !important;
  border: 1px solid #cccccc !important;
  border-radius: 4px !important;
  padding: 3px 8px !important;
  outline: none !important;
}
.ace-vsc-light-plus .ace_search_field:focus {
  border-color: #007acc !important;
}
.ace-vsc-light-plus .ace_searchbtn {
  background: #ffffff !important;
  color: #333333 !important;
  border: 1px solid #cccccc !important;
  border-radius: 4px !important;
  margin: 0 2px !important;
}
.ace-vsc-light-plus .ace_searchbtn:hover {
  background: #e8e8e8 !important;
}
.ace-vsc-light-plus .ace_button {
  background: #ffffff !important;
  color: #333333 !important;
  border: 1px solid #cccccc !important;
  border-radius: 4px !important;
}
.ace-vsc-light-plus .ace_button.checked {
  background: #e5f1fb !important;
  border-color: #007acc !important;
  color: #007acc !important;
}
.ace-vsc-light-plus .ace_search_counter {
  color: #666666 !important;
}
`

/**
 * Daftarkan tema VS Code Dark+ dan VS Code Light+ ke Ace Editor jika belum terdaftar
 */
export function registerVscThemes() {
  if (typeof window === 'undefined') return

  // 1. Tema Dark+
  try {
    const aceTarget = (typeof window !== 'undefined' && (window as any).ace) ? (window as any).ace : ace
    const aceAny = aceTarget as any
    if (!aceAny || !aceAny.define) return

    aceAny.define('ace/theme/vsc_dark_plus-css', ['require', 'exports', 'module'], function (
      _req: any,
      _exports: any,
      module: any
    ) {
      module.exports = VSC_DARK_PLUS_CSS
    })

    aceAny.define(
      'ace/theme/vsc_dark_plus',
      ['require', 'exports', 'module', 'ace/theme/vsc_dark_plus-css', 'ace/lib/dom'],
      function (require: any, exports: any) {
        exports.isDark = true
        exports.cssClass = 'ace-vsc-dark-plus'
        exports.cssText = require('./vsc_dark_plus-css')
        const dom = require('../lib/dom')
        if (dom && dom.importCssString) {
          dom.importCssString(exports.cssText, exports.cssClass, false)
        }
      }
    )

    // 2. Tema Light+
    aceAny.define('ace/theme/vsc_light_plus-css', ['require', 'exports', 'module'], function (
      _req: any,
      _exports: any,
      module: any
    ) {
      module.exports = VSC_LIGHT_PLUS_CSS
    })

    aceAny.define(
      'ace/theme/vsc_light_plus',
      ['require', 'exports', 'module', 'ace/theme/vsc_light_plus-css', 'ace/lib/dom'],
      function (require: any, exports: any) {
        exports.isDark = false
        exports.cssClass = 'ace-vsc-light-plus'
        exports.cssText = require('./vsc_light_plus-css')
        const dom = require('../lib/dom')
        if (dom && dom.importCssString) {
          dom.importCssString(exports.cssText, exports.cssClass, false)
        }
      }
    )
  } catch (err) {
    console.warn('[CodeEditor] Gagal mendaftarkan tema VS Code ke Ace:', err)
  }
}
