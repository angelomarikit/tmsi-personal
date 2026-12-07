import { getSupabaseClient } from '@/lib/supabase/client'
import { uploadMembershipFile } from '@/lib/supabase/storage'
import { membershipCategories } from '@/data/site-content'

export type TlpsMembershipPayload = {
  categoryCode: string
  fullName: string
  preferredName: string
  applicationDate: string
  email: string
  mobile: string
  cityProvinceCountry: string
  occupation: string
  referral: string
  interests: string[]
  statement: string
  dateOfBirth: string
  gender: string
  address: string
  education: string
  declarationAccepted: boolean
  privacyAccepted: boolean
  idPhoto?: File
  signature?: File
  paymentReference?: string
  paymentDate?: string
  paymentReceipt?: File
  password?: string
}

function refCode() {
  return `TLPS-${Date.now().toString(36).toUpperCase()}`
}

function feeForCategory(code: string) {
  return membershipCategories.find((c) => c.code === code)?.fee ?? 0
}

export async function submitTlpsMembership(payload: TlpsMembershipPayload) {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured')

  if (!payload.declarationAccepted || !payload.privacyAccepted) {
    throw new Error('Please accept the declaration and privacy notice')
  }

  const fee = feeForCategory(payload.categoryCode)
  if (fee > 0) {
    if (!payload.paymentReference?.trim()) throw new Error('Enter payment reference number')
    if (!payload.paymentDate?.trim()) throw new Error('Enter payment date')
    if (!payload.paymentReceipt?.size) throw new Error('Upload payment receipt')
  }

  let userId: string | null = null
  const { data: sessionData } = await supabase.auth.getSession()
  if (sessionData.session?.user) {
    userId = sessionData.session.user.id
  } else if (payload.password && payload.password.length >= 8) {
    const { data: signUp, error: signErr } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: { full_name: payload.fullName.trim() },
      },
    })
    if (signErr) throw new Error(signErr.message)
    userId = signUp.user?.id ?? null
  }

  const reference = refCode()
  const appId = crypto.randomUUID()
  const autoApproved = payload.categoryCode === 'advocate'
  const prefix = appId

  let idPhotoPath: string | null = null
  let signaturePath: string | null = null
  let receiptPath: string | null = null

  if (payload.idPhoto?.size) {
    const ext = payload.idPhoto.name.split('.').pop() ?? 'jpg'
    idPhotoPath = `${prefix}/id-photo.${ext}`
    await uploadMembershipFile(idPhotoPath, payload.idPhoto)
  }

  if (payload.signature?.size) {
    const ext = payload.signature.name.split('.').pop() ?? 'png'
    signaturePath = `${prefix}/signature.${ext}`
    await uploadMembershipFile(signaturePath, payload.signature)
  }

  if (fee > 0 && payload.paymentReceipt) {
    const ext = payload.paymentReceipt.name.split('.').pop() ?? 'jpg'
    receiptPath = `receipts/${prefix}/receipt.${ext}`
    await uploadMembershipFile(receiptPath, payload.paymentReceipt, 'payment-receipts')
  }

  const { error: insertErr } = await supabase.from('tlps_membership_applications').insert({
    id: appId,
    applicant_id: userId,
    category_code: payload.categoryCode,
    status: autoApproved ? 'approved' : 'submitted',
    reference_code: reference,
    fee_amount: fee,
    full_name: payload.fullName.trim(),
    preferred_name: payload.preferredName.trim() || null,
    application_date: payload.applicationDate || null,
    email: payload.email.trim(),
    mobile: payload.mobile.trim(),
    city_province_country: payload.cityProvinceCountry.trim(),
    occupation: payload.occupation.trim() || null,
    referral_source: payload.referral.trim() || null,
    interests: payload.interests,
    statement_of_purpose: payload.statement.trim() || null,
    date_of_birth: payload.dateOfBirth || null,
    gender: payload.gender || null,
    address: payload.address.trim(),
    education: payload.education.trim() || null,
    id_photo_path: idPhotoPath,
    signature_path: signaturePath,
    payment_reference: fee > 0 ? payload.paymentReference?.trim() || null : null,
    payment_date: fee > 0 ? payload.paymentDate || null : null,
    payment_receipt_path: receiptPath,
    submitted_at: new Date().toISOString(),
    reviewed_at: autoApproved ? new Date().toISOString() : null,
  })

  if (insertErr) throw new Error(insertErr.message)

  return { referenceCode: reference, applicationId: appId, status: autoApproved ? 'approved' as const : 'submitted' as const }
}