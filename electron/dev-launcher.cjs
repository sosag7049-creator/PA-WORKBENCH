const { spawn, exec } = require('child_process');
const http = require('http');
const path = require('path');

const PORT = 5173;
const URL = `http://localhost:${PORT}`;
const ROOT = path.join(__dirname, '..');

function checkServer() {
  return new Promise((resolve) => {
    const req = http.get(URL, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await checkServer()) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

function killTree(pid) {
  if (!pid) return;
  if (process.platform === 'win32') {
    exec(`taskkill /pid ${pid} /T /F`, () => {});
  } else {
    try {
      process.kill(pid);
    } catch {
      // ignore
    }
  }
}

async function main() {
  let viteProc = null;
  const alreadyRunning = await checkServer();

  if (!alreadyRunning) {
    viteProc = spawn(
      process.platform === 'win32' ? 'npm.cmd' : 'npm',
      ['run', 'dev', '--', '--port', String(PORT), '--strictPort'],
      { cwd: ROOT, stdio: 'ignore', shell: true, windowsHide: true }
    );
    const ready = await waitForServer();
    if (!ready) {
      if (viteProc) killTree(viteProc.pid);
      process.exit(1);
    }
  }

  const electronBin = path.join(
    ROOT,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'electron.cmd' : 'electron'
  );

  const electronProc = spawn(electronBin, ['.'], {
    cwd: ROOT,
    stdio: 'ignore',
    shell: true,
    windowsHide: true,
    env: { ...process.env, ELECTRON_START_URL: URL },
  });

  electronProc.on('close', () => {
    if (viteProc) {
      killTree(viteProc.pid);
    }
    process.exit(0);
  });
}

main();
