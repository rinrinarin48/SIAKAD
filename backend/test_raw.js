const net = require('net');

const s = net.connect(21755, 'mysql-3c796f6d-siakad-146.a.aivencloud.com', () => {
  console.log('TCP connected');
});

s.on('data', (data) => {
  console.log('Raw bytes:', data.length);
  console.log('Hex:', data.toString('hex'));
  
  // Parse MySQL packet
  const payloadLen = data.readUIntLE(0, 3);
  const seqId = data[3];
  console.log('Payload length:', payloadLen, '| Seq:', seqId);
  
  if (data[4] === 0xff) {
    // Error packet
    const errCode = data.readUInt16LE(5);
    const errMsg = data.slice(7).toString('utf8');
    console.log('SERVER ERROR:', errCode, errMsg);
  } else if (data[4] === 0x0a) {
    // Greeting packet
    const version = [];
    let i = 5;
    while (data[i] !== 0) { version.push(String.fromCharCode(data[i])); i++; }
    console.log('MySQL Version:', version.join(''));
  } else {
    console.log('First payload byte:', data[4]);
    console.log('Full payload:', data.slice(4).toString('utf8'));
  }
  s.end();
});

s.on('error', (e) => console.log('ERROR:', e.message));
s.on('close', () => console.log('Connection closed'));
s.setTimeout(10000, () => { console.log('Timeout'); s.end(); });
