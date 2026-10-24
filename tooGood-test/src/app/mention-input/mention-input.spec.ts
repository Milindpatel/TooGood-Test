import { TestBed } from '@angular/core/testing';
import { MentionInput, mentionQuery } from './mention-input';

const people = [
  { id: 0, name: 'ram' },
  { id: 1, name: 'shyam' },
  { id: 2, name: 'sushil' },
  { id: 3, name: 'ram4' },
];

describe('mentionQuery', () => {
  it('returns the text after the last @', () => {
    expect(mentionQuery('hello @ra')).toBe('ra');
    expect(mentionQuery('a@b @')).toBe('');
    expect(mentionQuery('no mention')).toBeNull();
  });
});

describe('MentionInput', () => {
  async function setup() {
    const fixture = TestBed.createComponent(MentionInput);
    fixture.componentRef.setInput('options', people);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const type = async (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const key = async (k: string) => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: k, cancelable: true }));
      await fixture.whenStable();
    };
    return { fixture, el, input, type, key, cmp: fixture.componentInstance };
  }

  it('shows no suggestions until @ is typed', async () => {
    const { el, type } = await setup();
    await type('hello');
    expect(el.querySelectorAll('li').length).toBe(0);
    await type('hello @ra');
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual(['ram', 'ram4']);
  });

  it('navigates with arrow keys (wrapping) and selects with Enter', async () => {
    const { el, type, key, cmp } = await setup();
    await type('hi @ra');
    await key('ArrowUp'); // wraps to the last item
    expect(el.querySelector('li.active')?.textContent?.trim()).toBe('ram4');
    await key('ArrowDown');
    expect(el.querySelector('li.active')?.textContent?.trim()).toBe('ram');
    await key('Enter');
    expect(cmp.selected()).toEqual([{ id: 0, name: 'ram', textBefore: 'hi' }]);
    expect(cmp.text()).toBe('');
    expect(el.querySelector('.badge')?.textContent).toBe('@ram');
  });

  it('selects on an exact name match and hides already-selected people', async () => {
    const { type, cmp } = await setup();
    await type('@shyam');
    expect(cmp.selected().map((m) => m.name)).toEqual(['shyam']);
    await type('@sh');
    expect(cmp.suggestions().map((m) => m.name)).toEqual(['sushil']);
  });

  it('Backspace on empty input removes the last mention and restores its text', async () => {
    const { type, key, cmp } = await setup();
    await type('hello @shyam');
    await key('Backspace');
    expect(cmp.selected()).toEqual([]);
    expect(cmp.text()).toBe('hello');
    expect(cmp.suggestions().length).toBe(0);
  });

  it('Backspace with nothing selected does nothing (used to throw)', async () => {
    const { key, cmp } = await setup();
    await key('Backspace');
    expect(cmp.selected()).toEqual([]);
  });

  it('does not change the options passed in', async () => {
    const { type } = await setup();
    await type('x @ram ');
    await type('@ram');
    expect(people).toEqual([
      { id: 0, name: 'ram' },
      { id: 1, name: 'shyam' },
      { id: 2, name: 'sushil' },
      { id: 3, name: 'ram4' },
    ]);
  });
});
