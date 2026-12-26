import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './payment-result.component.html',
})
export class PaymentResultComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly gateway = signal('ONLINE');
  readonly isSuccess = signal(false);
  readonly transactionRef = signal<string | null>(null);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const gw = (params.get('gateway') || 'ONLINE').toUpperCase();
    this.gateway.set(gw);

    if (params.get('status') === 'cancel') {
      this.isSuccess.set(false);
      return;
    }

    if (gw === 'VNPAY') {
      const code = params.get('vnp_ResponseCode');
      this.isSuccess.set(code === '00');
      this.transactionRef.set(params.get('vnp_TxnRef') || params.get('vnp_TransactionNo'));
    } else if (gw === 'STRIPE') {
      const sessionId = params.get('session_id');
      this.isSuccess.set(!!sessionId);
      this.transactionRef.set(sessionId);
    } else {
      this.isSuccess.set(true);
    }
  }
}
