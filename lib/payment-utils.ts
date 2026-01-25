// Payment utility functions

export interface PaymentMethodInfo {
  method: string
  code: string
  number?: string
  displayName: string
}

/**
 * Generate USSD code for mobile money payment
 */
export function generateUSSDCode(
  paymentMethod: string,
  paymentValue: string,
  amount: number
): string | null {
  if (!paymentValue) return null

  const amountStr = Math.round(amount).toString()

  switch (paymentMethod) {
    case "MOMO_CODE":
      // Format: *182*8*1*{momo_code}*{amount}#
      return `*182*8*1*${paymentValue}*${amountStr}#`

    case "MTN_NUMBER":
      // Format: *182*1*1*{mtn_number}*{amount}#
      return `*182*1*1*${paymentValue}*${amountStr}#`

    case "TIGO_NUMBER":
    case "AIRTEL_NUMBER":
      // Format: *182*1*2*{number}*{amount}#
      return `*182*1*2*${paymentValue}*${amountStr}#`

    case "ON_DELIVERY":
      return null

    default:
      return null
  }
}

/**
 * Generate QR code data URL for payment
 * This creates a simple text-based QR code representation
 * In production, you'd use a library like 'qrcode' or 'qrcode.react'
 */
export function generateQRCodeData(ussdCode: string): string {
  // For now, return the USSD code as text
  // In production, use a QR code library to generate actual QR code image
  return ussdCode
}

/**
 * Get payment method display info
 */
export function getPaymentMethodInfo(
  paymentMethod: string,
  paymentValue: string,
  displayName?: string
): PaymentMethodInfo {
  return {
    method: paymentMethod,
    code: paymentValue || "",
    displayName: displayName || paymentMethod,
  }
}
