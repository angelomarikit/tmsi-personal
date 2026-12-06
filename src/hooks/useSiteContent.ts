import { aboutBio } from '@/data/site-content'
import {
  fetchAboutSettings,
  fetchCategories,
  fetchEntries,
  fetchPaymentMethods,
  mediaUrl,
  type AboutSettings,
  type ContentCategory,
  type ContentEntry,
  type ContentSection,
  type PaymentMethod,
} from '@/lib/supabase/cms'
import { useEffect, useState } from 'react'

export type PublicPayment = {
  id: string
  label: string
  accountName: string
  accountDetail: string
  instructions: string
  qrUrl: string | null
}

const fallbackPayment: PublicPayment = {
  id: 'default',
  label: 'Metrobank InstaPay / QR Ph',
  accountName: 'Raul Cardona',
  accountDetail: 'Account ending in 2357',
  instructions: 'Donate via Metrobank InstaPay / QR Ph.',
  qrUrl: '/assets/payment/metrobank-qr.jpg',
}

function toPublicPayment(row: PaymentMethod): PublicPayment {
  return {
    id: row.id,
    label: row.label,
    accountName: row.account_name,
    accountDetail: row.account_detail ?? '',
    instructions: row.instructions ?? row.label,
    qrUrl: mediaUrl(row.qr_path),
  }
}

export function usePaymentMethods() {
  const [methods, setMethods] = useState<PublicPayment[]>([fallbackPayment])

  useEffect(() => {
    let cancelled = false
    void fetchPaymentMethods().then((rows) => {
      if (cancelled || rows.length === 0) return
      setMethods(rows.map(toPublicPayment))
    })
    return () => {
      cancelled = true
    }
  }, [])

  return methods
}

export function useAboutContent() {
  const [bio, setBio] = useState(aboutBio)

  useEffect(() => {
    let cancelled = false
    void fetchAboutSettings().then((remote) => {
      if (cancelled || !remote) return
      setBio({
        ...aboutBio,
        degrees: remote.degrees || aboutBio.degrees,
        descriptors: remote.descriptors || aboutBio.descriptors,
        paragraphs: remote.paragraphs?.length ? remote.paragraphs : aboutBio.paragraphs,
        atGlance: {
          ...aboutBio.atGlance,
          dateOfBirth: remote.dateOfBirth || aboutBio.atGlance.dateOfBirth,
          placeOfBirth: remote.placeOfBirth || aboutBio.atGlance.placeOfBirth,
          residence: remote.residence || aboutBio.atGlance.residence,
          roles: remote.roles?.length ? remote.roles : aboutBio.atGlance.roles,
        },
      })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return bio
}

export function aboutToSettings(): AboutSettings {
  return {
    degrees: aboutBio.degrees,
    descriptors: aboutBio.descriptors,
    paragraphs: [...aboutBio.paragraphs],
    dateOfBirth: aboutBio.atGlance.dateOfBirth,
    placeOfBirth: aboutBio.atGlance.placeOfBirth,
    residence: aboutBio.atGlance.residence,
    roles: [...aboutBio.atGlance.roles],
  }
}

export function useSectionCategories(section: ContentSection) {
  const [categories, setCategories] = useState<ContentCategory[]>([])

  useEffect(() => {
    let cancelled = false
    void fetchCategories(section).then((rows) => {
      if (!cancelled) setCategories(rows)
    })
    return () => {
      cancelled = true
    }
  }, [section])

  return categories
}

export function usePublishedSection(section: ContentSection) {
  const [entries, setEntries] = useState<ContentEntry[] | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetchEntries(section).then((rows) => {
      if (!cancelled) setEntries(rows)
    })
    return () => {
      cancelled = true
    }
  }, [section])

  return entries
}
