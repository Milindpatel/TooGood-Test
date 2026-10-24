import { Component } from '@angular/core';
import { Mention, MentionInput } from './mention-input/mention-input';

@Component({
  selector: 'app-root',
  imports: [MentionInput],
  template: `
    <main class="container py-5 col-md-8">
      <h1 class="h3 mb-4">TooGood test: @mention input</h1>
      <app-mention-input label="Test" [options]="people" />
    </main>
  `,
})
export class App {
  readonly people: Mention[] = [
    { id: 0, name: 'ram' },
    { id: 1, name: 'shyam' },
    { id: 2, name: 'sushil' },
    { id: 3, name: 'sushil1' },
    { id: 4, name: 'sushil2' },
    { id: 5, name: 'sushil3' },
    { id: 6, name: 'sushil4' },
    { id: 7, name: 'ram4' },
    { id: 8, name: '4ram1' },
  ];
}
