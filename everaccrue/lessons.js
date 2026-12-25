/* everaccrue course content.
   Example addresses use the documentation ranges 192.0.2.x, 198.51.100.x and 203.0.113.x.
   Step types: read, explore, choice, multi, input, order, match, rapid, blank, spot, term, sim. */
(window.COURSES=window.COURSES||[]).push({id:'net',title:'Networking',badge:'c_net',units:[

{id:'addr',tag:'Unit 1',title:'Addresses',sub:'Every device gets a number',lessons:[
 {id:'ip',title:'Every Device Has a Number',blurb:'IP addresses and packets',goal:'Read an IP address and route a packet hop by hop.',steps:[
  {t:'read',title:'Numbers, not names',body:`<p>Every device online has an <b>IP address</b>. The common kind, IPv4, is four numbers from 0 to 255 separated by dots, like <code>203.0.113.7</code>.</p><p>Data never travels as one big blob. It is cut into small <b>packets</b>, and every packet carries the address it is going to.</p>`},
  {t:'read',title:'Reading an IPv4 address',body:`<p>Each of the four parts is one byte, so it can only be a whole number from 0 to 255. There are always exactly four parts, separated by dots.</p>`,ex:`203 . 0 . 113 . 7
 8 bits each, 32 bits in total
 every part is 0 to 255`},
  {t:'multi',q:'Which of these are valid IPv4 addresses?',o:['10.0.0.1','256.1.1.1','8.8.8.8','1.2.3','172.16.4.200','lpworx.com'],a:[0,2,4],why:'Each valid one has four numbers, all from 0 to 255. 256 is too big, 1.2.3 is one number short, and a name is not an address.'},
  {t:'read',title:'Routers pass it along',body:`<p>A <b>router</b> reads a packet’s destination and sends it one step closer. No router knows the whole trip. Each one only knows the <b>next hop</b>.</p><p>Every router keeps a <b>routing table</b>: address ranges and where to send each one. Next, you are the router.</p>`},
  {t:'sim',k:'route'},
  {t:'read',title:'TCP keeps count',body:`<p>Most traffic rides on <b>TCP</b>. It numbers the data in every packet, the receiver confirms what arrived, and anything missing is sent again.</p><p>That is why a download over weak Wi-Fi gets slower instead of corrupted.</p>`,ex:`packet 730  received
packet 731  [[lost]]
packet 732  received
receiver: please resend 731`},
  {t:'choice',q:'A download is split into 2,000 packets. Packet 731 gets lost on bad Wi-Fi. What happens?',o:['Your device asks for packet 731 again','The whole download starts over','The file saves with a hole in it','The router rebuilds it from memory'],a:0,why:'TCP numbers the data in every packet. The receiver notices the gap and asks for that one again, so a flaky connection gets slower but the file stays intact.'},
  {t:'read',title:'IPv4 ran out',body:`<p>Four bytes allow about 4.3 billion addresses, fewer than the phones, laptops and gadgets online today. <b>IPv6</b> uses 16 bytes, written in hex.</p><p>NAT, which you will meet in Home Lab, kept IPv4 alive in the meantime.</p>`,ex:`IPv4  203.0.113.7
IPv6  2001:db8::7`},
  {t:'choice',q:'IPv4 has about 4.3 billion addresses. Why does IPv6 exist?',o:['There are more devices than IPv4 addresses','IPv4 is too slow for video','HTTPS requires IPv6','IPv4 only works in the US'],a:0,why:'IPv6 addresses are 128 bits long, like <code>2001:db8::7</code>. That supply will not run out.'}
 ]},
 {id:'ports',title:'Doors on the Building',blurb:'Ports and localhost',goal:'Know which door a service listens on, and what localhost really means.',steps:[
  {t:'read',title:'One address, many doors',body:`<p>An IP address finds the machine. A <b>port</b> finds the program on it. Ports run from 0 to 65535.</p><p>Picture the IP as an apartment building and the port as the door. <code>203.0.113.7:443</code> means building 203.0.113.7, door 443.</p>`},
  {t:'read',title:'Well known ports',body:`<p>Common services use standard port numbers, so clients know which door to knock on. Your own apps can pick almost any free number above 1024.</p>`,ex:`80     HTTP, plain web
443    HTTPS, secure web
22     SSH, remote login
53     DNS lookups
11434  Ollama, by default`},
  {t:'match',q:'Match each port to the service that usually uses it.',pairs:[['443','HTTPS websites'],['80','Plain HTTP'],['22','SSH remote login'],['53','DNS lookups'],['11434','Ollama local AI']],why:'These are defaults. A program can listen on any free port, which is why you see things like :5173 and :8080.'},
  {t:'read',title:'Hidden defaults',body:`<p>When a URL has no port, the browser uses the default for its scheme. You only see a port in the address when it differs from the default.</p>`,ex:`https://lpworx.com      port 443
http://lpworx.com       port 80
http://localhost:5173   port 5173`},
  {t:'input',q:'You open https://lpworx.com with no port in the address. Which port does the browser use?',accept:['443'],num:true,ph:'Port number',hint:'The S in https stands for secure, and secure web traffic has its own door.',why:'HTTPS defaults to 443 and plain http:// defaults to 80, so browsers hide them.'},
  {t:'read',title:'There is no place like 127.0.0.1',body:`<p><b>localhost</b> always means the device you are on. It points to <code>127.0.0.1</code>.</p><p>When a dev server prints <code>http://localhost:5173</code>, the app runs on your own machine behind door 5173. No other device can open that address.</p>`},
  {t:'read',title:'Docker port mapping',body:`<p>A container has its own private network. <code>-p HOST:CONTAINER</code> forwards a port on the real machine into the container. The left number is the one you open in the browser.</p>`,ex:`docker run -p [[8080]]:80 nginx
             host  container
browser: http://localhost:8080`},
  {t:'choice',q:'You start this container on the Latitude. How do you open it in a browser on that same machine?',code:'docker run -p 8080:80 nginx',o:['http://localhost:8080','http://localhost:80','http://nginx:8080','https://8080.localhost'],a:0,why:'The left number is the host port and the right number is the port inside the container. Traffic to 8080 on the Latitude is passed through to 80 inside.'},
  {t:'choice',q:'You text a friend http://localhost:3000 from your laptop. What do they see?',o:['Their own device’s port 3000, which probably has nothing','Your app, running on your laptop','A certificate warning','Your router’s login page'],a:0,why:'localhost always means the device doing the asking, so the request never leaves their phone.'},
  {t:'read',title:'Which address a server listens on',body:`<p>A server <b>binds</b> to an address. <code>127.0.0.1</code> only accepts connections from the same machine. <code>0.0.0.0</code> means every network address the machine has, so other devices can connect too.</p>`,ex:`listening on 127.0.0.1:3000   this machine only
listening on 0.0.0.0:3000     reachable on your network`},
  {t:'choice',q:'A server log says listening on 0.0.0.0:3000. What does 0.0.0.0 mean here?',o:['Every network address on this machine, so other devices can reach it','Nowhere, the server is off','Only localhost','A broken address'],a:0,why:'Binding to 0.0.0.0 listens on all interfaces. Binding to 127.0.0.1 keeps the app private to that one machine.'}
 ]}
]},

{id:'dns',tag:'Unit 2',title:'Names',sub:'How DNS turns lpworx.com into an address',badge:'dns',lessons:[
 {id:'phonebook',title:'The Phone Book',blurb:'What DNS actually does',goal:'Follow a DNS lookup from your phone to the source of truth.',steps:[
  {t:'read',title:'Names for people, numbers for machines',body:`<p>You type <b>lpworx.com</b>, but your phone can only connect to a number. <b>DNS</b> is the phone book that turns names into IP addresses.</p><p>Every page load starts with this lookup, and it usually finishes in a few milliseconds.</p>`},
  {t:'read',title:'The cast of a lookup',body:`<p>Your device asks a <b>resolver</b>, usually your ISP’s or a public one like 1.1.1.1. The resolver does the legwork: it asks a <b>root</b> server, then the <b>.com</b> servers, then the domain’s own <b>nameserver</b>, which holds the real answer.</p>`,ex:`phone > resolver > root > .com > nameserver
nameserver: lpworx.com is 203.0.113.7`},
  {t:'choice',q:'What job does DNS do?',o:['Encrypts your traffic','Turns a domain name into an IP address','Stores the files for a website','Blocks malicious sites'],a:1,why:'DNS answers one question: what is the address for this name? Hosting, encryption and blocking are separate jobs.'},
  {t:'sim',k:'dns'},
  {t:'order',q:'Put the lookup in order, first to last.',items:['Your device asks its resolver','The resolver asks a root server','The root points to the .com servers','The .com servers point to the domain’s nameserver','The nameserver gives back the IP address'],why:'Each server only knows who to ask next, until the nameserver for the domain gives the real answer.'},
  {t:'read',title:'Caching and dig',body:`<p>Resolvers save answers so the next lookup is instant. <code>dig</code> asks DNS directly and shows the answer, its remaining TTL in seconds, and how long the query took.</p>`,ex:`lpworx.com.  [[300]]  IN  A  203.0.113.7
             seconds left to reuse this answer`},
  {t:'term',intro:'This terminal asks the 1.1.1.1 resolver about lpworx.com. Run the lookup, then run it again.',cmds:[{c:'dig lpworx.com',out:[`;; QUESTION SECTION:
;lpworx.com.          IN  A

;; ANSWER SECTION:
lpworx.com.   [[300]]   IN  A   203.0.113.7

;; Query time: [[38 msec]]
;; SERVER: 1.1.1.1#53`,`;; ANSWER SECTION:
lpworx.com.   [[291]]   IN  A   203.0.113.7

;; Query time: [[0 msec]]
;; SERVER: 1.1.1.1#53`]}],need:[0,0],q:'The second answer took 0 msec and its TTL dropped from 300 to 291. Why?',o:['The resolver answered from its cache, and 9 seconds of shelf life were used up','Your internet got faster','The nameserver moved closer','dig skipped the lookup'],a:0,why:'Cached answers cost almost nothing. The TTL counts down while the copy sits in the resolver.'}
 ]},
 {id:'records',title:'Record Types',blurb:'A, CNAME, TXT and friends',goal:'Read a DNS record and build the right one for a job.',steps:[
  {t:'explore',title:'Read a DNS record',intro:'This is one row from a DNS zone. Tap each highlighted part.',code:[['podcast.lpworx.com.','name'],['  '],['300','ttl'],['  '],['IN','cls'],['  '],['CNAME','type'],['  '],['lpworx.github.io.','val']],tips:{name:['Name','The hostname this record answers for. The dot at the end stands for the root of DNS.'],ttl:['TTL','Seconds a resolver may reuse this answer. 300 is five minutes.'],cls:['Class','Always IN, for internet. You can safely ignore it.'],type:['Type','CNAME says this name is an alias of another name.'],val:['Value','Where the alias points. The resolver now looks up this name too.']}},
  {t:'read',title:'Six record types to know',body:`<p>Every DNS record has a type that says how to read its value. You will use A, CNAME and TXT the most.</p>`,ex:`A      name to an IPv4 address
AAAA   name to an IPv6 address
CNAME  name to another name, an alias
MX     where the domain’s email goes
TXT    free text, often proof of ownership
NS     which nameservers hold the records`},
  {t:'read',title:'CNAME or A?',body:`<p>Use an <b>A</b> record when you have an IP address. Use a <b>CNAME</b> when a service gives you a hostname, like LPworx.github.io, so their address changes never break yours.</p><p>A <b>TXT</b> record holds a code a service asks you to publish, which proves you control the domain.</p>`},
  {t:'match',q:'Match each record type to its job.',pairs:[['A','Name to an IPv4 address'],['AAAA','Name to an IPv6 address'],['CNAME','Alias of another name'],['MX','Where the domain’s email goes'],['TXT','Free text, like ownership proofs'],['NS','Which nameservers hold the records']],why:'A and AAAA give addresses, CNAME points at a name, MX handles mail, TXT carries notes and proofs, and NS says who is in charge.'},
  {t:'sim',k:'panel'},
  {t:'term',intro:'Look up the record you just built. In this example the record is DNS only, not proxied.',cmds:[{c:'dig podcast.lpworx.com',out:`;; ANSWER SECTION:
podcast.lpworx.com.  300   IN  [[CNAME]]  lpworx.github.io.
lpworx.github.io.    3600  IN  A      185.199.108.153
lpworx.github.io.    3600  IN  A      185.199.109.153
lpworx.github.io.    3600  IN  A      185.199.110.153
lpworx.github.io.    3600  IN  A      185.199.111.153`}],need:[0],q:'How did the resolver get from podcast.lpworx.com to an IP?',o:['It followed the CNAME to lpworx.github.io, then fetched that name’s A records','It read a TXT record','GitHub sent the IP separately','CNAME records hold IPs directly'],a:0,why:'A CNAME is a pointer. The resolver chases it, and GitHub’s four A records give the real addresses.'},
  {t:'read',title:'Cloudflare’s orange cloud',body:`<p>Each Cloudflare record is either <b>DNS only</b>, a gray cloud, or <b>Proxied</b>, an orange cloud.</p><p>Proxied records answer with Cloudflare’s own IPs. Visitors connect to Cloudflare, which fetches from your origin, hiding it and adding caching and protection.</p>`},
  {t:'choice',q:'A Cloudflare record is Proxied, with the orange cloud. What IP do visitors get when they look it up?',o:['Cloudflare’s IPs','Your origin server’s real IP','No IP at all','Always 127.0.0.1'],a:0,why:'Proxied means traffic goes through Cloudflare first. That hides the origin and lets Cloudflare cache, filter and speed things up.'},
  {t:'read',title:'The bare domain is special',body:`<p>The bare domain, written <code>@</code>, must hold records like NS and SOA, and DNS rules forbid a CNAME next to them.</p><p>Cloudflare works around this with <b>CNAME flattening</b>: it looks up the target itself and answers with plain A records.</p>`},
  {t:'choice',q:'DNS rules say the bare domain, @, cannot be a CNAME. Cloudflare lets you add one anyway. How?',o:['CNAME flattening: Cloudflare looks up the target and answers with plain A records','It ignores the rule and hopes for the best','It turns the record into TXT','It redirects every visitor'],a:0,why:'Visitors only ever see A records for lpworx.com. Cloudflare does the chasing behind the scenes.'},
  {t:'read',title:'Who is in charge',body:`<p><b>NS</b> records name the nameservers that hold a domain’s records. You set them at your <b>registrar</b>, the company you bought the domain from.</p><p>Pointing them at Cloudflare is what moves a domain’s DNS into Cloudflare’s dashboard.</p>`},
  {t:'choice',q:'When you moved lpworx.com onto Cloudflare, what did you change at your registrar?',o:['The nameservers, so the NS records point at Cloudflare','The A record, to 1.1.1.1','A TXT record','Nothing at all'],a:0,why:'NS records say who holds the truth for a domain. Pointing them at Cloudflare hands the whole zone to Cloudflare’s dashboard.'}
 ]},
 {id:'ttl',title:'TTL and Waiting',blurb:'Why DNS changes take time',goal:'Plan a DNS change so the world sees it quickly.',steps:[
  {t:'read',title:'Every answer has a shelf life',body:`<p>Each record carries a <b>TTL</b>, short for time to live: how many seconds a resolver may reuse the answer before asking again.</p><p>Long TTL means fewer lookups and faster pages. Short TTL means changes show up sooner. That trade is the whole game.</p>`},
  {t:'sim',k:'ttl'},
  {t:'read',title:'TTL math',body:`<p>TTL is always counted in seconds.</p>`,ex:`60      1 minute
300     5 minutes
3600    1 hour
86400   1 day`},
  {t:'input',q:'A record has TTL 86400. How many hours is that?',accept:['24','24h','24hours','24hrs'],num:true,ph:'Hours',hint:'3600 seconds make one hour.',why:'86400 divided by 3600 is 24. A one day TTL suits records that almost never change, like NS.'},
  {t:'read',title:'Planning a move',body:`<p>Resolvers keep old answers until their TTL runs out. Before changing an IP, lower the TTL to a few minutes, then wait at least one old TTL period. After the move settles, raise it again.</p>`},
  {t:'choice',q:'You will move a site to a new host on Saturday. What should you do on Friday?',o:['Lower the TTL to a few minutes','Raise the TTL to one day','Delete the record','Nothing, TTL does not matter'],a:0,why:'Lower it ahead of time so cached copies expire fast. After the move is stable, raise it again.'},
  {t:'choice',q:'A record has TTL 3600. You change its IP. What is the longest anyone might still get the old IP?',o:['About 1 hour','About 1 minute','About 1 day','Forever'],a:0,why:'3600 seconds is one hour. A resolver that cached the answer just before your change keeps it until the timer runs out.'},
  {t:'read',title:'TTL in Cloudflare',body:`<p>DNS only records let you choose a TTL. Proxied records are fixed at <b>Auto</b>, which is 300 seconds, since visitors only ever see Cloudflare’s addresses.</p>`},
  {t:'choice',q:'Proxied records in Cloudflare show TTL as Auto. How long is Auto?',o:['300 seconds','1 second','1 day','Forever'],a:0,why:'Proxied records use a five minute TTL. The answers are Cloudflare’s own IPs, so they rarely change anyway.'}
 ]}
]},

{id:'http',tag:'Unit 3',title:'Conversations',sub:'HTTP, status codes and headers',lessons:[
 {id:'reqres',title:'Ask and Receive',blurb:'URLs, requests and responses',goal:'Take a URL apart and build a request by hand.',steps:[
  {t:'explore',title:'Take a URL apart',intro:'Every web address packs several answers into one line. Tap each part.',code:[['https','scheme'],['://'],['podcast.lpworx.com','host'],[':443','port'],['/feeds/news.xml','path'],['?v=2','query'],['#top','frag']],tips:{scheme:['Scheme','How to talk. https means HTTP inside an encrypted TLS tunnel.'],host:['Host','Which server. This is the part DNS turns into an IP.'],port:['Port','Which door. Browsers hide :443 because it is the https default.'],path:['Path','Which thing on that server, much like a file path.'],query:['Query','Extra settings for the server. Changing it makes caches treat the URL as new.'],frag:['Fragment','A spot on the page. The browser keeps it and never sends it to the server.']}},
  {t:'read',title:'Status codes and redirects',body:`<p>Every response starts with a three digit <b>status code</b>. 200 means OK, 404 means nothing is at that path, and 301 means it moved, with a <code>location</code> header saying where.</p>`,ex:`GET /podcast    301  location: /podcast/
GET /podcast/   200  OK
GET /nope       404  Not Found`},
  {t:'read',title:'A page load is a conversation',body:`<p>Your browser sends a <b>request</b>. The server sends back a <b>response</b>. That is HTTP.</p><pre class="code"><span class="k">GET</span> /podcast/ HTTP/1.1
Host: lpworx.com
Accept: text/html

HTTP/1.1 <span class="g">200 OK</span>
Content-Type: text/html

&lt;html&gt;...</pre><p>The request has a <b>method</b>, a <b>path</b> and <b>headers</b>. The response has a <b>status</b>, headers and a <b>body</b>.</p>`},
  {t:'sim',k:'poke'},
  {t:'read',title:'The shape of a request',body:`<p>A request is plain text: a request line with the method and path, then one header per line, then a blank line, then an optional body.</p>`,ex:`POST /api/workouts HTTP/1.1
Host: grind.lpworx.com
Content-Type: application/json

{"miles": 3}`},
  {t:'order',q:'Build this POST request in the order it is sent.',items:['POST /api/workouts HTTP/1.1','Host: grind.lpworx.com and other headers','One empty line','The body: {"miles": 3}'],why:'Request line, headers, a blank line, then the body. The blank line is how the server knows the headers are over.'},
  {t:'read',title:'Methods have meanings',body:`<p>GET reads. HEAD reads only the headers. OPTIONS asks what is allowed. POST submits or creates, PUT replaces, and DELETE removes.</p><p>The reading methods are called <b>safe</b>, because they should never change anything on the server.</p>`},
  {t:'multi',q:'Which methods should only read and never change anything?',o:['GET','POST','HEAD','DELETE','OPTIONS','PUT'],a:[0,2,4],why:'GET, HEAD and OPTIONS are the safe methods. POST, PUT and DELETE change things on the server.'}
 ]},
 {id:'status',title:'Status Quick Draw',blurb:'Read the numbers fast',goal:'Sort any status code into its family in under six seconds.',steps:[
  {t:'read',title:'Three digits tell the story',body:`<p>The first digit of a status code is its family:</p><p><b>2xx</b> worked. <b>3xx</b> look somewhere else. <b>4xx</b> the request has a problem. <b>5xx</b> the server has a problem.</p><p>Next is a speed round. Answers inside the timer earn bonus XP.</p>`},
  {t:'rapid',timed:true,sec:6,q:'Sort each status code.',buckets:['2xx Worked','3xx Go elsewhere','4xx Bad request','5xx Server broke'],cards:[['200 OK','Here is the page',0,'Success. The normal good answer.'],['404 Not Found','Nothing at that path',2,'The server exists, but that path does not.'],['301 Moved Permanently','Use the new address',1,'A permanent redirect. Browsers remember it.'],['500 Internal Server Error','The server crashed on this',3,'The server hit an error it could not handle.'],['403 Forbidden','You may not see this',2,'The server understood and refused.'],['304 Not Modified','Your saved copy is still good',1,'A 3xx that says reuse your cache.'],['502 Bad Gateway','A server behind it failed',3,'A proxy like Cloudflare got a bad answer from the server behind it.'],['201 Created','New thing saved',0,'Success, and something new now exists.'],['429 Too Many Requests','Slow down',2,'Rate limiting. The caller sent too much too fast.'],['503 Service Unavailable','Down for now',3,'The server cannot take requests right now.']]},
  {t:'read',title:'Gateways and proxies',body:`<p>Cloudflare sits between visitors and your origin. When the server behind it gives a bad answer or none, Cloudflare reports <b>502 Bad Gateway</b>, or <b>504</b> if it waited too long. The fix lives behind Cloudflare.</p>`},
  {t:'choice',q:'Your site shows a 502 page from Cloudflare. Where is the likely problem?',o:['Behind Cloudflare, at the origin or Worker it talks to','In your browser','In your DNS TTL','Your phone has no signal'],a:0,why:'502 means Cloudflare reached for the server behind it and got a bad or empty answer. Look at the origin, not the visitor.'},
  {t:'read',title:'401 versus 403',body:`<p><b>401 Unauthorized</b> really means unauthenticated: the server does not know who you are, often because a token is missing or expired.</p><p><b>403 Forbidden</b> means it knows exactly who you are and still says no.</p>`},
  {t:'choice',q:'Your Worker calls the eBay API and gets 401 Unauthorized. What is the likely cause?',o:['The access token is missing or expired','Your account is banned for good','eBay’s servers crashed','The URL moved'],a:0,why:'401 means the server does not know who you are. eBay tokens expire, so a Worker should fetch a fresh one. 403 would mean it knows you and still refuses.'},
  {t:'read',title:'Conditional requests',body:`<p>A browser with a saved copy can ask: has this changed since version 64f1a2? If not, the server replies <b>304 Not Modified</b> with no body, and the browser reuses its copy.</p>`,ex:`GET /app.js
If-None-Match: "64f1a2"

HTTP/1.1 [[304 Not Modified]]`},
  {t:'choice',q:'A response says 304 Not Modified. What happens next?',o:['The browser uses the copy it already saved','The page is deleted','You must log in again','The server crashed'],a:0,why:'304 is a cheap yes: your copy is still current, so no body is sent at all.'}
 ]},
 {id:'devtools',title:'Read the Network Tab',blurb:'Headers and DevTools',goal:'Find a broken request in DevTools and read its headers.',steps:[
  {t:'read',title:'Labels on the box',body:`<p>Requests and responses carry <b>headers</b>: short labels about the message. They never show on the page, but they shape everything about it.</p><p>Browsers show them in DevTools, in the <b>Network</b> tab. On a laptop press F12, or right click the page and choose Inspect.</p>`},
  {t:'read',title:'Headers are name and value pairs',body:`<p>Each header is one line: a name, a colon, and a value. A handful show up constantly.</p>`,ex:`Content-Type: text/html
Location: /podcast/
Cache-Control: max-age=600
Authorization: Bearer eyJhbGci...
User-Agent: Mozilla/5.0 (iPhone ...)`},
  {t:'read',title:'Reading the Network tab',body:`<p>Each row is one request. <b>Name</b> is the file, <b>Status</b> is the response code, and <b>Size</b> shows bytes downloaded, or where it came from, like the service worker. Tap a row to read its headers.</p>`},
  {t:'match',q:'Match each header to what it tells you.',pairs:[['Content-Type','What kind of data the body is'],['Location','Where a redirect points'],['Cache-Control','How long copies may be kept'],['Authorization','Proof of who is calling'],['User-Agent','Which browser or app is asking']],why:'Those five cover most of what you will read in the Network tab.'},
  {t:'sim',k:'nettab'},
  {t:'read',title:'Content-Type decides display',body:`<p>The browser trusts <code>Content-Type</code> to decide what to do with a body.</p>`,ex:`text/html                  render it as a page
application/json           show it as data
application/octet-stream   raw bytes, save as a file`},
  {t:'spot',q:'This response makes the browser download your page as a file. Tap the line to blame.',lines:['HTTP/2 200','content-type: application/octet-stream','cache-control: max-age=600','server: GitHub.com'],bad:1,hint:'The status is fine. Look at what the server says the body is.',why:'application/octet-stream means raw bytes, so browsers save it. A page needs text/html.'},
  {t:'read',title:'curl -I',body:`<p><code>curl</code> fetches a URL from the terminal, and <code>-I</code> asks for headers only. On a Cloudflare site, <code>cf-cache-status</code> tells you who answered.</p>`,ex:`HIT       Cloudflare served its saved copy
MISS      Cloudflare fetched from the origin
DYNAMIC   not cached, like most HTML pages`},
  {t:'term',intro:'Ask for your app’s script and read only the headers. Example output.',cmds:[{c:'curl -I https://lpworx.com/everaccrue/app.js',out:`HTTP/2 200
content-type: application/javascript; charset=utf-8
cache-control: max-age=600
[[cf-cache-status: HIT]]
age: 412
server: cloudflare`}],need:[0],q:'Who actually answered this request?',o:['Cloudflare, from its edge cache','GitHub Pages directly','Your phone’s service worker','The DNS resolver'],a:0,why:'server: cloudflare plus cf-cache-status: HIT means Cloudflare already had a copy, 412 seconds old. GitHub never saw this request.'}
 ]}
]},

{id:'trust',tag:'Unit 4',title:'Trust and Speed',sub:'HTTPS, caches and CORS',lessons:[
 {id:'tls',title:'The Padlock',blurb:'HTTPS and certificates',goal:'Know what a certificate proves and spot a bad one.',steps:[
  {t:'read',title:'Postcards versus locked boxes',body:`<p>Plain HTTP is a postcard. Anyone who carries it can read it. <b>HTTPS</b> puts the same message in a locked box.</p><p>The lock comes from <b>TLS</b>. The server shows a <b>certificate</b> that says <code>I am really lpworx.com</code>, signed by an authority your browser already trusts.</p>`},
  {t:'read',title:'The TLS handshake',body:`<p>Before any page data moves, browser and server run a <b>handshake</b>: they say hello, the server shows its certificate, the browser checks it, and both agree on a secret key. Only then does encrypted HTTP flow.</p>`},
  {t:'order',q:'Order the handshake that happens before any page data moves.',items:['Browser says hello and lists the encryption it supports','Server answers and sends its certificate','Browser checks the certificate is valid and matches the name','Both sides agree on a shared secret key','Encrypted HTTP traffic begins'],why:'Trust first, keys second, data last. If the certificate check fails you get the scary warning page.'},
  {t:'read',title:'What a certificate is',body:`<p>A <b>certificate</b> binds a domain name to a public key, signed by a certificate authority, like Let’s Encrypt, that browsers already trust.</p><p>Browsers accept it when it is signed by a trusted authority, not expired, and matches the name you typed.</p>`},
  {t:'choice',q:'A certificate proves which of these?',o:['The server really is the domain you typed','The site is free of bugs','The owner is a good person','The page will load quickly'],a:0,why:'It proves the server owns the name and lets the two sides encrypt. It says nothing about the site being good.'},
  {t:'choice',q:'Which certificate would a browser accept for podcast.lpworx.com today?',o:['<span class="cert"><b>lpworx.com</b><small>Let’s Encrypt · valid 61 more days</small></span>','<span class="cert"><b>*.lpworx.com</b><small>Let’s Encrypt · valid 44 more days</small></span>','<span class="cert"><b>*.lpworx.com</b><small>Let’s Encrypt · expired 3 days ago</small></span>','<span class="cert"><b>podcast.lpworx.net</b><small>Let’s Encrypt · valid 80 more days</small></span>'],a:1,hint:'Check two things: does the name match, and is it still in date?',why:'It must name the host and be in date. The wildcard covers podcast.lpworx.com, and only one wildcard is still valid.'},
  {t:'read',title:'Wildcards',body:`<p>A wildcard like <code>*.lpworx.com</code> matches exactly one label in the star’s place.</p>`,ex:`podcast.lpworx.com   matches
cfp.lpworx.com       matches
a.b.lpworx.com       no, two labels
lpworx.com           no, zero labels`},
  {t:'choice',q:'A certificate for *.lpworx.com does NOT cover which name?',o:['lpworx.com','podcast.lpworx.com','cfp.lpworx.com','werewolf.lpworx.com'],a:0,why:'A wildcard covers exactly one label in the star’s place. The bare domain needs its own entry, which is why certificates usually list both.'},
  {t:'read',title:'Certificates for custom domains',body:`<p>GitHub Pages issues a free certificate for your custom domain, but only after your DNS points at GitHub. Until then the site shows Not secure, and the Enforce HTTPS box stays grayed out.</p>`},
  {t:'choice',q:'You just added a custom domain on GitHub Pages and the browser says Not secure. Most likely cause?',o:['The certificate for the new domain is not issued yet','Your files are too big','The TTL is too long','Your resolver is broken'],a:0,why:'GitHub issues the certificate after it sees your DNS pointing correctly. It can take a while, then the Enforce HTTPS box becomes available.'}
 ]},
 {id:'cache',title:'Why Is It Stale?',blurb:'Caches, CDNs, service workers',goal:'Get a fresh file through every cache between you and GitHub.',steps:[
  {t:'read',title:'Copies of copies',body:`<p>Between your phone and the real file there can be several saved copies: the <b>service worker cache</b> in your app, the browser cache, Cloudflare’s <b>edge cache</b>, and finally the origin on GitHub.</p><p>The closest copy answers first. That is great for speed and terrible right after you push a fix.</p>`},
  {t:'sim',k:'cache'},
  {t:'read',title:'Service worker caches',body:`<p>A PWA’s <b>service worker</b> saves files in a named cache and answers from it, even offline. Ship a new cache name, and the new worker deletes the old cache and downloads fresh files.</p>`,ex:`const CACHE = "everaccrue-v6";   // bump on every release`},
  {t:'choice',q:'What does bumping the cache version in your service worker actually do?',o:['Makes the app treat its saved files as old, delete them and fetch fresh ones','Speeds up GitHub','Changes your DNS','Purges Cloudflare'],a:0,why:'The worker stores files under a named cache. A new name means the old cache is dropped and everything downloads again.'},
  {t:'read',title:'Edge caches',body:`<p>Cloudflare keeps copies of files on its <b>edge</b> servers around the world. Those copies expire on their own, or you can <b>purge</b> them from the dashboard to force a fresh fetch from GitHub.</p>`},
  {t:'choice',q:'You pushed an update. Cloudflare still serves the old app.js. What fixes the edge copy?',o:['Wait for it to expire, or purge it in Cloudflare','Reboot your phone','Change your IP address','Clear your phone’s history'],a:0,why:'That copy lives on Cloudflare’s servers. Only expiry or a purge replaces it.'},
  {t:'read',title:'Cache-Control',body:`<p>The server tells every cache how to treat a file with <code>Cache-Control</code>. The names are confusing, so learn these four.</p>`,ex:`no-store                      never save a copy
no-cache                      save, but check before every reuse
max-age=600                   reuse for 600 seconds, no questions
max-age=31536000, immutable   reuse for a year`},
  {t:'choice',q:'A response says Cache-Control: no-cache. What does that mean?',o:['Save it, but check with the server before every reuse','Never save it at all','Save it forever','Only Cloudflare may save it'],a:0,why:'no-store is the one that forbids saving. no-cache allows a copy but forces a check, often answered with a quick 304.'},
  {t:'choice',q:'GitHub Pages sends cache-control: max-age=600. What does that mean after a push?',o:['Browsers may keep the old file for up to 10 minutes','The file is deleted after 600 visits','GitHub waits 600 seconds to deploy','Nothing for visitors'],a:0,why:'max-age is in seconds. 600 seconds is ten minutes of possible staleness for anyone who already has the file.'},
  {t:'config',title:'Pick the cache headers',intro:'Your page loads index.html and a script named app.3f9a.js. The hash in that name changes on every build.',opts:[{id:'html',label:'index.html',type:'pick',choices:['no-store','no-cache','max-age=600','max-age=31536000, immutable'],value:'max-age=600'},{id:'js',label:'app.3f9a.js',type:'pick',choices:['no-store','no-cache','max-age=600','max-age=31536000, immutable'],value:'max-age=600'}],tests:[{label:'Visitors see a new deploy right away',ok:v=>v.html==='no-store'||v.html==='no-cache',fail:'A max-age lets browsers keep serving old HTML.'},{label:'Unchanged HTML is not downloaded again on return visits',ok:v=>v.html!=='no-store',fail:'no-store forces a full download every time. no-cache allows a cheap 304 check.'},{label:'The script never downloads twice',ok:v=>v.js==='max-age=31536000, immutable',fail:'A hashed file can be cached for a year, since each build gets a new name.'}],why:'HTML gets no-cache so it always checks in. Hashed files get a year and immutable.'},
  {t:'read',title:'Cache busting',body:`<p>Caches key on the full URL. Change the URL, by adding <code>?v=2</code> or putting a hash in the file name, and every cache treats it as a brand new file.</p>`},
  {t:'choice',q:'You change the script tag to app.js?v=2. Why does that beat every cache?',o:['Caches treat a new URL as a brand new file','It compresses the file','It lowers the TTL','It switches off the service worker'],a:0,why:'Caches key on the full URL. A new query string has no saved copy anywhere, so it must be fetched fresh.'}
 ]},
 {id:'cors',title:'The Browser Bouncer',blurb:'CORS and your Workers',goal:'Fix a CORS error in a Worker, line by line.',steps:[
  {t:'read',title:'Who may read this response?',body:`<p>Your page on <b>lpworx.com</b> calls another origin, like an API. The browser checks: did that server say lpworx.com may read the answer?</p><p>The server says yes with a header, <code>Access-Control-Allow-Origin</code>. Without it, the browser hides the response from your script. This is <b>CORS</b>.</p>`},
  {t:'read',title:'What counts as an origin',body:`<p>An <b>origin</b> is three parts: scheme, host and port. Change any one and it is a different origin. Paths and query strings do not count.</p>`,ex:`https  ://  lpworx.com  :443
scheme      host         port`},
  {t:'multi',q:'Which of these share an origin with https://lpworx.com?',o:['https://lpworx.com/cfp/','https://podcast.lpworx.com','http://lpworx.com','https://lpworx.com:8443','https://lpworx.com/everaccrue/?unit=2'],a:[0,4],why:'An origin is scheme plus host plus port. Paths and queries do not matter, but a different subdomain, http, or a new port makes a new origin.'},
  {t:'read',title:'Who enforces CORS',body:`<p>The <b>browser</b> enforces CORS. The request usually reaches the server, but the browser hides the reply from your script unless the response carries permission headers. The <b>server</b> grants that permission.</p>`},
  {t:'rapid',q:'Who does it, the browser or the server?',buckets:['Browser','Server'],cards:[['Blocks your script from reading the reply','Enforcing the rule',0,'The browser enforces CORS. The request often still reaches the server.'],['Sends Access-Control-Allow-Origin','Opting in to sharing',1,'The server grants permission with a response header.'],['Sends the OPTIONS preflight','Asking first',0,'The browser sends the preflight on its own before risky requests.'],['Adds the allowed origin to its response','Where the fix lives',1,'You fix CORS on the server or Worker, never in the page.']]},
  {t:'read',title:'The preflight',body:`<p>For anything beyond a simple request, like a JSON body or an <code>Authorization</code> header, the browser first sends an <b>OPTIONS</b> request. This <b>preflight</b> asks permission before the real call.</p><p>If your Worker does not answer it with the right headers, the real request never leaves the page.</p>`},
  {t:'read',title:'Answering a preflight',body:`<p>The preflight lists what the page wants to send. The Worker answers with what it allows.</p>`,ex:`OPTIONS /items
Origin: https://lpworx.com
Access-Control-Request-Headers: content-type, authorization

204 No Content
Access-Control-Allow-Origin: https://lpworx.com
Access-Control-Allow-Methods: GET, POST
Access-Control-Allow-Headers: Content-Type, Authorization`},
  {t:'blank',q:'Finish the Worker so the preflight gets a yes. Fill the blanks in order.',code:`if (request.method === "{0}") {
  return new Response(null, { headers: {
    "Access-Control-Allow-Origin": "{1}",
    "Access-Control-Allow-Methods": "GET, POST",
    "Access-Control-Allow-Headers": "{2}"
  }});
}`,blanks:[['OPTIONS','GET','PREFLIGHT','PATCH'],['https://lpworx.com','lpworx.github.io','localhost','*.com'],['Content-Type, Authorization','Host','Cache-Control','User-Agent']],hints:['Which method does the preflight use?','An origin includes the scheme, https://','Which request headers does your page send to the API?'],why:'Now the preflight gets a yes: the right origin, the allowed methods, and the headers your page sends.'},
  {t:'config',title:'Configure the Worker',intro:'Your page on https://lpworx.com sends your Worker a JSON POST with a token. Set the Worker’s CORS behavior, then run the tests.',opts:[{id:'o',label:'Access-Control-Allow-Origin',type:'pick',choices:['(not sent)','*','https://lpworx.com','https://lpworx.github.io'],value:'(not sent)'},{id:'pre',label:'Answer OPTIONS preflights',type:'toggle',value:false},{id:'h',label:'Access-Control-Allow-Headers',type:'pick',choices:['(not sent)','Content-Type','Content-Type, Authorization'],value:'(not sent)'}],tests:[{label:'A simple GET from lpworx.com can read the reply',ok:v=>v.o==='*'||v.o==='https://lpworx.com',fail:'The browser hides replies without a matching Allow-Origin.'},{label:'The JSON POST with a token passes the preflight',ok:v=>(v.o==='*'||v.o==='https://lpworx.com')&&v.pre&&v.h==='Content-Type, Authorization',fail:'The preflight needs an answer that allows both headers.'},{label:'Scripts on other websites cannot read your replies',ok:v=>v.o==='https://lpworx.com',fail:'* lets every website read the response.'}],why:'Name your exact origin, answer the preflight, and list the headers your page sends.'},
  {t:'choice',q:'curl to your API works fine, but the page fails with a CORS error. Why?',o:['CORS is enforced by browsers, and curl is not a browser','curl uses a different DNS','The API blocks phones','curl skips TLS'],a:0,why:'The server answered both times. Only the browser refuses to hand the answer to your script.'},
  {t:'read',title:'Secrets stay on the server',body:`<p>Anything in a web page, including API keys, is visible to every visitor. A Worker runs on Cloudflare’s servers, so it can hold the eBay secret, call eBay, and return just the data with the right CORS headers.</p>`},
  {t:'choice',q:'Why put a Cloudflare Worker in front of the eBay API?',o:['It keeps secret keys off the page and can add the CORS headers your page needs','It makes eBay free','It changes eBay’s DNS','It removes the need for HTTPS'],a:0,why:'Anything in page code is visible to visitors. A Worker holds the secret and answers your page with the right headers.'}
 ]}
]},

{id:'lab',tag:'Unit 5',title:'Home Lab',sub:'Reach the Latitude safely',badge:'lab',lessons:[
 {id:'nat',title:'Behind Your Router',blurb:'Private IPs and NAT',goal:'See why your home server is invisible from outside.',steps:[
  {t:'read',title:'Private addresses',body:`<p>Three ranges are reserved for home and office networks and never appear on the public internet:</p><p><code>10.x.x.x</code> · <code>172.16.x.x</code> to <code>172.31.x.x</code> · <code>192.168.x.x</code></p><p>Your laptop is probably something like <code>192.168.1.20</code>. Millions of other homes use that exact address too, and that is fine.</p>`},
  {t:'multi',q:'Which of these are private addresses?',o:['192.168.1.20','10.0.0.5','8.8.8.8','172.20.3.4','203.0.113.7','172.40.1.1'],a:[0,1,3],why:'10.x, 172.16 to 172.31, and 192.168 are private. 172.40 sits outside that block, and 8.8.8.8 is Google’s public DNS.'},
  {t:'read',title:'The router is a receptionist',body:`<p>Your ISP gives your home <b>one</b> public address. The router lets every device share it using <b>NAT</b>, network address translation.</p><p>Outgoing traffic gets the public address stamped on it. The router keeps a table so replies find their way back to the right device.</p>`},
  {t:'sim',k:'nat'},
  {t:'read',title:'Counting addresses',body:`<p>A range like <code>192.168.1.0/24</code> uses <b>CIDR</b> notation. The number after the slash says how many of the 32 bits are fixed. The rest are free for devices.</p><p>/24 leaves 8 bits, which is 256 addresses. Two are reserved, for the network itself and for broadcast, so <b>254</b> are left for devices.</p>`},
  {t:'tune',title:'Size the subnet',intro:'Pick a prefix. A smaller number after the slash means a bigger network.',controls:[{id:'n',label:'Prefix length',type:'pick',opts:[['/30',30],['/28',28],['/26',26],['/24',24],['/22',22],['/16',16]],value:30}],calc:v=>{const a=Math.pow(2,32-v.n);return{main:(a-2).toLocaleString('en-US')+' devices',label:`/${v.n} gives ${a.toLocaleString('en-US')} addresses`,bar:Math.log2(a)/16}},tasks:[{q:'Pick the smallest subnet that still fits 50 devices.',ok:v=>v.n===26,hint:'Each step down in the number doubles the size. Find the first one that holds 50.'},{q:'Now the smallest that fits 200 devices.',ok:v=>v.n===24,hint:'Keep doubling until you pass 200.'}],why:'/26 holds 62 devices and /24 holds 254. Most home routers hand out a /24.'},
  {t:'read',title:'Port forwarding',body:`<p>A <b>port forward</b> tells the router: send anything arriving on this public port to this inside device. It works, but it opens that port to the entire internet, where bots scan every address all day.</p>`},
  {t:'choice',q:'You forward port 22 on your router to the Latitude. Who can now try to log in?',o:['Anyone on the internet','Only your own devices','Only people on your Wi-Fi','Nobody until you restart'],a:0,why:'A forwarded port is open to the whole internet. Bots scan for open SSH within minutes, so this needs strong keys or a better approach.'},
  {t:'read',title:'How devices get addresses',body:`<p>When a device joins a network, a <b>DHCP</b> server, usually your router, hands it an IP address. If nobody answers, the device gives itself a <code>169.254.x.x</code> address that barely works.</p>`},
  {t:'choice',q:'Your laptop shows the address 169.254.12.7 and nothing loads. What happened?',o:['It never got an address from the router, so it made one up','It is connected to a VPN','It has a public address','The DNS cache is full'],a:0,why:'169.254 is a self-assigned fallback. DHCP, the service that hands out addresses, did not answer. Reconnect, or restart the router.'}
 ]},
 {id:'tunnel',title:'Tunnels and Tailnets',blurb:'Tailscale, tunnels, reverse proxies',goal:'Pick the safe way in for each service on the Latitude.',steps:[
  {t:'read',title:'Three ways in',body:`<p>The Latitude sits behind NAT, so the internet cannot start a conversation with it. There are three common ways around that.</p><p><b>Port forwarding</b> opens a door on the router to everyone. <b>Tailscale</b> builds a private network of only your devices. <b>Cloudflare Tunnel</b> has the server dial out to Cloudflare, which then serves a public hostname.</p>`},
  {t:'match',q:'Match each tool to what it does.',pairs:[['Port forwarding','A router door open to the whole internet'],['Tailscale','A private network of only your devices'],['Cloudflare Tunnel','A public hostname, with the server dialing out'],['Reverse proxy','Sends each hostname to the right local port']],why:'Three ways in, plus the proxy that sorts traffic once it arrives.'},
  {t:'read',title:'Tailscale addresses',body:`<p>Every device on your <b>tailnet</b> gets an address from <code>100.64.0.0/10</code>. That range is not routed on the public internet, so only your signed in devices can reach those addresses, wherever they are.</p>`},
  {t:'choice',q:'Your Tailscale devices have addresses like 100.101.102.103. What is special about them?',o:['They only work inside your tailnet','They are public internet addresses','They change every hour','They are IPv6'],a:0,why:'Tailscale uses the 100.64.0.0/10 range, which is not routed on the public internet. Only your signed-in devices can reach them.'},
  {t:'read',title:'MagicDNS',body:`<p>Tailscale also runs a small DNS for your tailnet, called <b>MagicDNS</b>. Each device answers to its machine name, so <code>latitude</code> resolves to its 100.x address.</p>`},
  {t:'choice',q:'MagicDNS lets you type ssh luke@latitude. What is it doing?',o:['Giving each tailnet device a name that resolves to its 100.x address','Registering latitude.com for you','Opening port 22 to the world','Caching your SSH password'],a:0,why:'MagicDNS is a small DNS server inside your tailnet. It knows every device by name.'},
  {t:'read',title:'One door, many apps',body:`<p>A <b>reverse proxy</b> like Caddy, nginx or cloudflared reads each request’s <code>Host</code> header and forwards it to the right local port.</p><p>Next is an example setup: three apps on one machine, three hostnames, and no extra open ports. You are the proxy.</p>`},
  {t:'rapid',q:'Route each request by its Host header.',buckets:['Grind API :3000','Status page :3001','Photos :2283','No match, 404'],cards:[['grind.lpworx.com','GET /api/workouts',0,'Host grind maps to port 3000.'],['status.lpworx.com','GET /',1,'Host status maps to port 3001.'],['photos.lpworx.com','POST /api/upload',2,'Host photos maps to port 2283.'],['admin.lpworx.com','GET /',3,'No rule for admin, so the proxy refuses. Unlisted apps stay hidden.'],['grind.lpworx.com','POST /api/feed',0,'Same host, different path. Still port 3000.'],['status.lpworx.com','GET /api/heartbeat',1,'The path does not matter here. The host decides.']]},
  {t:'config',title:'Lock down the Latitude',intro:'Set up remote access for the Latitude, then run the tests. Every test must pass.',opts:[{id:'f22',label:'Forward port 22 on the router',desc:'SSH open to the internet',type:'toggle',value:true},{id:'f443',label:'Forward port 443 on the router',desc:'HTTPS open to the internet',type:'toggle',value:false},{id:'upnp',label:'UPnP on the router',desc:'Lets apps open ports by themselves',type:'toggle',value:true},{id:'ts',label:'Tailscale on your devices',type:'toggle',value:false},{id:'cft',label:'Cloudflare Tunnel for status.lpworx.com',type:'toggle',value:false}],tests:[{label:'You can SSH into the Latitude from your phone at work',ok:v=>v.ts||v.f22,fail:'Nothing gives your phone a path in.'},{label:'Anyone can open status.lpworx.com',ok:v=>v.cft||v.f443,fail:'The status page has no public route.'},{label:'Internet scans find no open ports on your router',ok:v=>!v.f22&&!v.f443&&!v.upnp,fail:'A forwarded port, or UPnP, leaves a door open.'},{label:'Ollama is reachable only by your own devices',ok:v=>v.ts&&!v.upnp,fail:'Use a private network, and do not let apps open ports.'}],why:'Tailscale for private access, a tunnel for public pages, and zero open ports.'},
  {t:'read',title:'How tunnels work',body:`<p>NAT blocks incoming connections, but outgoing ones are always allowed. <b>cloudflared</b>, running on your server, opens an outgoing connection to Cloudflare and keeps it open. Requests for your hostname travel back down it.</p>`},
  {t:'choice',q:'Why does Cloudflare Tunnel need no open ports on your router?',o:['cloudflared connects out to Cloudflare, and requests come back down that connection','It uses port 443 on the router','It switches NAT off','It needs a static IP'],a:0,why:'Outgoing connections are always allowed through NAT. The tunnel rides on one.'},
  {t:'read',title:'Picking the right door',body:`<p>Match the tool to who should get in.</p>`,ex:`Only you and your devices   Tailscale
The public, for a web page  Cloudflare Tunnel
An open router port         avoid when you can`},
  {t:'choice',q:'You want Ollama on the Latitude reachable only from your own phone. Best pick?',o:['Tailscale','Port forward 11434','Cloudflare Tunnel with a public hostname','Post the IP in a README'],a:0,why:'Ollama has no login by default, so it should never face the public internet. Tailscale keeps it among your own devices.'}
 ]}
]},

{id:'apps',tag:'Unit 6',title:'Apps That Talk',sub:'APIs, live connections and logins',badge:'apps',lessons:[
 {id:'api',title:'Talking JSON',blurb:'APIs, fetch and error checks',goal:'Read a JSON response and call an API without hiding its errors.',steps:[
  {t:'read',title:'Web pages for programs',body:`<p>An <b>API</b> is a set of URLs meant for programs. You send a normal HTTP request and get back data, usually <b>JSON</b>, in place of a web page.</p><p>JSON has only a few pieces: objects in <code>{ }</code>, lists in <code>[ ]</code>, text in double quotes, numbers, <code>true</code>, <code>false</code> and <code>null</code>.</p>`},
  {t:'explore',title:'Read a JSON response',intro:'One workout from an example API. Tap each part.',code:[['{','obj'],['\n  '],['"name"','key'],[': '],['"Luke"','str'],[',\n  '],['"miles"','key'],[': '],['3.5','num'],[',\n  '],['"tags"','key'],[': '],['["trail", "dog"]','arr'],[',\n  '],['"notes"','key'],[': '],['null','nul'],['\n}']],tips:{obj:['Object','Curly braces hold named values.'],key:['Key','The name of a value. JSON keys always need double quotes.'],str:['String','Text, in double quotes. Single quotes are not valid JSON.'],num:['Number','No quotes. "3.5" in quotes would be text.'],arr:['Array','An ordered list. Items are counted from 0.'],nul:['null','On purpose, no value here.']}},
  {t:'spot',q:'A JSON parser rejects this. Tap the broken line.',lines:['{','  "name": "Luke",',"  'miles': 3.5,",'  "done": true','}'],bad:2,hint:'Look closely at the quotes.',why:'JSON only accepts double quotes. JavaScript allows single quotes, which is why this mistake is so common.'},
  {t:'read',title:'fetch in two steps',body:`<p><code>fetch</code> finishes when the headers arrive. Reading the body is a second wait. Check <code>res.ok</code> in between, because fetch does not treat a 404 or 500 as an error.</p>`,ex:`const res = await fetch("/api/workouts");
if (!res.ok) throw new Error(res.status);
const data = await res.json();`},
  {t:'choice',q:'fetch gets a 500 response from the server. What does it do by default?',o:['It succeeds, and res.ok is false','It throws an error','It retries three times','It returns null'],a:0,why:'fetch only throws when no response arrives, such as when you are offline or CORS blocks it. Status codes are yours to check.'},
  {t:'blank',q:'Send a new workout as JSON. Fill the blanks in order.',code:`const res = await fetch("/api/workouts", {
  method: "{0}",
  headers: { "Content-Type": "{1}" },
  body: {2}
});`,blanks:[['POST','GET','HEAD','READ'],['application/json','text/html','image/png','json'],['JSON.stringify({ miles: 3 })','{ miles: 3 }','miles=3','res.json()']],hints:['Which method creates something?','Name the type of data in the body.','The body must be text, so turn the object into a string.'],why:'POST creates, Content-Type labels the body, and JSON.stringify turns the object into text.'},
  {t:'read',title:'Failing well',body:`<p>Networks fail. Good apps wait a little longer after each failed try: 1 second, then 2, then 4. This is <b>exponential backoff</b>, and it keeps a struggling server from being flooded.</p><p>Retry on 429 and 5xx. Do not retry a 400 or 401, since the same request will fail the same way.</p>`},
  {t:'rapid',q:'Retry it, or fix the request first?',buckets:['Retry later','Fix it first'],cards:[['503 Service Unavailable','',0,'The server is down for now. Wait and try again.'],['400 Bad Request','',1,'The request itself is wrong. It will fail every time.'],['429 Too Many Requests','',0,'Slow down, then try again.'],['401 Unauthorized','',1,'Get a valid token first.'],['Phone lost signal','No response at all',0,'The connection may come back.'],['404 Not Found','',1,'Check the path.']]},
  {t:'choice',q:'A form sends a POST that creates an order. The reply never arrives. Why is a blind retry risky?',o:['The first one may have worked, so you could create the order twice','POST can only be sent once per day','The browser blocks a second POST','The server deletes the first order'],a:0,why:'You cannot tell a lost request from a lost reply. Many APIs accept an idempotency key, so a repeat of the same key counts once.'}
 ]},
 {id:'live',title:'Live Connections',blurb:'Polling, WebSockets and reconnects',goal:'Pick the right way to push live updates, and survive a dropped signal.',steps:[
  {t:'read',title:'HTTP only answers',body:`<p>In plain HTTP the browser asks and the server answers. The server cannot speak first. A card game needs the opposite: when a friend plays a card, your phone should know right away.</p><p>The simple fix is <b>polling</b>, asking again every few seconds. It works, but most of the answers are nothing new.</p>`},
  {t:'tune',title:'The cost of polling',intro:'Four players each poll the server for a two hour game night.',controls:[{id:'s',label:'Seconds between polls',type:'pick',opts:[['1',1],['2',2],['5',5],['15',15],['30',30]],value:1}],calc:v=>{const n=4*7200/v.s;return{main:n.toLocaleString('en-US')+' requests',label:`Average wait to see a move: ${(v.s/2).toLocaleString('en-US')} s`,bar:n/28800,tone:n>10000?'bad':'',n}},tasks:[{q:'Keep the whole night under 10,000 requests, with an average wait of 3 seconds or less.',ok:(v,r)=>r.n<10000&&v.s/2<=3,hint:'The average wait is half the time between polls.'},{q:'Now get under 2,000 requests, and notice the wait.',ok:(v,r)=>r.n<2000,hint:'Poll less often.'}],why:'Polling trades speed for traffic. A live connection avoids the trade.'},
  {t:'read',title:'WebSockets',body:`<p>A <b>WebSocket</b> starts as an HTTP request that asks to upgrade. The server answers <b>101 Switching Protocols</b>, and the connection stays open. Now either side can send at any time.</p><p>Addresses start with <code>wss://</code>, the encrypted version.</p>`,ex:`GET /rooms/ABCD/socket
Upgrade: websocket

HTTP/1.1 [[101 Switching Protocols]]`},
  {t:'order',q:'Order a move in a live card game.',items:['Each phone opens a WebSocket to the room','Your phone sends: play the 7','The server checks that the move is legal','The server sends the new table to all four phones','Every screen redraws'],why:'The server is the referee. Phones send wishes, and the server sends the truth.'},
  {t:'read',title:'One room, one place',body:`<p>Normal Workers do not share memory, so two players could reach two different copies. A Cloudflare <b>Durable Object</b> gives each room exactly one home. Every player in the room connects to the same object, which holds the game and its WebSockets.</p>`},
  {t:'choice',q:'Why should the server, and not the phone, decide whether a move is legal?',o:['A changed or buggy phone app could send anything','Phones cannot do math','WebSockets only carry text','It saves battery'],a:0,why:'Never trust the client. The same goes for hidden cards: send each phone only what that player may see.'},
  {t:'read',title:'Connections drop',body:`<p>Phones lock, elevators block signals, and Wi-Fi hands over to cellular. A closed WebSocket reports a code: <b>1000</b> means a normal close, and <b>1006</b> means the line dropped with no goodbye.</p><p>Reconnect with growing waits, then ask for the full current state, since you may have missed messages.</p>`},
  {t:'choice',q:'A phone reconnects after 30 seconds without signal. What should the server send first?',o:['The full current state of the game','Only the next move','Nothing until someone plays','The app’s source code'],a:0,why:'Missed updates are gone. A full snapshot puts the phone back in step.'},
  {t:'rapid',q:'Plain request or live connection?',buckets:['Plain request','WebSocket'],cards:[['Load a list of recipes','',0,'Ask once, answer once.'],['Multiplayer card table','',1,'Both sides talk at any moment.'],['Save a workout','',0,'One POST does it.'],['Group chat','',1,'New messages arrive without asking.'],['Check tomorrow’s weather','',0,'It changes slowly, so one request is fine.'],['Shared whiteboard','',1,'Every stroke goes to everyone right away.']]}
 ]},
 {id:'login',title:'Staying Logged In',blurb:'Cookies, tokens and safe storage',goal:'Explain how a site remembers you, and set up a cookie that is hard to steal.',steps:[
  {t:'read',title:'HTTP forgets you',body:`<p>Every request stands alone. After you log in, the next request looks like a stranger’s. So the server hands you a secret, and your browser shows it each time.</p><p>That secret is usually a <b>session cookie</b>: a long random ID the server looks up to find who you are.</p>`},
  {t:'order',q:'Order a login with a session cookie.',items:['You send your email and password over HTTPS','The server checks the password against a stored hash','The server creates a session and sends Set-Cookie','The browser saves the cookie','Every later request carries the cookie'],why:'The password crosses the wire once. After that, the cookie speaks for you.'},
  {t:'explore',title:'Read a Set-Cookie header',intro:'Each flag closes one door to thieves. Tap each part.',code:[['Set-Cookie: '],['session=9f3c...','val'],['; '],['HttpOnly','http'],['; '],['Secure','sec'],['; '],['SameSite=Lax','same'],['; '],['Max-Age=604800','age']],tips:{val:['Name and value','A long random ID. It should mean nothing by itself.'],http:['HttpOnly','Page scripts cannot read it, so an injected script cannot copy it.'],sec:['Secure','Only sent over HTTPS.'],same:['SameSite','Lax keeps it off most requests that start on other sites, which blocks a trick called CSRF.'],age:['Max-Age','Seconds until it expires. 604800 is one week.']}},
  {t:'config',title:'Lock the cookie',intro:'Set up a session cookie, then run the tests.',opts:[{id:'h',label:'HttpOnly',type:'toggle',value:false},{id:'s',label:'Secure',type:'toggle',value:false},{id:'m',label:'SameSite',type:'pick',choices:['None','Lax'],value:'None'},{id:'a',label:'Expires after',type:'pick',choices:['1 minute','1 week','10 years'],value:'10 years'}],tests:[{label:'An injected script cannot read the cookie',ok:v=>v.h,fail:'Without HttpOnly, document.cookie shows it to any script.'},{label:'It never travels over plain HTTP',ok:v=>v.s,fail:'Secure keeps it on HTTPS only.'},{label:'Forms on other sites cannot use your login',ok:v=>v.m==='Lax',fail:'SameSite=None sends the cookie along from any site.'},{label:'You stay logged in for days, and a lost phone does not stay in for years',ok:v=>v.a==='1 week',fail:'Pick a middle ground between constant logins and forever.'}],why:'HttpOnly, Secure, SameSite and a sane lifetime. Those four settings cover most cookie theft.'},
  {t:'read',title:'Tokens',body:`<p>APIs often use a <b>token</b> in a header: <code>Authorization: Bearer ...</code>. Whoever holds it gets in, so treat it like a key.</p><p>A <b>JWT</b> is a token with readable data inside and a signature on the end. Anyone can read it. The signature only proves that nobody changed it.</p>`},
  {t:'choice',q:'What does the signature on a JWT protect against?',o:['Someone changing the contents','Someone reading the contents','The token being stolen','The server going down'],a:0,why:'A JWT is signed, and its contents are not hidden. Never put secrets inside one.'},
  {t:'read',title:'Sign in with Google',body:`<p><b>OAuth</b> lets a site use another account without seeing its password. The site sends you to Google, you say yes there, and Google sends you back with a short code. The site’s server trades that code for tokens.</p>`},
  {t:'choice',q:'You tap Sign in with Google on a new site. What does the site learn?',o:['Only what you approved, such as your name and email','Your Google password','Everything in your Gmail','Your saved credit cards'],a:0,why:'The password stays with Google. Read the approval screen, since it lists what the site gets.'},
  {t:'multi',q:'Which are safe ways to handle logins in your own apps?',o:['Store password hashes, never the passwords','Use long random session IDs','Put the admin key in app.js','Send everything over HTTPS','Use a login service in place of your own','Email people their old password'],a:[0,1,3,4],why:'Anything in app.js is public. A site that can email your old password is storing it in a readable form.'}
 ]}
]},

{id:'final',tag:'Unit 7',title:'Final Trail',sub:'Trace it, then survive the night',lessons:[
 {id:'trace',title:'Trace the Trip',blurb:'Every layer in one page load',goal:'Order every step of a page load and debug failures fast.',steps:[
  {t:'order',q:'Order everything that happens when you open podcast.lpworx.com.',items:['The resolver looks up the name and returns Cloudflare’s IP','The browser connects and checks the TLS certificate','The browser sends GET / with the Host header','Cloudflare checks its edge cache, then asks GitHub Pages on a miss','A 200 response with HTML comes back','The page runs and calls a Worker, which the browser CORS checks'],why:'Name, then trust, then request, then caches, then response, then the page’s own calls.'},
  {t:'read',title:'Browser DNS errors',body:`<p>Chrome’s <code>DNS_PROBE_FINISHED_NXDOMAIN</code> means the resolver answered with <b>NXDOMAIN</b>: no such name exists in DNS.</p>`},
  {t:'choice',q:'Browser error: DNS_PROBE_FINISHED_NXDOMAIN on a brand new subdomain.',o:['The name does not exist in DNS yet. Check the record','The certificate expired','Cloudflare returned a 502','CORS blocked it'],a:0,why:'NXDOMAIN means no such name. The record is missing, misspelled or not saved.'},
  {t:'read',title:'Resolvers remember no, too',body:`<p>When a name does not exist, resolvers cache that answer too, for a time set in the domain’s settings. A new record can look missing to anyone whose resolver asked moments before you created it.</p>`},
  {t:'choice',q:'The new subdomain works for you, but a friend still gets an error an hour later.',o:['Their resolver cached the earlier no such name answer and is waiting out the timer','Their phone is too old','Your Worker is down','GitHub blocked them'],a:0,why:'Resolvers cache negative answers too. Different resolvers expire at different times, so people see changes at different moments.'},
  {t:'choice',q:'The page loads but the eBay data is empty, and the console mentions CORS.',o:['Add Access-Control-Allow-Origin to the Worker’s response','Lower the TTL','Buy a new domain','Change the status to 200 in the page'],a:0,why:'The call worked, but the browser hid the reply. The Worker response needs the header naming your origin.'},
  {t:'choice',q:'You pushed a fix and bumped the service worker cache, but your phone still shows the old app.js.',o:['Cloudflare’s edge copy is probably still old. Purge it, then reload','DNS is broken','The certificate is wrong','HTTP needs a new method'],a:0,why:'Fixing the closest cache is not enough if the next layer still holds the old file. Work through every layer in the path.'}
 ]},
 {id:'boss',boss:true,badge:'boss',win:'You survived the night',lose:'The night won',title:'Outage Night',blurb:'Three hearts, five incidents',goal:'Diagnose five real outages before you lose all three hearts.',steps:[
  {t:'read',title:'Saturday, 11 PM',body:`<p>Things are breaking one after another. You have <b>three hearts</b>, and every wrong call costs one.</p><p>Run the commands and read the evidence before you answer. Five incidents stand between you and sleep.</p>`},
  {t:'term',title:'Incident 1 of 5',intro:'A friend says tichu.lpworx.com will not load. Investigate.',cmds:[{c:'dig tichu.lpworx.com',out:`;; ->>HEADER<<- opcode: QUERY, status: [[NXDOMAIN]]
;; QUESTION SECTION:
;tichu.lpworx.com.     IN  A

;; AUTHORITY SECTION:
lpworx.com.  1800  IN  SOA  ada.ns.cloudflare.com. ...`},{c:'list dns records',out:`TYPE   NAME     CONTENT
A      @        185.199.108.153
CNAME  www      lpworx.github.io
CNAME  [[tcihu]]    tichu-game.pages.dev
CNAME  podcast  lpworx.github.io`}],need:[0,1],q:'What broke?',o:['The record is named tcihu, so tichu has no record','The certificate expired','Cloudflare Pages is down','The TTL is too long'],a:0,why:'NXDOMAIN plus a typo in the record list. Rename the record to tichu and the name resolves.'},
  {t:'term',title:'Incident 2 of 5',intro:'You switched Cloudflare’s SSL/TLS mode to Flexible. Now every page says ERR_TOO_MANY_REDIRECTS.',cmds:[{c:'curl -IL https://lpworx.com',out:`HTTP/2 301
location: https://lpworx.com/
server: cloudflare

HTTP/2 301
location: https://lpworx.com/
server: cloudflare

[[curl: (47) Maximum (50) redirects followed]]`},{c:'show ssl mode',out:`SSL/TLS encryption mode: [[Flexible]]
  Browser to Cloudflare  : HTTPS
  Cloudflare to origin   : [[HTTP]]
Origin: GitHub Pages, Enforce HTTPS on`}],need:[0,1],q:'Why does it loop?',o:['Cloudflare asks GitHub over plain HTTP, and GitHub redirects to HTTPS, forever','The DNS TTL is too low','The certificate is a wildcard','The service worker is stale'],a:0,why:'Each HTTP request from Cloudflare gets a redirect to HTTPS, which Cloudflare turns into another HTTP request.'},
  {t:'choice',q:'Cloudflare is on Flexible and GitHub enforces HTTPS, so pages loop. What stops it?',o:['Set the SSL/TLS mode to Full (strict)','Turn off HTTPS on your phone','Delete the A record','Lower the TTL to 60'],a:0,why:'Full (strict) makes Cloudflare talk HTTPS to GitHub and check its certificate. GitHub sees HTTPS and stops redirecting.'},
  {t:'spot',q:'Incident 3 of 5. The eBay page is blank. Console: blocked by CORS policy, no Access-Control-Allow-Origin header. Tap the line to change.',lines:['export default {','  async fetch(request) {','    const items = await getEbayItems();','    return new Response(JSON.stringify(items), {','      headers: { "Content-Type": "application/json" }','    });','  }','};'],bad:4,hint:'The browser wants a header that this Worker never sends.',why:'Add Access-Control-Allow-Origin: https://lpworx.com to these headers, and answer OPTIONS preflights too.'},
  {t:'term',title:'Incident 4 of 5',intro:'You pushed an everaccrue fix two hours ago. Last week you added a Cloudflare cache rule with a one day edge TTL. Visitors still get the old app.js.',cmds:[{c:'curl -I https://lpworx.com/everaccrue/app.js',out:`HTTP/2 200
cache-control: max-age=600
[[cf-cache-status: HIT]]
[[age: 7140]]
server: cloudflare`}],need:[0],q:'Why is the old file still served?',o:['The edge rule keeps copies for a day. Purge it, or version the file name','GitHub never deployed','DNS still points to the old server','The browser is offline'],a:0,why:'age: 7140 means Cloudflare’s copy is about two hours old, from before your push, and your rule says keep it a day.'},
  {t:'term',title:'Incident 5 of 5',intro:'Your phone cannot reach Ollama on the Latitude over Tailscale.',host:'luke@phone',cmds:[{c:'tailscale status',out:`100.101.102.103  latitude  luke@  linux  [[offline, last seen 3h ago]]
100.88.12.4      phone     luke@  iOS    -`},{c:'ping latitude',out:`PING latitude (100.101.102.103): 56 data bytes
Request timeout for icmp_seq 0
Request timeout for icmp_seq 1
Request timeout for icmp_seq 2`}],need:[0,1],q:'What is the most likely fix?',o:['Wake the Latitude and stop it from sleeping when the lid closes','Port forward 11434 on the router','Lower the DNS TTL','Renew the TLS certificate'],a:0,why:'Offline in tailscale status means the machine is not connected at all. A laptop server should ignore the lid and never sleep.'}
 ]}
]}

]});
