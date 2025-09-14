# Node.js SOCKS5 Proxy Server

## Goal
This project demonstrates a simple SOCKS5 proxy server built in Node.js, showing my ability to learn independently, problem-solve, and implement a working proxy system.

## Features
- Accepts incoming client connections
- Forwards TCP traffic to the requested destination
- Logs each connection (source IP, destination host/port)
- Supports simple authentication with a hardcoded username/password
- Configurable listening port via environment variable

## How to Run
1. Clone the repository:
git clone https://github.com/Nerththanaa/intern_proxy.git
cd socks5-proxy

2. Start the proxy (default port 1080):
node server.js

3. Optional: Change the port via environment variable:
PowerShell:
1080=1081
node server.js

Linux/macOS:
export PROXY_PORT=1081
node server.js

## Example Test
Test the proxy using curl:
curl.exe -x socks5h://user:pass@127.0.0.1:1080 https://ipinfo.io

Expected outcome:
- JSON response showing your public IP
- Server terminal logs showing the connection

## Reflection Note
**What I learned:**  
I learned how the SOCKS5 protocol works, including the handshake, authentication, and TCP tunneling, and gained experience with Node.js networking using the net module.

**Debugging approach:**  
I debugged the proxy step by step—first testing the handshake, then authentication, and finally traffic forwarding—while using console logs to confirm each stage.

**Improvements if more time were available:**  
I would implement support for UDP traffic, handle multiple simultaneous connections more efficiently, and add dynamic authentication using a file or database instead of hardcoded credentials.
