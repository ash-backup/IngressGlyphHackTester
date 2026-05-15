const https = require('https');
https.get('https://raw.githubusercontent.com/gmur-net/ingress-glyph-tools/master/glyph-dictionary.js', (res) => {
  let data = '';
  res.on('data', (d) => { data += d; });
  res.on('end', () => {
    console.log(data.substring(0, 500));
  });
});
