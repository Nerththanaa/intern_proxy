const net = require('net');

// Configurable variables
const PORT = process.env.PROXY_PORT || 1080;
const USERNAME = 'user';  // Hardcoded username
const PASSWORD = 'pass';  // Hardcoded password

// SOCKS5 constants
const VERSION = 0x05;
const NO_AUTH = 0x00;
const USER_PASS_AUTH = 0x02;
const SUCCESS = 0x00;
const CMD_CONNECT = 0x01;
const ATYP_IPV4 = 0x01;
const ATYP_DOMAIN = 0x03;

const server = net.createServer((client) => {
  console.log('New client connected:', client.remoteAddress, client.remotePort);

  client.once('data', (data) => {
    // SOCKS5 handshake
    if (data[0] !== VERSION) return client.end();

    const methods = data.slice(2);
    if (methods.includes(USER_PASS_AUTH)) {
      client.write(Buffer.from([VERSION, USER_PASS_AUTH]));
      client.once('data', handleAuth);
    } else {
      client.write(Buffer.from([VERSION, 0xFF])); // No acceptable methods
      client.end();
    }
  });

  function handleAuth(data) {
    const ulen = data[1];
    const uname = data.slice(2, 2 + ulen).toString();
    const plen = data[2 + ulen];
    const passwd = data.slice(3 + ulen, 3 + ulen + plen).toString();

    if (uname === USERNAME && passwd === PASSWORD) {
      client.write(Buffer.from([0x01, SUCCESS]));
      client.once('data', handleRequest);
    } else {
      client.write(Buffer.from([0x01, 0x01])); // Failure
      client.end();
    }
  }

  function handleRequest(data) {
    if (data[1] !== CMD_CONNECT) return client.end();

    let addr, port, offset;
    if (data[3] === ATYP_IPV4) {
      addr = data.slice(4, 8).join('.');
      port = data.readUInt16BE(8);
      offset = 10;
    } else if (data[3] === ATYP_DOMAIN) {
      const len = data[4];
      addr = data.slice(5, 5 + len).toString();
      port = data.readUInt16BE(5 + len);
      offset = 7 + len;
    } else return client.end();

    console.log(`Connecting to ${addr}:${port}`);

    const remote = net.createConnection({ host: addr, port: port }, () => {
      // Send success response
      const resp = Buffer.from([VERSION, SUCCESS, 0x00, ATYP_IPV4, 0, 0, 0, 0, 0, 0]);
      client.write(resp);
      client.pipe(remote);
      remote.pipe(client);
    });

    remote.on('error', (err) => {
      console.error('Remote connection error:', err.message);
      client.end();
    });
  }
});

server.listen(PORT, () => {
  console.log(`SOCKS5 proxy listening on port ${PORT}`);
});
