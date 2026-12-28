import { persisted } from './persisted';

// Which parts of the scoreboard are shown.
export const layers = persisted<App.Layers>('layers', {
    teamLogos: true,
    event: true,
    sponsor: true,
    map: true
});
