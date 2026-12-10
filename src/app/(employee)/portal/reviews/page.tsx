import { redirect } from '@/lib/global/navigation'

/** Merged into /portal/performance. Kept so notification deep-links survive. */
export default function LegacyReviewsPage() {
  redirect('/portal/performance?tab=reviews')
}
