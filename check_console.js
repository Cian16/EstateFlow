const playwright = require('rebrowser-playwright-core');

async function run() {
  console.log('Launching browser...');
  const browser = await playwright.chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // Override console object inside the browser context to capture logs/errors
  await page.addInitScript(() => {
    window.myLogs = [];
    window.myErrors = [];
    
    window.addEventListener('error', event => {
      window.myErrors.push({
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error ? event.error.stack : null
      });
    });

    window.addEventListener('unhandledrejection', event => {
      window.myErrors.push({
        message: `Unhandled promise rejection: ${event.reason}`,
        stack: event.reason ? event.reason.stack : null
      });
    });

    const mockConsole = (type) => {
      const orig = console[type];
      console[type] = (...args) => {
        window.myLogs.push({
          type,
          text: args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ')
        });
        orig.apply(console, args);
      };
    };

    mockConsole('log');
    mockConsole('error');
    mockConsole('warn');
    mockConsole('info');
  });

  console.log('Navigating to http://localhost:5173...');
  try {
    // Use 'load' to prevent HMR WebSocket hanging
    await page.goto('http://localhost:5173', { waitUntil: 'load', timeout: 10000 });
    await page.waitForTimeout(2000);

    console.log('Clicking Walkthrough View (WASD) button...');
    await page.click('text=Walkthrough View (WASD)');
    await page.waitForTimeout(2000);

    // Fetch and print the logs from the page context
    const { logs, errors } = await page.evaluate(() => {
      return {
        logs: window.myLogs || [],
        errors: window.myErrors || []
      };
    });

    console.log('\n--- INTERCEPTED BROWSER LOGS ---');
    if (logs.length === 0) console.log('(No console logs captured)');
    logs.forEach(log => {
      console.log(`[${log.type.toUpperCase()}]: ${log.text}`);
    });
    
    console.log('\n--- INTERCEPTED BROWSER ERROR OBJECTS ---');
    if (errors.length === 0) console.log('(No runtime errors captured)');
    errors.forEach(err => {
      console.log(`ERROR: ${err.message}`);
      if (err.stack) console.log(err.stack);
      else console.log(`  at ${err.filename}:${err.lineno}:${err.colno}`);
    });
    console.log('---------------------------------------\n');

  } catch (e) {
    console.log('Test execution failed:', e.message);
  }

  await browser.close();
  console.log('Browser closed.');
}

run().catch(err => {
  console.error('Test run failed:', err);
});
