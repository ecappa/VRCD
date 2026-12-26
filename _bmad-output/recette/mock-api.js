/* Fixture synthétique. Installer seulement dans une copie temporaire du renderer. */
const none = () => () => {}
const answer = (value) => async () => value
const timestamp = '2026-12-26T15:00:00Z'
const titles = [
  'À travers les Alpes',
  'Atelier orbital',
  'Bassin des étoiles',
  'Cartes du silence',
  'Dérive boréale',
  'Échos de quartz',
  'Flèches de cuivre',
  'Galerie des dunes',
  'Horizon des marées',
  'Jardins en apesanteur',
  'Le phare d’Équinoxe',
  'Mémoires du littoral',
  'Nuages lenticulaires',
  'Observatoire de minuit',
  'Passage des comètes',
  'Réserve de lumière',
  'Sentier des cimes',
  'Traversée d’Argile',
  'Vallée suspendue',
  'Voiles du matin'
]

const games = Array.from({ length: 3085 }, (_, index) => ({
  id: String(index),
  name: index < titles.length ? titles[index] : `Expédition ${String(index).padStart(4, '0')}`,
  packageName: `dev.sidedeck.demo.game${index}`,
  version: `${1 + (index % 4)}.${index % 17}`,
  size: `${(1.2 + (index % 16) * 0.32).toFixed(2)} GB`,
  releaseName: `sidedeck-fixture-${index}`,
  downloads: 1200 + index * 89,
  lastUpdated: timestamp,
  thumbnailPath: '',
  notePath: '',
  isPort: index % 17 === 8
}))

const queue = [
  {
    gameId: games[3].id,
    packageName: games[3].packageName,
    addedDate: Date.parse(timestamp),
    downloadPath: '/fixture/downloads',
    releaseName: games[3].releaseName,
    gameName: games[3].name,
    status: 'Downloading',
    progress: 42,
    speed: '18 MB/s',
    eta: '2 min'
  },
  {
    gameId: games[8].id,
    packageName: games[8].packageName,
    addedDate: Date.parse(timestamp),
    downloadPath: '/fixture/downloads',
    releaseName: games[8].releaseName,
    gameName: games[8].name,
    status: 'Queued',
    progress: 0
  }
]

window.api = {
  dependency: {
    getStatus: answer({
      sevenZip: { ready: true },
      rclone: { ready: true },
      adb: { ready: true },
      services: 'INITIALIZED'
    })
  },
  onDependencyProgress: none,
  onDependencySetupComplete: none,
  onDependencySetupError: none,
  app: {
    getVersion: answer('2.2.0'),
    onCloseRequested: none,
    confirmClose: () => {}
  },
  settings: {
    getDownloadPath: answer('/fixture/downloads'),
    getExtractionPath: answer('/fixture/extracted'),
    getDownloadSpeedLimit: answer(0),
    getUploadSpeedLimit: answer(0),
    getColorScheme: answer('light'),
    getServerConfig: answer({
      baseUri: 'https://catalogue.invalid',
      password: '',
      name: 'Fixture'
    }),
    getMaxConcurrentDownloads: answer(3),
    getExistingDownloadAction: answer('ask'),
    getDownloadProxySettings: answer({ enabled: false, host: '', port: 0 })
  },
  games: {
    getGames: answer(games),
    getLastSyncTime: answer(timestamp),
    forceSync: answer(games),
    primeDescriptions: answer({}),
    getDescription: answer({ status: 'not-found', language: 'en', fetchedAt: 0 }),
    getTrailerUrl: answer(null),
    getNote: answer(''),
    getBlacklistGames: answer([]),
    onDownloadProgress: none,
    onBackgroundSyncComplete: none,
    onBackgroundSyncError: none
  },
  mirrors: {
    getMirrors: answer([]),
    getActiveMirror: answer(null),
    onMirrorsUpdated: none,
    onMirrorTestProgress: none
  },
  adb: {
    startTrackingDevices: () => {},
    stopTrackingDevices: () => {},
    listDevices: answer([]),
    onDeviceAdded: none,
    onDeviceChanged: none,
    onDeviceRemoved: none,
    onTrackerError: none,
    onInstallationCompleted: none,
    onSideloadProgress: none,
    onInstallProgress: none,
    onDeviceDownloadProgress: none,
    onDeviceProgress: none,
    onSideloadStatus: none
  },
  wifiBookmarks: { getAll: answer([]) },
  downloads: {
    getQueue: answer(queue),
    getStorageStatus: answer({
      path: '/fixture/downloads',
      state: 'available',
      error: null,
      code: null
    }),
    setAppConnectionState: () => {},
    onQueueUpdated: none,
    onStorageStatusChanged: none,
    onManualInstallProgress: none
  },
  uploads: { getQueue: answer([]), onQueueUpdated: none, onUploadProgress: none },
  backup: { listBackups: answer([]) }
}
