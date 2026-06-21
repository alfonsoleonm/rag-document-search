import { Component } from '@angular/core';
import { IngestPanelComponent } from './components/ingest-panel/ingest-panel.component';
import { QueryPanelComponent } from './components/query-panel/query-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IngestPanelComponent, QueryPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
