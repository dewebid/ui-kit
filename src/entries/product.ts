// Entry point -- @deweb/ui-kit/product
// Component khusus e-commerce (ProductCard, ProductGrid, ProductSlider, dst). Sebagian
// depend ke 'components' (Badge dkk utk styling) -- consumer yang pakai subpath ini
// otomatis ikut narik 'components', tapi consumer yang TIDAK jual produk tidak perlu
// import subpath ini sama sekali.

export * from '../types/product'
export * from '../lib/product-utils'
