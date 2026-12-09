---
source: blearning/openu-cs/advanced-java/05-network/_index.md
---
```
byte[] data = new byte[]{(byte)i};
```

## URL
```
public URL (String spec) throws MalformedURLException
public URL (String protocol, String host, int port, String file) throws MalformedURLException
public URL (String protocol, String host, String file) throws MalformedURLException
public URL(URL context, String spec) throws MalformedURLException

URL - getProtocol, getHost, getPort, getFile, getRef 
openStream() // returns input stream

openConnection() 
c.getInputStream(), c.getOutputStream()
```

## TCP
```
// Client
socket = new Socket(server, port); // throws UnknownHostException, IOException

// Server
ServerSocket serverSocket = new ServerSocket(PORT); // throws IOException
Socket socket = serverSocket.accept();  // throws IOException

// Common
socket.setSoTimeout(milliseconds); // throws SocketException
in = socket.getInputStream();  // throws IOException
out = socket.getOutputStream(); // throws IOException
in.read()
out.write()
String host = socket.getInetAddress().getHostName;
in.close()
out.close()
socket.close()

PrintWriter out = null;
BufferedReader in = null;
out = new PrintWriter(socket.getOutputStream(), true);
in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
```
## UDP
### Client
```
DatagramSocket socket = new DatagramSocket()

socket.send(new DatagramPacket(data, data.length,  InetAddress.getByName(server), port)); // throws IOException
DatagramPacket receivePacket = new DatagramPacket(data, data.length);
socket.receive(receivePacket); // throws IOException

socket.close()
```

### Server
```
DatagramSocket socket = new DatagramSocket(PORT);
byte[] data = new byte[1];
DatagramPacket receivePacket = new DatagramPacket(data, data.length);
socket.receive(receivePacket);
socket.send(new DatagramPacket(data, data.length, receivePacket.getAddress(), receivePacket.getPort()));
```
