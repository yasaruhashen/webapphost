import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.join(__dirname, 'frontend');

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

// Start local static server
const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const filePath = path.join(frontendDir, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(5001, async () => {
  console.log('Static test server listening on http://localhost:5001');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const debuggingPort = 9222;

  const chromeProc = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${debuggingPort}`,
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--disable-background-networking',
  ]);

  // Wait for Chrome CDP to be available
  await new Promise(r => setTimeout(r, 1500));

  try {
    const versionRes = await fetch(`http://127.0.0.1:${debuggingPort}/json/version`);
    const versionData = await versionRes.json();
    const wsUrl = versionData.webSocketDebuggerUrl;
    console.log('Connected to Chrome CDP:', wsUrl);

    const ws = new WebSocket(wsUrl);
    let idCounter = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    await new Promise((resolve) => {
      if (ws.readyState === WebSocket.OPEN) resolve();
      else ws.onopen = resolve;
    });

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = idCounter++;
        callbacks.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    // Create target
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

    function sendSession(method, params = {}) {
      return send('Target.sendMessageToTarget', {
        sessionId,
        message: JSON.stringify({ id: idCounter++, method, params }),
      });
    }

    // Wrap session events
    const sessionCallbacks = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      } else if (msg.method === 'Target.receivedMessageFromTarget') {
        const inner = JSON.parse(msg.params.message);
        if (inner.id && sessionCallbacks.has(inner.id)) {
          const { resolve, reject } = sessionCallbacks.get(inner.id);
          sessionCallbacks.delete(inner.id);
          if (inner.error) reject(inner.error);
          else resolve(inner.result);
        }
      }
    };

    function sendCmd(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = idCounter++;
        sessionCallbacks.set(id, { resolve, reject });
        ws.send(
          JSON.stringify({
            id: idCounter++,
            method: 'Target.sendMessageToTarget',
            params: {
              sessionId,
              message: JSON.stringify({ id, method, params }),
            },
          })
        );
      });
    }

    await sendCmd('Page.enable');
    await sendCmd('DOM.enable');

    const widths = [320, 360, 390, 412, 768, 1024];
    const pages = [
      'index.html',
      'pages/login.html',
      'pages/rooms.html',
      'pages/profile.html',
      'pages/contact.html',
      'pages/room.html',
    ];

    let allPassed = true;

    for (const page of pages) {
      console.log(`\n========================================\nTesting page: ${page}\n========================================`);
      for (const width of widths) {
        await sendCmd('Emulation.setDeviceMetricsOverride', {
          width,
          height: 800,
          deviceScaleFactor: 1,
          mobile: width <= 768,
        });

        await sendCmd('Page.navigate', { url: `http://localhost:5001/${page}` });
        await new Promise((r) => setTimeout(r, 600));

        const evalRes = await sendCmd('Runtime.evaluate', {
          expression: `
            (() => {
              const doc = document.documentElement;
              const scrollW = doc.scrollWidth;
              const clientW = doc.clientWidth;
              const innerW = window.innerWidth;
              const hasHScroll = scrollW > innerW + 1;

              // Check header width
              const navbar = document.querySelector('.uni-navbar');
              const navbarWidth = navbar ? navbar.offsetWidth : null;

              // Check hamburger button
              const toggleBtn = document.getElementById('uniMobileToggle');
              const toggleBtnDisplay = toggleBtn ? window.getComputedStyle(toggleBtn).display : 'none';

              // Check mobile nav menu
              const mobileNav = document.getElementById('uniMobileNav');

              // Find any elements overflowing viewport
              const overflowingElements = [];
              document.querySelectorAll('*').forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.right > innerW + 1.5) {
                  const tag = el.tagName.toLowerCase();
                  const cls = (el.className && typeof el.className === 'string') ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
                  const id = el.id ? '#' + el.id : '';
                  const desc = tag + id + cls;
                  if (!overflowingElements.includes(desc) && overflowingElements.length < 5) {
                    overflowingElements.push(desc + ' (right: ' + Math.round(rect.right) + 'px > ' + innerW + 'px)');
                  }
                }
              });

              return {
                width: innerW,
                scrollWidth: scrollW,
                clientWidth: clientW,
                hasHScroll,
                navbarWidth,
                toggleBtnDisplay,
                overflowingCount: overflowingElements.length,
                overflowingElements
              };
            })()
          `,
          returnByValue: true,
        });

        const res = evalRes.result.value;
        const pass = !res.hasHScroll;
        if (!pass) allPassed = false;

        const icon = pass ? '✅ PASS' : '❌ FAIL';
        console.log(
          `${icon} [${width}px] clientW: ${res.clientWidth}px, scrollW: ${res.scrollWidth}px, innerW: ${res.width}px, header: ${res.navbarWidth}px, hamburger: ${res.toggleBtnDisplay}`
        );
        if (res.overflowingElements.length > 0) {
          console.log(`   Overflowing elements:`, res.overflowingElements);
        }
      }
    }

    // Test clicking hamburger menu
    console.log(`\n========================================\nTesting Mobile Hamburger Click Toggle\n========================================`);
    await sendCmd('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 800,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sendCmd('Page.navigate', { url: `http://localhost:5001/index.html` });
    await new Promise((r) => setTimeout(r, 500));

    const toggleTest = await sendCmd('Runtime.evaluate', {
      expression: `
        (() => {
          const btn = document.getElementById('uniMobileToggle');
          const menu = document.getElementById('uniMobileNav');
          const beforeClick = menu ? window.getComputedStyle(menu).display : 'null';
          if (btn) btn.click();
          const afterClick = menu ? window.getComputedStyle(menu).display : 'null';
          const hasOpenClass = menu ? menu.classList.contains('open') : false;
          if (btn) btn.click();
          const afterSecondClick = menu ? window.getComputedStyle(menu).display : 'null';
          return { beforeClick, afterClick, hasOpenClass, afterSecondClick };
        })()
      `,
      returnByValue: true,
    });
    console.log('Hamburger Toggle Test Result:', toggleTest.result.value);

    console.log(`\n========================================\nOverall Result: ${allPassed ? 'ALL TESTS PASSED! No horizontal overflow!' : 'SOME TESTS FAILED'}\n========================================`);
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    chromeProc.kill();
    server.close();
    process.exit(0);
  }
});
