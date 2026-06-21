import { Component, signal, inject } from '@angular/core';
import { ContractService, IngestResponse } from '../../services/contract.service';

@Component({
  selector: 'app-ingest-panel',
  standalone: true,
  templateUrl: './ingest-panel.component.html',
  styleUrl: './ingest-panel.component.scss',
})
export class IngestPanelComponent {
  private readonly contractService = inject(ContractService);

  dragOver = signal(false);
  selectedFile = signal<File | null>(null);
  loading = signal(false);
  success = signal<IngestResponse | null>(null);
  error = signal<string | null>(null);

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.dragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file?.type === 'application/pdf') {
      this.selectFile(file);
    }
  }

  onFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.selectFile(file);
  }

  private selectFile(file: File) {
    this.selectedFile.set(file);
    this.success.set(null);
    this.error.set(null);
  }

  upload() {
    const file = this.selectedFile();
    if (!file || this.loading()) return;

    this.loading.set(true);
    this.success.set(null);
    this.error.set(null);

    this.contractService.ingest(file).subscribe({
      next: (res) => {
        this.success.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? err?.message ?? 'Upload failed');
        this.loading.set(false);
      },
    });
  }
}
