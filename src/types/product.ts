/**
 * Tipe Product buat komponen product/ Component Kit (diadaptasi dari
 * /app/types/product.ts). MURNI referensi visual e-commerce --
 * TIDAK match skema produk Deweb (Deweb jual Container/VPS/Database/dst,
 * lihat schema/deweb_portal_d1_schema.sql `products` table, field beda
 * total). Disertakan untuk kelengkapan Component Kit (2026-07-26, tarik
 * semua per keputusan user), bukan berarti dipakai langsung di Portal.
 */
export interface ProductTag {
  id?: string | number
  name: string
  bg_color?: string
  text_color?: string
}

export interface ProductType {
  id: string | number
  name: string
  brand?: string
  price: number
  discount_price: number
  image_small_url?: string
  rating: number
  sale_count: number
  qty_available?: number
  in_wishlist?: boolean
  tag_ids?: ProductTag[]
}
