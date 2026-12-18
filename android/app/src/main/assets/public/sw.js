/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "cfd25063e707a523e3abe8c2422a3afa"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8a619709e31f7d38f295d0b23ac6b3d5"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8ca9d83ff2da1c4759acad8ebbb4ff4e"
  }, {
    "url": "index.html",
    "revision": "3d3d3cb8d215b64b8feb49f98ae2b711"
  }, {
    "url": "icon.svg",
    "revision": "1a1e2397c61e7d8d4289cc2303dc8c08"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ebbf81982439d340ee856dcb99b8fa3c"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/secte_carte_generale_1797560846114-DzqqkocE.jpg",
    "revision": null
  }, {
    "url": "assets/portrait_cultivateur_h_1797560844951-CYNZ1_4S.jpg",
    "revision": null
  }, {
    "url": "assets/portrait_cultivateur_f_1797560845247-DfWk0oYQ.jpg",
    "revision": null
  }, {
    "url": "assets/portrait_ancien_pnj_1797561523809-8wUZcgrG.jpg",
    "revision": null
  }, {
    "url": "assets/objets_tresors_1797561522610-BAumo2rJ.jpg",
    "revision": null
  }, {
    "url": "assets/monstre_adversaire_1797561523933-DCOORXzT.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_terrain_entrainement_1797560844932-Cbq_Q8D4.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_marche_1797561521289-CBjIJPx0.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_forge_1797561523457-CE9P0ASD.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_chambre_cultivation_1797560844885-BnBc3_Gg.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_bibliotheque_1797561523577-gU1iV6mj.jpg",
    "revision": null
  }, {
    "url": "assets/lieu_alchimie_pavillon_1797560845694-CV5mKV88.jpg",
    "revision": null
  }, {
    "url": "assets/index-s3ZJJ6F9.css",
    "revision": null
  }, {
    "url": "assets/index-ChJycEXD.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ebbf81982439d340ee856dcb99b8fa3c"
  }, {
    "url": "icon.svg",
    "revision": "1a1e2397c61e7d8d4289cc2303dc8c08"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8ca9d83ff2da1c4759acad8ebbb4ff4e"
  }, {
    "url": "pwa-512x512.png",
    "revision": "8a619709e31f7d38f295d0b23ac6b3d5"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "cfd25063e707a523e3abe8c2422a3afa"
  }, {
    "url": "manifest.webmanifest",
    "revision": "c6201627832105504763663296aa7e8b"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));
