import { Directive, computed, input } from '@angular/core';
import { Category } from '@core/interface';

const ACCENTS: Record<Category, string> = {
  input: 'var(--electric-violet)',
  audio: 'var(--vivid-pink)',
  video: 'var(--orange-red)',
  desk: 'var(--bright-blue)',
};

/** Sets the `--accent` CSS variable on its element from a product category. */
@Directive({
  selector: '[appCategoryAccent]',
  host: {
    '[style.--accent]': 'accent()',
  },
})
export class CategoryAccent {
  readonly category = input.required<Category>({ alias: 'appCategoryAccent' });

  protected readonly accent = computed(() => ACCENTS[this.category()]);
}
