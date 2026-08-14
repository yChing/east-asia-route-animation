// Editable route and label data.
//
// Remove a route: delete its airport code from `activeRoutes`.
// Add a route: add its code to `activeRoutes`, then add the airport position
// and four translated labels below.
window.ROUTE_CONFIG = {
  canvas: { width: 3840, height: 2160, fps: 30, duration: 5.5 },
  timing: {
    routeDrawStart: 2.70,
    routeDrawGap: 0.01,
    routeDrawDuration: 0.45,
    departureStart: 3.00,
    departureGap: 0.016,
    flightDuration: 1.85,
  },
  origin: 'TSA',
  activeRoutes: ['XMN', 'FOC', 'SHA', 'PVG', 'WUH', 'CKG', 'CTU', 'GMP', 'HND'],
  airports: {
    TSA: { ll: [121.5525, 25.0697], side: 'right', dy: 0 },
    XMN: { ll: [118.1277, 24.5440], side: 'left', dy: 42 },
    FOC: { ll: [119.6633, 25.9351], side: 'left', dy: -20 },

    // Shanghai uses the reference animation's separated composition instead
    // of two nearly overlapping geographic points. Both pin tips remain on land.
    SHA: { ll: [121.3363, 31.1979], visualXY: [1745, 1125], side: 'left', dy: -26 },
    PVG: { ll: [121.8083, 31.1443], visualXY: [1860, 1160], side: 'right', dy: 20 },

    WUH: { ll: [114.2081, 30.7766], side: 'right', dy: -58 },
    CKG: { ll: [106.6417, 29.7192], side: 'left', dy: 68 },
    CTU: { ll: [103.9471, 30.5785], side: 'left', dy: -42 },
    GMP: { ll: [126.8019, 37.5583], side: 'right', dy: -10 },
    HND: { ll: [139.7798, 35.5494], side: 'right', dy: -8 },
  },
  labels: {
    'zh-TW': { TSA: '臺北', XMN: '廈門', FOC: '福州', SHA: '虹橋', PVG: '浦東', WUH: '武漢', CKG: '重慶', CTU: '成都', GMP: '金浦', HND: '羽田' },
    en: { TSA: 'Taipei', XMN: 'Xiamen', FOC: 'Fuzhou', SHA: 'Hongqiao', PVG: 'Pudong', WUH: 'Wuhan', CKG: 'Chongqing', CTU: 'Chengdu', GMP: 'Gimpo', HND: 'Haneda' },
    ja: { TSA: '台北', XMN: '廈門', FOC: '福州', SHA: '虹橋', PVG: '浦東', WUH: '武漢', CKG: '重慶', CTU: '成都', GMP: '金浦', HND: '羽田' },
    ko: { TSA: '타이베이', XMN: '샤먼', FOC: '푸저우', SHA: '훙차오', PVG: '푸동', WUH: '우한', CKG: '충칭', CTU: '청두', GMP: '김포', HND: '하네다' },
  },
};
