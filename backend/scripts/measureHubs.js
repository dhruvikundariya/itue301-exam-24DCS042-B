const baseUrl = process.env.API_URL || 'http://localhost:5000/api/v1';

async function measureHubs() {
  console.log('| Request | Cache | Response time (ms) |');
  console.log('| --- | --- | ---: |');
  for (let index = 1; index <= 6; index += 1) {
    const startedAt = performance.now();
    const response = await fetch(`${baseUrl}/hubs`);
    const elapsedMs = performance.now() - startedAt;
    if (!response.ok) {
      throw new Error(`GET /hubs returned ${response.status}`);
    }
    console.log(`| ${index} | ${response.headers.get('x-cache') || 'unknown'} | ${elapsedMs.toFixed(2)} |`);
  }
}

measureHubs().catch((error) => {
  console.error('Unable to measure hub cache:', error.message);
  process.exitCode = 1;
});
