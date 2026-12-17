import { afterNextRender, Component, ElementRef, OnDestroy, signal, viewChild } from '@angular/core';
import type { StoreType } from 'polotno/model/store';

const DRAFT = 'polotno-angular-draft';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnDestroy {
  private editor = viewChild.required<ElementRef<HTMLDivElement>>('editor');
  private closed = false;
  private destroy?: () => void;
  private unsubscribe?: () => void;

  store = signal<StoreType | null>(null);
  pageCount = signal(0);
  message = signal('Loading editor…');

  constructor() {
    afterNextRender(async () => {
      const { createPolotnoApp } = await import('polotno');
      if (this.closed) return;

      const { store, destroy } = createPolotnoApp({
        container: this.editor().nativeElement,
        key: 'nFA5H9elEytDyPyvKL7T', // Replace the polotno.com demo key with your browser key.
        showCredit: true,
      });
      this.destroy = destroy;
      this.store.set(store);

      try {
        const saved = localStorage.getItem(DRAFT);
        if (saved) store.loadJSON(JSON.parse(saved));
        this.message.set(saved ? 'Draft restored' : '');
      } catch (error) {
        console.error(error);
        this.message.set('Could not open the local draft.');
      }

      this.pageCount.set(store.pages.length);
      this.unsubscribe = store.on('change', () => {
        this.pageCount.set(store.pages.length);
        this.message.set('');
      });
    });
  }

  save(store: StoreType) {
    try {
      localStorage.setItem(DRAFT, JSON.stringify(store.toJSON()));
      this.message.set('Saved in this browser');
    } catch (error) {
      console.error(error);
      this.message.set('Could not save in this browser.');
    }
  }

  ngOnDestroy() {
    this.closed = true;
    this.unsubscribe?.();
    this.destroy?.();
  }
}
