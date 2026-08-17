(() => {
  const config = ROUTE_CONFIG;
  const { duration: DURATION, fps: FPS } = config.canvas;
  const {
    routeDrawStart: ROUTE_DRAW_START,
    routeDrawGap: ROUTE_DRAW_GAP,
    routeDrawDuration: ROUTE_DRAW_DURATION,
    departureStart: DEPARTURE_START,
    departureGap: DEPARTURE_GAP,
    flightDuration: FLIGHT_DURATION,
  } = config.timing;
  const NS = 'http://www.w3.org/2000/svg';
  const mapLayer = document.querySelector('#map');
  const routeLayer = document.querySelector('#routes');
  const cityLayer = document.querySelector('#cities');
  const camera = document.querySelector('#camera');
  const slider = document.querySelector('#time');
  const playButton = document.querySelector('#play');
  const languageSelect = document.querySelector('#language');
  const params = new URLSearchParams(location.search);
  const renderFrame = params.has('frame') ? Number(params.get('frame')) : null;

  const bounds = MAP_DATA.bounds;
  const project = ([lon, lat]) => [
    ((lon - bounds.west) / (bounds.east - bounds.west)) * MAP_DATA.width,
    ((bounds.north - lat) / (bounds.north - bounds.south)) * MAP_DATA.height,
  ];

  const names = config.labels;
  const cityCodes = [config.origin, ...config.activeRoutes];
  const cities = cityCodes.map((code) => ({ code, ...config.airports[code] })).map((city) => {
    const geoXY = project(city.ll);
    return { ...city, geoXY, xy: city.visualXY || geoXY, routeXY: city.visualXY || geoXY };
  });

  const svg = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };

  MAP_DATA.countries.forEach((country) => {
    mapLayer.append(svg('path', { class: 'land', d: country.d, 'data-country': country.id }));
    mapLayer.append(svg('path', { class: 'land-hatch', d: country.d }));
    mapLayer.append(svg('path', { class: 'land-halo', d: country.d }));
  });

  const taipei = cities.find((city) => city.code === config.origin);
  const routeEntries = [];
  cities.slice(1).forEach((city, index) => {
    const [sx, sy] = taipei.xy;
    const [ex, ey] = city.routeXY;
    const dx = ex - sx;
    const dy = ey - sy;
    const lift = Math.min(300, Math.abs(dx) * .15 + Math.abs(dy) * .06);
    const d = `M${sx},${sy} C${sx + dx*.30},${sy + dy*.26-lift} ${sx + dx*.72},${sy + dy*.72-lift} ${ex},${ey}`;
    const path = svg('path', { class: 'route', d });
    const plane = svg('use', { href: '#plane', class: 'plane', width: 66, height: 66, x: -33, y: -33 });
    routeLayer.append(path, plane);
    const length = path.getTotalLength();
    const startTime = DEPARTURE_START + index * DEPARTURE_GAP;
    const routeStartTime = ROUTE_DRAW_START + index * ROUTE_DRAW_GAP;
    path.style.strokeDasharray = length;
    routeEntries.push({ path, plane, length, index, city, startTime, routeStartTime, arrivalTime: startTime + FLIGHT_DURATION });
  });

  const cityEntries = cities.map((city, index) => {
    const [x, y] = city.xy;
    const group = svg('g', { class: `city${city.code === 'TSA' ? ' taipei' : ''}`, transform: `translate(${x} ${y})` });
    if (city.markerOffset) {
      group.append(svg('line', {
        class: 'leader',
        x1: -city.markerOffset[0], y1: -city.markerOffset[1], x2: 0, y2: 0,
      }));
    }
    const appearancePulse = svg('ellipse', { class: 'pulse appearance-pulse', cx: 0, cy: 0, rx: 54, ry: 13 });
    const travelPulse = svg('ellipse', { class: 'pulse travel-pulse', cx: 0, cy: 0, rx: 54, ry: 13 });
    group.append(appearancePulse, travelPulse);
    group.append(svg('use', { href: city.code === 'TSA' ? '#pin-taipei' : '#pin', class: 'pin', x: -42, y: -112, width: 84, height: 116 }));
    const right = city.side === 'right';
    const label = svg('g', { transform: `translate(${right ? 60 : -60} ${city.dy - 76})` });
    const name = svg('text', { class: 'city-name', 'text-anchor': right ? 'start' : 'end' });
    const code = svg('text', { class: 'city-code', y: 58, 'text-anchor': right ? 'start' : 'end' });
    code.textContent = city.code;
    label.append(name, code);
    group.append(label);
    cityLayer.append(group);
    return { city, group, name, index, appearancePulse, travelPulse };
  });

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => { v = clamp(v); return 1 - Math.pow(1 - v, 3); };
  const mix = (a, b, t) => a + (b - a) * t;

  function animatePulse(element, events, time, duration = .72) {
    let active = null;
    for (const eventTime of events) {
      const phase = (time - eventTime) / duration;
      if (phase >= 0 && phase <= 1 && (!active || phase < active)) active = phase;
    }
    if (active === null) {
      element.style.opacity = 0;
      return;
    }
    const scale = mix(.48, 1.75, ease(active));
    const opacity = Math.pow(1 - active, 1.35) * .92;
    element.setAttribute('transform', `translate(0 12) scale(${scale})`);
    element.style.opacity = opacity;
  }

  function setLanguage(language) {
    cityEntries.forEach(({ city, name }) => { name.textContent = names[language][city.code]; });
    document.documentElement.lang = language;
  }

  function setTime(seconds) {
    const t = clamp(seconds, 0, DURATION);
    slider.value = t;
    const zoomProgress = ease(t / 2.45);
    const scale = mix(4.35, 1, zoomProgress);
    const tx = mix(1920 - taipei.xy[0] * 4.35, 0, zoomProgress);
    const ty = mix(1080 - taipei.xy[1] * 4.35, 0, zoomProgress);
    camera.setAttribute('transform', `translate(${tx} ${ty}) scale(${scale})`);

    cityEntries.forEach(({ group, index, city, appearancePulse, travelPulse }) => {
      const start = city.code === 'TSA' ? .25 : .75 + index * .10;
      const opacity = ease((t - start) / .55);
      group.style.opacity = opacity;
      animatePulse(appearancePulse, [start + .08], t);
      const travelEvents = city.code === 'TSA'
        ? routeEntries.map((route) => route.startTime)
        : routeEntries.filter((route) => route.city.code === city.code).map((route) => route.arrivalTime);
      animatePulse(travelPulse, travelEvents, t, .68);
    });

    routeEntries.forEach(({ path, plane, length, startTime, routeStartTime }) => {
      const start = startTime;
      const flightProgress = clamp((t - start) / FLIGHT_DURATION);
      const routeProgress = ease((t - routeStartTime) / ROUTE_DRAW_DURATION);
      path.style.strokeDashoffset = length * (1 - routeProgress);
      const p = path.getPointAtLength(length * flightProgress);
      const ahead = path.getPointAtLength(Math.min(length, length * flightProgress + 5));
      const angle = Math.atan2(ahead.y - p.y, ahead.x - p.x) * 180 / Math.PI;
      plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`);
      const fadeIn = clamp(flightProgress / .07);
      const fadeOut = clamp((1 - flightProgress) / .12);
      plane.style.opacity = flightProgress > 0 && flightProgress < 1 ? Math.min(fadeIn, fadeOut) : 0;
    });
  }

  let running = renderFrame === null;
  let started = performance.now();
  let pausedAt = 0;
  function tick(now) {
    if (running) {
      const t = ((now - started) / 1000) % DURATION;
      setTime(t);
    }
    requestAnimationFrame(tick);
  }

  playButton.addEventListener('click', () => {
    running = !running;
    if (running) started = performance.now() - pausedAt * 1000;
    else pausedAt = Number(slider.value);
    playButton.textContent = running ? '暫停' : '播放';
  });
  slider.addEventListener('input', () => { pausedAt = Number(slider.value); setTime(pausedAt); });
  languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));

  if (renderFrame !== null) {
    document.body.classList.add('render-mode');
    setTime(renderFrame / FPS);
  }
  setLanguage(params.get('lang') || 'zh-TW');
  window.setAnimationTime = setTime;
  window.setAnimationLanguage = setLanguage;
  window.animationReady = true;
  requestAnimationFrame(tick);
})();
