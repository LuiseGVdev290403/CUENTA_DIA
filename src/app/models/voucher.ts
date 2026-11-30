// Interfaz para cuando envías a guardar (POST)
export interface VoucherRequest {
  price: number | null;
  description: string | null;
  date: Date | string | null;
  receipt_url: string | null;
  userId: number | null;
  storeId: number | null;
  accountId: number | null;
  tagsId: number[] | null;
  voucherDetails: Array<VoucherDetailsRequest> | []; // Corregido: de vouchersDetails a voucherDetails
}

export interface VoucherDetailsRequest {
  description: string | null;
  quantity: number | null;
  unit_price: number | null;
  subtotal: number | null;
  productId: number | null;
}

// Interfaz para cuando recibes la respuesta del GET (con el ID del voucher y sus detalles)
export interface VoucherResponse {
  id: number;
  description: string | null;
  price: number | null;
  date: string | null;
  receipt_url: string | null;
  userId: number | null;
  storeId: number | null;
  accountId: number | null;
  voucherDetailResponses: Array<VoucherDetailResponse>; // Coincide exactamente con Postman
}

export interface VoucherDetailResponse {
  id: number;
  description: string | null;
  quantity: number | null;
  unit_price: number | null;
  subtotal: number | null;
  productId: number | null;
}
