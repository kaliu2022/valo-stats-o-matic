import { persisted } from './persisted';

// The logos picked in the editor, as data URLs.
export const logos = persisted<App.Logos>('logos', {});
