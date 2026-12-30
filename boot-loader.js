(function () {
  var startedAt = Date.now();
  var scriptBase = 0.28;
  var mediaFiles = [
    { url: './ui-media-0.js', size: 4747 },
    { url: './ui-media-1.js', size: 18 },
    { url: './ui-media-2.js', size: 18 },
    { url: './ui-media-3.js', size: 18 },
    { url: './ui-media-4.js', size: 364 },
    { url: './ui-media-5.js', size: 2340 }
  ];
  var gameFiles = [
    './economy-verified.js',
    './order-engine-draft.js',
    './order-coin-values.js',
    './order-unlock-levels.js',
    './story-coin-costs.js',
    './shop-gem-values.js',
    './producer-drop-rates.js',
    './hainan-orders.js',
    './order-guests.js',
    './merge-redesign.js',
    './merge-atmosphere.js',
    './resource-art.js',
    './chain-panel.js',
    './panel-motion.js',
    './chain-output-preview.js',
    './producer-output.js',
    './hainan-onboarding.js',
    './hainan-ui/layout.js',
    './merge-motion.js',
    './selection-motion.js',
    './level-rewards.js',
    './player-panels.js',
    './order-ready-effects.js',
    './crate-board.js',
    './opening-board.js',
    './first-order-tutorial.js',
    './board-motion.js',
    './tutorial-spotlight.js',
    './background-music.js',
    './reward-impact-audio.js',
    './piece-art.js',
    './teapot.js',
    './hainan-art/placements.js',
    './merge-redesign/labels.js',
    './story-task-art/layout.js',
    './crate-art/layout.js',
    './order-effect-art/frames.js',
    './order-effect-art/ready-loops.js',
    './order-guest-art/frames.js',
    './watermelon-art/pointing/frames.js',
    './profile-layout.js',
    './piece-tap-curve.js',
    './board-clouds.js',
    './board-sand.js'
  ];

  function setProgress(value) {
    if (typeof window.setBootProgress === 'function') window.setBootProgress(value);
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function fail(error) {
    console.error(error);
    if (typeof window.showPlaytestBootError === 'function') window.showPlaytestBootError();
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error('Failed to load ' + src)); };
      document.head.appendChild(script);
    });
  }

  function fetchWithRetry(url, tries) {
    tries = tries || 4;
    var attempt = 0;
    function next() {
      attempt += 1;
      return fetch(url, { cache: 'default', credentials: 'same-origin' }).then(function (response) {
        if (response.ok) return response;
        if (attempt < tries && (response.status === 503 || response.status === 429 || response.status >= 500)) {
          return sleep(280 * attempt).then(next);
        }
        throw new Error(url + ' HTTP ' + response.status);
      }, function (error) {
        if (attempt < tries) return sleep(280 * attempt).then(next);
        throw error;
      });
    }
    return next();
  }

  function readBody(response, expected, onBytes) {
    var total = Number(response.headers.get('content-length')) || expected || 0;
    if (!response.body || typeof response.body.getReader !== 'function') {
      return response.arrayBuffer().then(function (buffer) {
        onBytes(buffer.byteLength, Math.max(total, buffer.byteLength));
        return buffer;
      });
    }
    var reader = response.body.getReader();
    var chunks = [];
    var received = 0;
    function pump() {
      return reader.read().then(function (result) {
        if (result.done) {
          var out = new Uint8Array(received);
          var offset = 0;
          for (var i = 0; i < chunks.length; i++) {
            out.set(chunks[i], offset);
            offset += chunks[i].byteLength;
          }
          onBytes(received, Math.max(total, received));
          return out.buffer;
        }
        chunks.push(result.value);
        received += result.value.byteLength;
        onBytes(received, Math.max(total, received, expected || 0));
        return pump();
      });
    }
    return pump();
  }

  function decodeMedia(buffer) {
    var text = new TextDecoder('utf-8').decode(buffer);
    var json = text.replace(/^export default\s*/, '').replace(/;?\s*$/, '');
    return JSON.parse(json);
  }

  function loadMediaPacks(onProgress) {
    var loaded = mediaFiles.map(function () { return 0; });
    var totals = mediaFiles.map(function (file) { return file.size; });
    var packs = new Array(mediaFiles.length);
    var nextIndex = 0;
    var active = 0;
    var limit = 6;

    function report() {
      var got = 0;
      var all = 0;
      for (var i = 0; i < loaded.length; i++) {
        got += loaded[i];
        all += totals[i];
      }
      onProgress(all ? got / all : 0);
    }

    return new Promise(function (resolve, reject) {
      function launch() {
        if (nextIndex >= mediaFiles.length && active === 0) {
          resolve(packs);
          return;
        }
        while (active < limit && nextIndex < mediaFiles.length) {
          (function (index) {
            active += 1;
            var file = mediaFiles[index];
            fetchWithRetry(file.url).then(function (response) {
              return readBody(response, file.size, function (received, total) {
                loaded[index] = received;
                totals[index] = Math.max(total, file.size);
                report();
              });
            }).then(function (buffer) {
              packs[index] = decodeMedia(buffer);
              loaded[index] = totals[index];
              report();
              active -= 1;
              launch();
            }).catch(reject);
          })(nextIndex++);
        }
      }
      launch();
    });
  }

  function warmGameFiles(onProgress) {
    var done = 0;
    var nextIndex = 0;
    var active = 0;
    var limit = 8;
    var loaded = gameFiles.map(function () { return 0; });
    var totals = gameFiles.map(function () { return 1; });
    return new Promise(function (resolve, reject) {
      function report() {
        var got = 0;
        var all = 0;
        for (var i = 0; i < loaded.length; i++) {
          got += loaded[i];
          all += Math.max(totals[i], loaded[i], 1);
        }
        onProgress(all ? got / all : done / gameFiles.length);
      }
      function launch() {
        if (nextIndex >= gameFiles.length && active === 0) {
          onProgress(1);
          resolve();
          return;
        }
        while (active < limit && nextIndex < gameFiles.length) {
          (function (index) {
            active += 1;
            var url = gameFiles[index];
            fetchWithRetry(url).then(function (response) {
              return readBody(response, 0, function (received, total) {
                loaded[index] = received;
                totals[index] = Math.max(total, received, 1);
                report();
              });
            }).then(function () {
              done += 1;
              loaded[index] = Math.max(loaded[index], totals[index]);
              report();
              active -= 1;
              launch();
            }).catch(reject);
          })(nextIndex++);
        }
      }
      launch();
    });
  }

  function loadLocalBundle() {
    setProgress(0.03);
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      var url = './playtest-local.js';
      var settled = false;
      function finishWithScriptTag() {
        if (settled) return;
        settled = true;
        loadScript(url).then(resolve, reject);
      }
      if (location.protocol === 'file:') {
        finishWithScriptTag();
        return;
      }
      try {
        xhr.open('GET', url, true);
      } catch (error) {
        finishWithScriptTag();
        return;
      }
      xhr.onprogress = function (event) {
        if (event.lengthComputable && event.total > 0) {
          setProgress(0.03 + 0.47 * (event.loaded / event.total));
        } else if (event.loaded) {
          setProgress(Math.min(0.45, 0.03 + event.loaded / 2000000));
        }
      };
      xhr.onload = function () {
        if (settled) return;
        if (xhr.status && xhr.status !== 200 && xhr.status !== 0) {
          finishWithScriptTag();
          return;
        }
        settled = true;
        try {
          var script = document.createElement('script');
          script.text = xhr.responseText;
          document.head.appendChild(script);
          setProgress(0.52);
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      xhr.onerror = function () { finishWithScriptTag(); };
      xhr.send();
    });
  }

  function bootOnline() {
    setProgress(0.02);
    window.__BOOT_ASSET_BASE__ = scriptBase;
    return loadMediaPacks(function (ratio) {
      setProgress(0.02 + 0.08 * ratio);
    }).then(function (packs) {
      window.__UI_MEDIA__ = packs;
      setProgress(0.10);
      return warmGameFiles(function (ratio) {
        setProgress(0.10 + 0.16 * ratio);
      });
    }).then(function () {
      setProgress(0.28);
      return import('./playtest.js');
    });
  }

  window.__bootStartedAt = startedAt;
  setProgress(0.01);

  var start = location.protocol === 'file:' ? loadLocalBundle() : bootOnline();
  start.catch(fail);
})();
