export type PaymentGateway = 'VNPAY' | 'STRIPE';
export type CheckoutMethod = 'COD' | PaymentGateway;

export interface PaymentInitRequest {
  orderCode: string;
  paymentGateway: PaymentGateway;
}

export interface PaymentInitResponse {
  paymentUrl: string;
  gatewayTransactionId: string;
  paymentGateway: PaymentGateway;
}
