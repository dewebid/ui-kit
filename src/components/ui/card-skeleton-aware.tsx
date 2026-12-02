/**
 * Titik sambung ui-kit <-> dev-kit -- SATU-SATUNYA tempat di ui-kit yang
 * boleh import dari @deweb/dev-kit. File ini OPSIONAL: kalau konsumen tidak
 * pernah import dari sini, @deweb/dev-kit tidak perlu ter-install sama
 * sekali (Card biasa di ./card.tsx tetap 100% independen).
 *
 * Pakai versi ini kalau mau prop `isLoading` otomatis tanpa import
 * CardSkeleton terpisah di tiap halaman (lihat Portal/Web/DEWEB_DEV_KIT.md
 * § 4 dan @deweb/dev-kit withSkeleton()):
 *
 *   import { Card } from '@deweb/ui-kit/src/components/ui/card-skeleton-aware'
 *   <Card isLoading={isLoading}>{data.name}</Card>
 *
 * Pakai ./card.tsx (lewat barrel `@deweb/ui-kit` biasa) kalau TIDAK butuh
 * fitur ini -- itu tetap default/rekomendasi, supaya project yang belum
 * pakai @deweb/dev-kit tidak wajib install dependency tambahan.
 */
import { withSkeleton } from '@deweb/dev-kit'
import { Card as CardBase } from './card'
import { CardSkeleton } from './skeletons'

const CardWithSkeleton = withSkeleton(CardBase, CardSkeleton)

export const Card = Object.assign(CardWithSkeleton, {
  Header: CardBase.Header,
  Title: CardBase.Title,
  Description: CardBase.Description,
  Content: CardBase.Content,
  Footer: CardBase.Footer,
  Field: CardBase.Field,
})
export { CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardField } from './card'
