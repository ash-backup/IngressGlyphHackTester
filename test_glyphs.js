import https from 'https';

https.get('https://raw.githubusercontent.com/picnixz/ingress-glyph-tools/master/index.html', (res) => { // Try another known fork?
  let data = '';
  res.on('data', (d) => { data += d; });
  res.on('end', () => {
    // console.log(data); // too much probably
  });
});
