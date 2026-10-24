import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';

export interface Mention {
  id: number;
  name: string;
}

/** A selected mention plus the free text typed before its "@". */
export interface SelectedMention extends Mention {
  textBefore: string;
}

/** Returns the query typed after the last "@", or null if there is no "@". */
export function mentionQuery(text: string): string | null {
  const at = text.lastIndexOf('@');
  return at === -1 ? null : text.slice(at + 1);
}

/**
 * Text input with @mention autocomplete.
 * Type "@" and part of a name to see suggestions; use the arrow keys and Enter
 * (or click) to pick one, or type the full name exactly. Backspace in an empty
 * input removes the last mention and restores the text that came before it.
 */
@Component({
  selector: 'app-mention-input',
  templateUrl: './mention-input.html',
  styleUrl: './mention-input.css',
})
export class MentionInput {
  /** All people that can be mentioned. */
  readonly options = input.required<Mention[]>();
  readonly label = input('Mention someone');

  readonly text = signal('');
  readonly selected = signal<SelectedMention[]>([]);
  readonly activeIndex = signal(0);
  readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('field');

  /** Options not yet selected. */
  readonly available = computed(() => {
    const taken = new Set(this.selected().map((m) => m.id));
    return this.options().filter((o) => !taken.has(o.id));
  });

  readonly suggestions = computed(() => {
    const query = mentionQuery(this.text());
    if (query === null) return [];
    const q = query.toLowerCase();
    return this.available().filter((o) => o.name.toLowerCase().includes(q));
  });

  readonly listOpen = computed(() => this.suggestions().length > 0);

  onInput(value: string): void {
    this.text.set(value);
    this.activeIndex.set(0);

    // Typing a full name after "@" selects it straight away.
    const query = mentionQuery(value);
    const exact = query ? this.available().find((o) => o.name.toLowerCase() === query.toLowerCase()) : undefined;
    if (exact) this.select(exact);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.suggestions().length;
    switch (event.key) {
      case 'ArrowDown':
        if (count) {
          event.preventDefault();
          this.activeIndex.update((i) => (i + 1) % count);
        }
        break;
      case 'ArrowUp':
        if (count) {
          event.preventDefault();
          this.activeIndex.update((i) => (i - 1 + count) % count);
        }
        break;
      case 'Enter':
        if (count) {
          event.preventDefault();
          this.select(this.suggestions()[this.activeIndex()]);
        }
        break;
      case 'Escape':
        if (count) this.text.update((t) => t.slice(0, t.lastIndexOf('@')));
        break;
      case 'Backspace':
        if (this.text() === '' && this.selected().length) {
          event.preventDefault();
          this.removeLast();
        }
        break;
    }
  }

  select(option: Mention): void {
    const text = this.text();
    const at = text.lastIndexOf('@');
    const textBefore = (at === -1 ? text : text.slice(0, at)).trimEnd();
    this.selected.update((list) => [...list, { ...option, textBefore }]);
    this.text.set('');
    this.activeIndex.set(0);
    this.inputRef().nativeElement.focus();
  }

  removeLast(): void {
    const list = this.selected();
    const last = list[list.length - 1];
    this.selected.set(list.slice(0, -1));
    this.text.set(last.textBefore);
  }
}
