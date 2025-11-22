/** Public domain audio files from Internet Archive for testing */
export const TEST_AUDIO_URLS = [
  'https://archive.org/download/freepd/Animals%20Of%20The%20ABC%20Islands%20_%20Wild%20Caribbean%20_%20BBC%20Earth.mp3',
  'https://archive.org/download/freepd/Page2/120%20Monster.mp3',
  'https://archive.org/download/freepd/Page2/2006-June-26.mp3',
  'https://archive.org/download/freepd/Page2/80s%20Smooth%20Rocker.mp3',
  'https://archive.org/download/freepd/Page2/A%20Little%20Faith.mp3',
  'https://archive.org/download/freepd/Page2/Acid%20Beat.mp3',
  'https://archive.org/download/freepd/Page2/Action%20Introduction.mp3',
  'https://archive.org/download/freepd/Page2/Ambient%20B%20Eastern%20Thought.mp3',
  'https://archive.org/download/freepd/Page2/Battle%20Theme.mp3',
  'https://archive.org/download/freepd/Page2/Beatsaber%20Epic%20Fantasy.mp3',
  'https://archive.org/download/freepd/Page2/Blipmas.mp3',
  'https://archive.org/download/freepd/Page2/Boss%20Battle.mp3',
  'https://archive.org/download/freepd/Page2/Careless%20Riot.mp3',
  'https://archive.org/download/freepd/Page2/Chill%20A.mp3',
  'https://archive.org/download/freepd/Page2/Chillectro.mp3',
  'https://archive.org/download/freepd/Page2/Drum%20n%20Bass%20A%20Squish.mp3',
  'https://archive.org/download/freepd/Page2/Electronic%20A%20Groove%20Out.mp3',
  'https://archive.org/download/freepd/Page2/Future%20Setting%20A.mp3',
  'https://archive.org/download/freepd/Page2/Gotcha.mp3',
  'https://archive.org/download/freepd/Page2/Hip%20Hop%20A%20Outside.mp3',
  'https://archive.org/download/freepd/Page2/House%20A%20Square.mp3',
  'https://archive.org/download/freepd/Page2/Jungle%20A.mp3',
  'https://archive.org/download/freepd/Page2/New%20Age%20A%20Weathered.mp3',
  'https://archive.org/download/freepd/Page2/Rap%20Bad%20Brass%20Groove.mp3',
  'https://archive.org/download/freepd/Page2/Rain%20-%20remastered.mp3',
];

export function getFileName(url: string): string {
  return decodeURIComponent(url.split('/').pop() || 'unknown');
}
