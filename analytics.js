(() => {
  'use strict';
  const config = window.ONEFOOTBALL_CONFIG;
  const query = new URLSearchParams(location.search);
  const qa = query.get('qa') === '1';
  const forced = ['control', 'treatment'].includes(query.get('variant'));
  const origin = qa ? 'local_qa' : query.get('mode') === 'bot' ? 'bot_preview' : 'live_demo';
  let ready = false, failed = false;
  const pending = [];
  const load = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src; script.onload = resolve; script.onerror = reject;
    document.head.appendChild(script);
  });
  function provenance() {
    return { synthetic: true, data_origin: origin, dataset_version: config.datasetVersion,
      surface: 'web', demo_variant: window.ofVariant?.() || 'control',
      presentation_mode: forced, language: 'en', ...window.ofBusinessContext?.() };
  }
  function status(message) {
    window.ofIntegrationStatus = message;
    const element = document.getElementById('integration-status');
    if (element) element.textContent = message;
  }
  window.ofTelemetry = {
    origin,
    track(name, properties = {}) {
      const event = { name, properties: { ...provenance(), ...properties }, at: new Date().toISOString() };
      window.dispatchEvent(new CustomEvent('of:event', { detail: event }));
      if (qa || !config.enabled) return;
      if (!ready) { if (!failed) pending.push(event); return; }
      window.amplitude.track(name, event.properties);
    },
    identify(id, properties = {}) {
      if (!ready) return;
      if (id) window.amplitude.setUserId(id);
      const identify = new window.amplitude.Identify();
      Object.entries({ synthetic: true, language: 'en', ...properties }).forEach(([key, value]) => identify.set(key, value));
      return window.amplitude.identify(identify).promise;
    },
    reset() { if (ready) { window.engagement?.gs?.closeAll(); window.amplitude.reset(); } },
    async engagement(kind) {
      const key = kind === 'guide' ? config.guideKey : config.surveyKey;
      if (ready && key && window.engagement?.gs) {
        window.engagement.gs.show(key);
        return true;
      }
      return false;
    },
    get ready() { return ready; }
  };
  async function boot() {
    if (qa || !config.enabled) { status('Local QA: events stay in this browser.'); return; }
    try {
      // Separate packages let presentation variants omit the native experiment tag.
      await load('https://cdn.amplitude.com/libs/analytics-browser-2.55.0-min.js.gz');
      await load('https://cdn.amplitude.com/libs/plugin-session-replay-browser-1.39.5-min.js.gz');
      await load(`https://cdn.amplitude.com/script/${config.apiKey}.engagement.js`);
      window.amplitude.add({ name: 'onefootball-demo-provenance', type: 'enrichment',
        setup: async () => {}, execute: async event => {
          event.event_properties = { ...provenance(), ...event.event_properties }; return event;
        } });
      window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1, storeType: 'idb', captureDocumentTitle: true }));
      window.amplitude.add(window.engagement.plugin());
      const id = window.ofGetUserId?.();
      await window.amplitude.init(config.apiKey, id, {
        serverZone: config.region,
        fetchRemoteConfig: true,
        autocapture: { pageViews: true, sessions: true, elementInteractions: true,
          frustrationInteractions: true, formInteractions: false },
        identityStorage: 'localStorage'
      }).promise;
      ready = true;
      await window.ofTelemetry.identify(window.ofGetUserId?.(), window.ofUserProperties?.());
      for (const event of pending.splice(0)) window.amplitude.track(event.name, event.properties);
      if (!forced && config.nativeWebExperimentEnabled) {
        // Supply fresh eligibility immediately, without waiting for historical user enrichment.
        // Official Web Experiment IntegrationPlugin contract. Native script still assigns variants
        // and creates impressions; this adapter forwards them through the existing Analytics SDK.
        window.experimentIntegration = {
          getUser: () => ({ user_id: window.amplitude.getUserId(), device_id: window.amplitude.getDeviceId(),
            user_properties: { synthetic: true, ...window.ofUserProperties?.() } }),
          track: event => { window.amplitude.track(event.eventType, event.eventProperties); return true; }
        };
        await window.amplitude.flush().promise;
        await load(`https://cdn.amplitude.com/script/${config.apiKey}.experiment.js`);
      }
      status('Analytics, Replay and Engagement initialized. Fan ID: ' + window.amplitude.getUserId());
      window.dispatchEvent(new Event('of:telemetry-ready'));
    } catch (error) {
      failed = true;
      status('Integration could not load. The fan journey still works; live verification is pending.');
      console.warn('OneFootball demo integration initialization failed', error);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
