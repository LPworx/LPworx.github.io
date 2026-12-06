/* everaccrue course content.
   Example addresses use the documentation ranges 192.0.2.x, 198.51.100.x and 203.0.113.x.
   Step types: read, explore, choice, multi, input, order, match, rapid, blank, spot, term, sim. */
(window.COURSES=window.COURSES||[]).push({id:'net',title:'Networking',badge:'c_net',units:[

{id:'addr',tag:'Unit 1',title:'Addresses',sub:'Every device gets a number',lessons:[
 {id:'ip',title:'Every Device Has a Number',blurb:'IP addresses and packets',goal:'Read an IP address and route a packet hop by hop.',steps:[
  {t:'read',title:'Numbers, not names',body:`<p>Every device online has an <b>IP address</b>. The common kind, IPv4, is four numbers from 0 to 255 separated by dots, like <code>203.0.113.7</code>.</p><p>Data never travels as one big blob. It is cut into small <b>packets</b>, and every packet carries the address it is going to.</p>`},
  {t:'multi',q:'Which of these are valid IPv4 addresses?',o:['10.0.0.1','256.1.1.1','8.8.8.8','1.2.3','172.16.4.200','lpworx.com'],a:[0,2,4],why:'Each valid one has four numbers, all from 0 to 255. 256 is too big, 1.2.3 is one number short, and a name is not an address.'},
  {t:'read',title:'Routers pass it along',body:`<p>A <b>router</b> reads a packet’s destination and sends it one step closer. No router knows the whole trip. Each one only knows the <b>next hop</b>.</p><p>Every router keeps a <b>routing table</b>: address ranges and where to send each one. Next, you are the router.</p>`},
  {t:'sim',k:'route'},
  {t:'choice',q:'A download is split into 2,000 packets. Packet 731 gets lost on bad Wi-Fi. What happens?',o:['Your device asks for packet 731 again','The whole download starts over','The file saves with a hole in it','The router rebuilds it from memory'],a:0,why:'TCP numbers every packet. The receiver notices the gap and asks for that one again, so a flaky connection gets slower but the file stays intact.'},
  {t:'choice',q:'IPv4 has about 4.3 billion addresses. Why does IPv6 exist?',o:['There are more devices than IPv4 addresses','IPv4 is too slow for video','HTTPS requires IPv6','IPv4 only works in the US'],a:0,why:'IPv6 addresses are 128 bits long, like <code>2001:db8::7</code>. That supply will not run out.'}
 ]},
 {id:'ports',title:'Doors on the Building',blurb:'Ports and localhost',goal:'Know which door a service listens on, and what localhost really means.',steps:[
  {t:'read',title:'One address, many doors',body:`<p>An IP address finds the machine. A <b>port</b> finds the program on it. Ports run from 0 to 65535.</p><p>Picture the IP as an apartment building and the port as the door. <code>203.0.113.7:443</code> means building 203.0.113.7, door 443.</p>`},
  {t:'match',q:'Match each port to the service that usually uses it.',pairs:[['443','HTTPS websites'],['80','Plain HTTP'],['22','SSH remote login'],['53','DNS lookups'],['11434','Ollama local AI']],why:'These are defaults. A program can listen on any free port, which is why you see things like :5173 and :8080.'},
  {t:'input',q:'You open https://lpworx.com with no port in the address. Which port does the browser use?',accept:['443'],num:true,ph:'Port number',hint:'The S in https stands for secure, and secure web traffic has its own door.',why:'HTTPS defaults to 443 and plain http:// defaults to 80, so browsers hide them.'},
  {t:'read',title:'There is no place like 127.0.0.1',body:`<p><b>localhost</b> always means the device you are on. It points to <code>127.0.0.1</code>.</p><p>When a dev server prints <code>http://localhost:5173</code>, the app runs on your own machine behind door 5173. No other device can open that address.</p>`},
  {t:'choice',q:'You start this container on the Latitude. How do you open it in a browser on that same machine?',code:'docker run -p 8080:80 nginx',o:['http://localhost:8080','http://localhost:80','http://nginx:8080','https://8080.localhost'],a:0,why:'The left number is the host port and the right number is the port inside the container. Traffic to 8080 on the Latitude is passed through to 80 inside.'},
  {t:'choice',q:'You text a friend http://localhost:3000 from your laptop. What do they see?',o:['Their own device’s port 3000, which probably has nothing','Your app, running on your laptop','A certificate warning','Your router’s login page'],a:0,why:'localhost always means the device doing the asking, so the request never leaves their phone.'},
  {t:'choice',q:'A server log says listening on 0.0.0.0:3000. What does 0.0.0.0 mean here?',o:['Every network address on this machine, so other devices can reach it','Nowhere, the server is off','Only localhost','A broken address'],a:0,why:'Binding to 0.0.0.0 listens on all interfaces. Binding to 127.0.0.1 keeps the app private to that one machine.'}
 ]}
]},

{id:'dns',tag:'Unit 2',title:'Names',sub:'How DNS turns lpworx.com into an address',badge:'dns',lessons:[
 {id:'phonebook',title:'The Phone Book',blurb:'What DNS actually does',goal:'Follow a DNS lookup from your phone to the source of truth.',steps:[
  {t:'read',title:'Names for people, numbers for machines',body:`<p>You type <b>lpworx.com</b>, but your phone can only connect to a number. <b>DNS</b> is the phone book that turns names into IP addresses.</p><p>Every page load starts with this lookup, and it usually finishes in a few milliseconds.</p>`},
  {t:'choice',q:'What job does DNS do?',o:['Encrypts your traffic','Turns a domain name into an IP address','Stores the files for a website','Blocks malicious sites'],a:1,why:'DNS answers one question: what is the address for this name? Hosting, encryption and blocking are separate jobs.'},
  {t:'sim',k:'dns'},
  {t:'order',q:'Put the lookup in order, first to last.',items:['Your device asks its resolver','The resolver asks a root server','The root points to the .com servers','The .com servers point to the domain’s nameserver','The nameserver gives back the IP address'],why:'Each server only knows who to ask next, until the nameserver for the domain gives the real answer.'},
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
  {t:'match',q:'Match each record type to its job.',pairs:[['A','Name to an IPv4 address'],['AAAA','Name to an IPv6 address'],['CNAME','Alias of another name'],['MX','Where the domain’s email goes'],['TXT','Free text, like ownership proofs'],['NS','Which nameservers hold the records']],why:'A and AAAA give addresses, CNAME points at a name, MX handles mail, TXT carries notes and proofs, and NS says who is in charge.'},
  {t:'sim',k:'panel'},
  {t:'term',intro:'Look up the record you just built. In this example the record is DNS only, not proxied.',cmds:[{c:'dig podcast.lpworx.com',out:`;; ANSWER SECTION:
podcast.lpworx.com.  300   IN  [[CNAME]]  lpworx.github.io.
lpworx.github.io.    3600  IN  A      185.199.108.153
lpworx.github.io.    3600  IN  A      185.199.109.153
lpworx.github.io.    3600  IN  A      185.199.110.153
lpworx.github.io.    3600  IN  A      185.199.111.153`}],need:[0],q:'How did the resolver get from podcast.lpworx.com to an IP?',o:['It followed the CNAME to lpworx.github.io, then fetched that name’s A records','It read a TXT record','GitHub sent the IP separately','CNAME records hold IPs directly'],a:0,why:'A CNAME is a pointer. The resolver chases it, and GitHub’s four A records give the real addresses.'},
  {t:'choice',q:'A Cloudflare record is Proxied, with the orange cloud. What IP do visitors get when they look it up?',o:['Cloudflare’s IPs','Your origin server’s real IP','No IP at all','Always 127.0.0.1'],a:0,why:'Proxied means traffic goes through Cloudflare first. That hides the origin and lets Cloudflare cache, filter and speed things up.'},
  {t:'choice',q:'DNS rules say the bare domain, @, cannot be a CNAME. Cloudflare lets you add one anyway. How?',o:['CNAME flattening: Cloudflare looks up the target and answers with plain A records','It ignores the rule and hopes for the best','It turns the record into TXT','It redirects every visitor'],a:0,why:'Visitors only ever see A records for lpworx.com. Cloudflare does the chasing behind the scenes.'},
  {t:'choice',q:'When you moved lpworx.com onto Cloudflare, what did you change at your registrar?',o:['The nameservers, so the NS records point at Cloudflare','The A record, to 1.1.1.1','A TXT record','Nothing at all'],a:0,why:'NS records say who holds the truth for a domain. Pointing them at Cloudflare hands the whole zone to Cloudflare’s dashboard.'}
 ]},
 {id:'ttl',title:'TTL and Waiting',blurb:'Why DNS changes take time',goal:'Plan a DNS change so the world sees it quickly.',steps:[
  {t:'read',title:'Every answer has a shelf life',body:`<p>Each record carries a <b>TTL</b>, short for time to live: how many seconds a resolver may reuse the answer before asking again.</p><p>Long TTL means fewer lookups and faster pages. Short TTL means changes show up sooner. That trade is the whole game.</p>`},
  {t:'sim',k:'ttl'},
  {t:'input',q:'A record has TTL 86400. How many hours is that?',accept:['24','24h','24hours','24hrs'],num:true,ph:'Hours',hint:'3600 seconds make one hour.',why:'86400 divided by 3600 is 24. A one day TTL suits records that almost never change, like NS.'},
  {t:'choice',q:'You will move a site to a new host on Saturday. What should you do on Friday?',o:['Lower the TTL to a few minutes','Raise the TTL to one day','Delete the record','Nothing, TTL does not matter'],a:0,why:'Lower it ahead of time so cached copies expire fast. After the move is stable, raise it again.'},
  {t:'choice',q:'A record has TTL 3600. You change its IP. What is the longest anyone might still get the old IP?',o:['About 1 hour','About 1 minute','About 1 day','Forever'],a:0,why:'3600 seconds is one hour. A resolver that cached the answer just before your change keeps it until the timer runs out.'},
  {t:'choice',q:'Proxied records in Cloudflare show TTL as Auto. How long is Auto?',o:['300 seconds','1 second','1 day','Forever'],a:0,why:'Proxied records use a five minute TTL. The answers are Cloudflare’s own IPs, so they rarely change anyway.'}
 ]}
]},

{id:'http',tag:'Unit 3',title:'Conversations',sub:'HTTP, status codes and headers',lessons:[
 {id:'reqres',title:'Ask and Receive',blurb:'URLs, requests and responses',goal:'Take a URL apart and build a request by hand.',steps:[
  {t:'explore',title:'Take a URL apart',intro:'Every web address packs several answers into one line. Tap each part.',code:[['https','scheme'],['://'],['podcast.lpworx.com','host'],[':443','port'],['/feeds/news.xml','path'],['?v=2','query'],['#top','frag']],tips:{scheme:['Scheme','How to talk. https means HTTP inside an encrypted TLS tunnel.'],host:['Host','Which server. This is the part DNS turns into an IP.'],port:['Port','Which door. Browsers hide :443 because it is the https default.'],path:['Path','Which thing on that server, much like a file path.'],query:['Query','Extra settings for the server. Changing it makes caches treat the URL as new.'],frag:['Fragment','A spot on the page. The browser keeps it and never sends it to the server.']}},
  {t:'read',title:'A page load is a conversation',body:`<p>Your browser sends a <b>request</b>. The server sends back a <b>response</b>. That is HTTP.</p><pre class="code"><span class="k">GET</span> /podcast/ HTTP/1.1
Host: lpworx.com
Accept: text/html

HTTP/1.1 <span class="g">200 OK</span>
Content-Type: text/html

&lt;html&gt;...</pre><p>The request has a <b>method</b>, a <b>path</b> and <b>headers</b>. The response has a <b>status</b>, headers and a <b>body</b>.</p>`},
  {t:'sim',k:'poke'},
  {t:'order',q:'Build this POST request in the order it is sent.',items:['POST /api/workouts HTTP/1.1','Host: grind.lpworx.com and other headers','One empty line','The body: {"miles": 3}'],why:'Request line, headers, a blank line, then the body. The blank line is how the server knows the headers are over.'},
  {t:'multi',q:'Which methods should only read and never change anything?',o:['GET','POST','HEAD','DELETE','OPTIONS','PUT'],a:[0,2,4],why:'GET, HEAD and OPTIONS are the safe methods. POST, PUT and DELETE change things on the server.'}
 ]},
 {id:'status',title:'Status Quick Draw',blurb:'Read the numbers fast',goal:'Sort any status code into its family in under six seconds.',steps:[
  {t:'read',title:'Three digits tell the story',body:`<p>The first digit of a status code is its family:</p><p><b>2xx</b> worked. <b>3xx</b> look somewhere else. <b>4xx</b> the request has a problem. <b>5xx</b> the server has a problem.</p><p>Next is a speed round. Answers inside the timer earn bonus XP.</p>`},
  {t:'rapid',timed:true,sec:6,q:'Sort each status code.',buckets:['2xx Worked','3xx Go elsewhere','4xx Bad request','5xx Server broke'],cards:[['200 OK','Here is the page',0,'Success. The normal good answer.'],['404 Not Found','Nothing at that path',2,'The server exists, but that path does not.'],['301 Moved Permanently','Use the new address',1,'A permanent redirect. Browsers remember it.'],['500 Internal Server Error','The server crashed on this',3,'The server hit an error it could not handle.'],['403 Forbidden','You may not see this',2,'The server understood and refused.'],['304 Not Modified','Your saved copy is still good',1,'A 3xx that says reuse your cache.'],['502 Bad Gateway','A server behind it failed',3,'A proxy like Cloudflare got a bad answer from the server behind it.'],['201 Created','New thing saved',0,'Success, and something new now exists.'],['429 Too Many Requests','Slow down',2,'Rate limiting. The caller sent too much too fast.'],['503 Service Unavailable','Down for now',3,'The server cannot take requests right now.']]},
  {t:'choice',q:'Your site shows a 502 page from Cloudflare. Where is the likely problem?',o:['Behind Cloudflare, at the origin or Worker it talks to','In your browser','In your DNS TTL','Your phone has no signal'],a:0,why:'502 means Cloudflare reached for the server behind it and got a bad or empty answer. Look at the origin, not the visitor.'},
  {t:'choice',q:'Your Worker calls the eBay API and gets 401 Unauthorized. What is the likely cause?',o:['The access token is missing or expired','Your account is banned for good','eBay’s servers crashed','The URL moved'],a:0,why:'401 means the server does not know who you are. eBay tokens expire, so a Worker should fetch a fresh one. 403 would mean it knows you and still refuses.'},
  {t:'choice',q:'A response says 304 Not Modified. What happens next?',o:['The browser uses the copy it already saved','The page is deleted','You must log in again','The server crashed'],a:0,why:'304 is a cheap yes: your copy is still current, so no body is sent at all.'}
 ]},
 {id:'devtools',title:'Read the Network Tab',blurb:'Headers and DevTools',goal:'Find a broken request in DevTools and read its headers.',steps:[
  {t:'read',title:'Labels on the box',body:`<p>Requests and responses carry <b>headers</b>: short labels about the message. They never show on the page, but they shape everything about it.</p><p>Browsers show them in DevTools, in the <b>Network</b> tab. On a laptop press F12, or right click the page and choose Inspect.</p>`},
  {t:'match',q:'Match each header to what it tells you.',pairs:[['Content-Type','What kind of data the body is'],['Location','Where a redirect points'],['Cache-Control','How long copies may be kept'],['Authorization','Proof of who is calling'],['User-Agent','Which browser or app is asking']],why:'Those five cover most of what you will read in the Network tab.'},
  {t:'sim',k:'nettab'},
  {t:'spot',q:'This response makes the browser download your page as a file. Tap the line to blame.',lines:['HTTP/2 200','content-type: application/octet-stream','cache-control: max-age=600','server: GitHub.com'],bad:1,hint:'The status is fine. Look at what the server says the body is.',why:'application/octet-stream means raw bytes, so browsers save it. A page needs text/html.'},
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
  {t:'order',q:'Order the handshake that happens before any page data moves.',items:['Browser says hello and lists the encryption it supports','Server answers and sends its certificate','Browser checks the certificate is valid and matches the name','Both sides agree on a shared secret key','Encrypted HTTP traffic begins'],why:'Trust first, keys second, data last. If the certificate check fails you get the scary warning page.'},
  {t:'choice',q:'A certificate proves which of these?',o:['The server really is the domain you typed','The site is free of bugs','The owner is a good person','The page will load quickly'],a:0,why:'It proves the server owns the name and lets the two sides encrypt. It says nothing about the site being good.'},
  {t:'choice',q:'Which certificate would a browser accept for podcast.lpworx.com today?',o:['<span class="cert"><b>lpworx.com</b><small>Let’s Encrypt · valid 61 more days</small></span>','<span class="cert"><b>*.lpworx.com</b><small>Let’s Encrypt · valid 44 more days</small></span>','<span class="cert"><b>*.lpworx.com</b><small>Let’s Encrypt · expired 3 days ago</small></span>','<span class="cert"><b>podcast.lpworx.net</b><small>Let’s Encrypt · valid 80 more days</small></span>'],a:1,hint:'Check two things: does the name match, and is it still in date?',why:'It must name the host and be in date. The wildcard covers podcast.lpworx.com, and only one wildcard is still valid.'},
  {t:'choice',q:'A certificate for *.lpworx.com does NOT cover which name?',o:['lpworx.com','podcast.lpworx.com','cfp.lpworx.com','werewolf.lpworx.com'],a:0,why:'A wildcard covers exactly one label in the star’s place. The bare domain needs its own entry, which is why certificates usually list both.'},
  {t:'choice',q:'You just added a custom domain on GitHub Pages and the browser says Not secure. Most likely cause?',o:['The certificate for the new domain is not issued yet','Your files are too big','The TTL is too long','Your resolver is broken'],a:0,why:'GitHub issues the certificate after it sees your DNS pointing correctly. It can take a while, then the Enforce HTTPS box becomes available.'}
 ]},
 {id:'cache',title:'Why Is It Stale?',blurb:'Caches, CDNs, service workers',goal:'Get a fresh file through every cache between you and GitHub.',steps:[
  {t:'read',title:'Copies of copies',body:`<p>Between your phone and the real file there can be several saved copies: the <b>service worker cache</b> in your app, the browser cache, Cloudflare’s <b>edge cache</b>, and finally the origin on GitHub.</p><p>The closest copy answers first. That is great for speed and terrible right after you push a fix.</p>`},
  {t:'sim',k:'cache'},
  {t:'choice',q:'What does bumping the cache version in your service worker actually do?',o:['Makes the app treat its saved files as old, delete them and fetch fresh ones','Speeds up GitHub','Changes your DNS','Purges Cloudflare'],a:0,why:'The worker stores files under a named cache. A new name means the old cache is dropped and everything downloads again.'},
  {t:'choice',q:'You pushed an update. Cloudflare still serves the old app.js. What fixes the edge copy?',o:['Wait for it to expire, or purge it in Cloudflare','Reboot your phone','Change your IP address','Clear your phone’s history'],a:0,why:'That copy lives on Cloudflare’s servers. Only expiry or a purge replaces it.'},
  {t:'choice',q:'A response says Cache-Control: no-cache. What does that mean?',o:['Save it, but check with the server before every reuse','Never save it at all','Save it forever','Only Cloudflare may save it'],a:0,why:'no-store is the one that forbids saving. no-cache allows a copy but forces a check, often answered with a quick 304.'},
  {t:'choice',q:'GitHub Pages sends cache-control: max-age=600. What does that mean after a push?',o:['Browsers may keep the old file for up to 10 minutes','The file is deleted after 600 visits','GitHub waits 600 seconds to deploy','Nothing for visitors'],a:0,why:'max-age is in seconds. 600 seconds is ten minutes of possible staleness for anyone who already has the file.'},
  {t:'choice',q:'You change the script tag to app.js?v=2. Why does that beat every cache?',o:['Caches treat a new URL as a brand new file','It compresses the file','It lowers the TTL','It switches off the service worker'],a:0,why:'Caches key on the full URL. A new query string has no saved copy anywhere, so it must be fetched fresh.'}
 ]},
 {id:'cors',title:'The Browser Bouncer',blurb:'CORS and your Workers',goal:'Fix a CORS error in a Worker, line by line.',steps:[
  {t:'read',title:'Who may read this response?',body:`<p>Your page on <b>lpworx.com</b> calls another origin, like an API. The browser checks: did that server say lpworx.com may read the answer?</p><p>The server says yes with a header, <code>Access-Control-Allow-Origin</code>. Without it, the browser hides the response from your script. This is <b>CORS</b>.</p>`},
  {t:'multi',q:'Which of these share an origin with https://lpworx.com?',o:['https://lpworx.com/cfp/','https://podcast.lpworx.com','http://lpworx.com','https://lpworx.com:8443','https://lpworx.com/everaccrue/?unit=2'],a:[0,4],why:'An origin is scheme plus host plus port. Paths and queries do not matter, but a different subdomain, http, or a new port makes a new origin.'},
  {t:'rapid',q:'Who does it, the browser or the server?',buckets:['Browser','Server'],cards:[['Blocks your script from reading the reply','Enforcing the rule',0,'The browser enforces CORS. The request often still reaches the server.'],['Sends Access-Control-Allow-Origin','Opting in to sharing',1,'The server grants permission with a response header.'],['Sends the OPTIONS preflight','Asking first',0,'The browser sends the preflight on its own before risky requests.'],['Adds the allowed origin to its response','Where the fix lives',1,'You fix CORS on the server or Worker, never in the page.']]},
  {t:'read',title:'The preflight',body:`<p>For anything beyond a simple request, like a JSON body or an <code>Authorization</code> header, the browser first sends an <b>OPTIONS</b> request. This <b>preflight</b> asks permission before the real call.</p><p>If your Worker does not answer it with the right headers, the real request never leaves the page.</p>`},
  {t:'blank',q:'Finish the Worker so the preflight gets a yes. Fill the blanks in order.',code:`if (request.method === "{0}") {
  return new Response(null, { headers: {
    "Access-Control-Allow-Origin": "{1}",
    "Access-Control-Allow-Methods": "GET, POST",
    "Access-Control-Allow-Headers": "{2}"
  }});
}`,blanks:[['OPTIONS','GET','PREFLIGHT','PATCH'],['https://lpworx.com','lpworx.github.io','localhost','*.com'],['Content-Type, Authorization','Host','Cache-Control','User-Agent']],hints:['Which method does the preflight use?','An origin includes the scheme, https://','Which request headers does your page send to the API?'],why:'Now the preflight gets a yes: the right origin, the allowed methods, and the headers your page sends.'},
  {t:'choice',q:'curl to your API works fine, but the page fails with a CORS error. Why?',o:['CORS is enforced by browsers, and curl is not a browser','curl uses a different DNS','The API blocks phones','curl skips TLS'],a:0,why:'The server answered both times. Only the browser refuses to hand the answer to your script.'},
  {t:'choice',q:'Why put a Cloudflare Worker in front of the eBay API?',o:['It keeps secret keys off the page and can add the CORS headers your page needs','It makes eBay free','It changes eBay’s DNS','It removes the need for HTTPS'],a:0,why:'Anything in page code is visible to visitors. A Worker holds the secret and answers your page with the right headers.'}
 ]}
]},

{id:'lab',tag:'Unit 5',title:'Home Lab',sub:'Reach the Latitude safely',badge:'lab',lessons:[
 {id:'nat',title:'Behind Your Router',blurb:'Private IPs and NAT',goal:'See why your home server is invisible from outside.',steps:[
  {t:'read',title:'Private addresses',body:`<p>Three ranges are reserved for home and office networks and never appear on the public internet:</p><p><code>10.x.x.x</code> · <code>172.16.x.x</code> to <code>172.31.x.x</code> · <code>192.168.x.x</code></p><p>Your laptop is probably something like <code>192.168.1.20</code>. Millions of other homes use that exact address too, and that is fine.</p>`},
  {t:'multi',q:'Which of these are private addresses?',o:['192.168.1.20','10.0.0.5','8.8.8.8','172.20.3.4','203.0.113.7','172.40.1.1'],a:[0,1,3],why:'10.x, 172.16 to 172.31, and 192.168 are private. 172.40 sits outside that block, and 8.8.8.8 is Google’s public DNS.'},
  {t:'read',title:'The router is a receptionist',body:`<p>Your ISP gives your home <b>one</b> public address. The router lets every device share it using <b>NAT</b>, network address translation.</p><p>Outgoing traffic gets the public address stamped on it. The router keeps a table so replies find their way back to the right device.</p>`},
  {t:'sim',k:'nat'},
  {t:'choice',q:'You forward port 22 on your router to the Latitude. Who can now try to log in?',o:['Anyone on the internet','Only your own devices','Only people on your Wi-Fi','Nobody until you restart'],a:0,why:'A forwarded port is open to the whole internet. Bots scan for open SSH within minutes, so this needs strong keys or a better approach.'},
  {t:'choice',q:'Your laptop shows the address 169.254.12.7 and nothing loads. What happened?',o:['It never got an address from the router, so it made one up','It is connected to a VPN','It has a public address','The DNS cache is full'],a:0,why:'169.254 is a self-assigned fallback. DHCP, the service that hands out addresses, did not answer. Reconnect, or restart the router.'}
 ]},
 {id:'tunnel',title:'Tunnels and Tailnets',blurb:'Tailscale, tunnels, reverse proxies',goal:'Pick the safe way in for each service on the Latitude.',steps:[
  {t:'read',title:'Three ways in',body:`<p>The Latitude sits behind NAT, so the internet cannot start a conversation with it. There are three common ways around that.</p><p><b>Port forwarding</b> opens a door on the router to everyone. <b>Tailscale</b> builds a private network of only your devices. <b>Cloudflare Tunnel</b> has the server dial out to Cloudflare, which then serves a public hostname.</p>`},
  {t:'match',q:'Match each tool to what it does.',pairs:[['Port forwarding','A router door open to the whole internet'],['Tailscale','A private network of only your devices'],['Cloudflare Tunnel','A public hostname, with the server dialing out'],['Reverse proxy','Sends each hostname to the right local port']],why:'Three ways in, plus the proxy that sorts traffic once it arrives.'},
  {t:'choice',q:'Your Tailscale devices have addresses like 100.101.102.103. What is special about them?',o:['They only work inside your tailnet','They are public internet addresses','They change every hour','They are IPv6'],a:0,why:'Tailscale uses the 100.64.0.0/10 range, which is not routed on the public internet. Only your signed-in devices can reach them.'},
  {t:'choice',q:'MagicDNS lets you type ssh luke@latitude. What is it doing?',o:['Giving each tailnet device a name that resolves to its 100.x address','Registering latitude.com for you','Opening port 22 to the world','Caching your SSH password'],a:0,why:'MagicDNS is a small DNS server inside your tailnet. It knows every device by name.'},
  {t:'read',title:'One door, many apps',body:`<p>A <b>reverse proxy</b> like Caddy, nginx or cloudflared reads each request’s <code>Host</code> header and forwards it to the right local port.</p><p>Next is an example setup: three apps on one machine, three hostnames, and no extra open ports. You are the proxy.</p>`},
  {t:'rapid',q:'Route each request by its Host header.',buckets:['Grind API :3000','Status page :3001','Photos :2283','No match, 404'],cards:[['grind.lpworx.com','GET /api/workouts',0,'Host grind maps to port 3000.'],['status.lpworx.com','GET /',1,'Host status maps to port 3001.'],['photos.lpworx.com','POST /api/upload',2,'Host photos maps to port 2283.'],['admin.lpworx.com','GET /',3,'No rule for admin, so the proxy refuses. Unlisted apps stay hidden.'],['grind.lpworx.com','POST /api/feed',0,'Same host, different path. Still port 3000.'],['status.lpworx.com','GET /api/heartbeat',1,'The path does not matter here. The host decides.']]},
  {t:'choice',q:'Why does Cloudflare Tunnel need no open ports on your router?',o:['cloudflared connects out to Cloudflare, and requests come back down that connection','It uses port 443 on the router','It switches NAT off','It needs a static IP'],a:0,why:'Outgoing connections are always allowed through NAT. The tunnel rides on one.'},
  {t:'choice',q:'You want Ollama on the Latitude reachable only from your own phone. Best pick?',o:['Tailscale','Port forward 11434','Cloudflare Tunnel with a public hostname','Post the IP in a README'],a:0,why:'Ollama has no login by default, so it should never face the public internet. Tailscale keeps it among your own devices.'}
 ]}
]},

{id:'final',tag:'Unit 6',title:'Final Trail',sub:'Trace it, then survive the night',lessons:[
 {id:'trace',title:'Trace the Trip',blurb:'Every layer in one page load',goal:'Order every step of a page load and debug failures fast.',steps:[
  {t:'order',q:'Order everything that happens when you open podcast.lpworx.com.',items:['The resolver looks up the name and returns Cloudflare’s IP','The browser connects and checks the TLS certificate','The browser sends GET / with the Host header','Cloudflare checks its edge cache, then asks GitHub Pages on a miss','A 200 response with HTML comes back','The page runs and calls a Worker, which the browser CORS checks'],why:'Name, then trust, then request, then caches, then response, then the page’s own calls.'},
  {t:'choice',q:'Browser error: DNS_PROBE_FINISHED_NXDOMAIN on a brand new subdomain.',o:['The name does not exist in DNS yet. Check the record','The certificate expired','Cloudflare returned a 502','CORS blocked it'],a:0,why:'NXDOMAIN means no such name. The record is missing, misspelled or not saved.'},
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
