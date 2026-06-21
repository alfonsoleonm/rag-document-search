import { Component, signal, inject } from '@angular/core';
import { ContractService, QueryResult } from '../../services/contract.service';

@Component({
  selector: 'app-query-panel',
  standalone: true,
  templateUrl: './query-panel.component.html',
  styleUrl: './query-panel.component.scss',
})
export class QueryPanelComponent {
  private readonly contractService = inject(ContractService);

  question = signal('');
  loading = signal(false);
  results = signal<QueryResult[]>([]);
  error = signal<string | null>(null);
  searched = signal(false);

  onInput(event: Event) {
    this.question.set((event.target as HTMLTextAreaElement).value);
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      this.submit();
    }
  }

  submit() {
    const q = this.question().trim();
    if (!q || this.loading()) return;

    this.loading.set(true);
    this.results.set([]);
    this.error.set(null);
    this.searched.set(false);

    this.contractService.query(q).subscribe({
      next: (res) => {
        this.results.set(res.results.slice(0, 3));
        this.searched.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? err?.message ?? 'Query failed');
        this.loading.set(false);
      },
    });
  }
}
