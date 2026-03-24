// Quick test to verify API endpoints
const http = require('http');

const endpoints = ['/api/status', '/api/settings', '/api/performance', '/api/trades'];

function testEndpoint(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 4000,
      path: path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log(`✓ ${path}: ${JSON.stringify(parsed).substring(0, 80)}`);
        } catch (e) {
          console.log(`✓ ${path}: ${data.substring(0, 80)}`);
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log(`✗ ${path}: ${error.message}`);
      resolve();
    });

    req.setTimeout(2000, () => {
      req.destroy();
      console.log(`✗ ${path}: Timeout`);
      resolve();
    });

    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 Testing BTC Advance Backend Endpoints...\n');
  for (const endpoint of endpoints) {
    await testEndpoint(endpoint);
  }
  console.log('\n✅ Test complete\n');
}

runTests();
