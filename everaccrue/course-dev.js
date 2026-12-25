/* everaccrue course: Linux, Docker and Git. Shell steps run in the practice shell from shell.js. Outputs and IDs are examples. */
(window.COURSES=window.COURSES||[]).push({id:'dev',title:'Linux, Docker, Git',badge:'c_dev',units:[

{id:'dev-cli',tag:'Unit 1',title:'Command Line',sub:'Bash and PowerShell, side by side',lessons:[
 {id:'cli-nav',title:'Find Your Way',blurb:'pwd, ls, cd and paths',goal:'Move around a filesystem with only a keyboard.',steps:[
  {t:'read',title:'Talking to the computer in text',body:`<p>A <b>shell</b> reads a line you type, runs it, and prints the result. Linux and macOS use <b>bash</b> or zsh. Windows uses <b>PowerShell</b>.</p><p>Every line is a <b>command</b>, then <b>flags</b> that change how it behaves, then <b>arguments</b> that say what to act on.</p>`},
  {t:'explore',title:'Read a prompt',intro:'This is one line typed into bash on the Latitude. Tap each part.',code:[['luke@latitude','who'],[':'],['~/projects','where'],['$','dollar'],[' '],['ls','cmd'],[' '],['-la','flags'],[' '],['tichu-scorer','arg']],tips:{who:['User and host','You are logged in as luke on the machine named latitude.'],where:['Current folder','~ means your home folder, so this is /home/luke/projects.'],dollar:['Prompt','$ means a normal user. A # here means you are root, so be careful.'],cmd:['Command','ls lists files.'],flags:['Flags','-l is the long format, -a includes hidden files. Single letter flags can be combined.'],arg:['Argument','What to act on: the tichu-scorer folder.']}},
  {t:'read',title:'Four first commands',body:`<p>These four get you around any Linux machine.</p>`,ex:`pwd         print the folder you are in
ls          list what is here
cd NAME     change into a folder
cat FILE    print a file`},
  {t:'shell',title:'Your first shell',intro:'Type each command and press Enter. Stuck? Tap Hint.',fs:{home:{luke:{projects:{'tichu-scorer':{'index.html':'<h1>Tichu</h1>','app.js':'// scoring'},'everaccrue':{'index.html':'<h1>everaccrue</h1>'},'.draft-ideas.md':'- bracket maker v2'},notes:{'todo.txt':'buy filament\nfix podcast feed\nwalk the dog'},'.bashrc':'alias ll="ls -la"'}}},
   tasks:[{q:'Print the folder you are in.',hint:['pwd'],ok:s=>/^pwd\s*$/.test(s.last)},
    {q:'List what is in it.',hint:['ls'],ok:s=>/^ls\b/.test(s.last)&&s.cwd==='/home/luke'},
    {q:'Move into the projects folder.',hint:['cd projects'],ok:s=>s.cwd==='/home/luke/projects'},
    {q:'List the projects in long format, including hidden files.',hint:['ls -la'],ok:s=>/^ls\s+(-la|-al|-l\s+-a|-a\s+-l)\s*$/.test(s.last)},
    {q:'Go up one level, back to your home folder.',hint:['cd ..'],ok:s=>s.cwd==='/home/luke'},
    {q:'Print notes/todo.txt without moving into notes.',hint:['cat notes/todo.txt'],ok:s=>s.cwd==='/home/luke'&&/^cat\b.*todo\.txt/.test(s.last)&&/filament/.test(s.out)}],
   why:'pwd, ls, cd and cat get you around any Linux box, including the Latitude and a Pi.'},
  {t:'read',title:'Absolute and relative paths',body:`<p>An <b>absolute</b> path starts with <code>/</code>, from the root. A <b>relative</b> path starts from where you are, and <code>..</code> climbs one folder up.</p>`,ex:`/home/luke/notes/todo.txt   absolute
notes/todo.txt              relative, from /home/luke
../notes/todo.txt           up one, then down`},
  {t:'choice',q:'You are in /home/luke/projects. Which path points to /home/luke/notes/todo.txt?',o:['../notes/todo.txt','notes/todo.txt','/notes/todo.txt','~/projects/notes/todo.txt'],a:0,why:'.. climbs to /home/luke, then notes/todo.txt goes down from there.'},
  {t:'match',q:'Match each symbol to its meaning.',pairs:[['~','Your home folder'],['.','The folder you are in'],['..','The folder above'],['/','The root of the whole filesystem'],['Tab key','Finishes the name for you']],why:'Tab completion saves typing and prevents typos. Use it constantly.'}
 ]},
 {id:'cli-files',title:'Make, Move, Delete',blurb:'mkdir, cp, mv, rm',goal:'Create and rearrange files from the shell, safely.',steps:[
  {t:'read',title:'No trash can here',body:`<p><code>mkdir</code> makes folders, <code>touch</code> makes empty files, <code>cp</code> copies, and <code>mv</code> moves or renames.</p><p><code>rm</code> deletes for good. There is no trash to restore from, so read the line twice before you press Enter. A <b>wildcard</b> like <code>*.jpg</code> matches every name that ends in .jpg.</p>`},
  {t:'read',title:'Moving and copying',body:`<p>Five commands and one wildcard handle most file chores.</p>`,ex:`mkdir photos            make a folder
mv a.jpg photos/        move into a folder
mv old.txt new.txt      rename
cp a.png photos/        copy
rm b.pdf                delete for good
*.jpg                   every name ending in .jpg`},
  {t:'shell',title:'Clean up Downloads',intro:'Sort a messy Downloads folder by hand.',fs:{home:{luke:{Downloads:{'IMG_0101.jpg':'jpg','IMG_0102.jpg':'jpg','esp32-pinout.png':'png','manual.pdf':'pdf'}}}},
   tasks:[{q:'Make a folder named photos in your home folder.',hint:['mkdir photos'],ok:s=>s.isDir('/home/luke/photos')},
    {q:'Move both .jpg files from Downloads into photos, with one command.',hint:['mv Downloads/*.jpg photos/'],ok:s=>s.exists('/home/luke/photos/IMG_0101.jpg')&&s.exists('/home/luke/photos/IMG_0102.jpg')&&!s.exists('/home/luke/Downloads/IMG_0101.jpg')},
    {q:'Rename Downloads/esp32-pinout.png to pinout.png, in the same folder.',hint:['mv Downloads/esp32-pinout.png Downloads/pinout.png'],ok:s=>s.exists('/home/luke/Downloads/pinout.png')&&!s.exists('/home/luke/Downloads/esp32-pinout.png')},
    {q:'Copy pinout.png into photos too, keeping the original.',hint:['cp Downloads/pinout.png photos/'],ok:s=>s.exists('/home/luke/photos/pinout.png')&&s.exists('/home/luke/Downloads/pinout.png')},
    {q:'Delete manual.pdf for good.',hint:['rm Downloads/manual.pdf'],ok:s=>!s.exists('/home/luke/Downloads/manual.pdf')}],
   why:'mv doubles as rename, and wildcards turn ten commands into one.'},
  {t:'choice',q:'What does rm -rf ~/projects do?',o:['Deletes the whole projects folder instantly, with nothing to restore from','Moves it to the trash','Asks before each file','Renames it'],a:0,why:'-r means recursive and -f means do not ask. Keep backups and commits, and never let an agent run this unchecked.'},
  {t:'read',title:'Two shells, two styles',body:`<p>bash commands are short Unix names, like grep and chmod. PowerShell cmdlets are Verb-Noun pairs, like Get-ChildItem. Tools like apt belong to Linux.</p>`},
  {t:'rapid',q:'Bash or PowerShell?',buckets:['Bash','PowerShell'],cards:[['Get-ChildItem','',1,'Verb-Noun names are PowerShell cmdlets.'],['grep','',0,'A classic Unix text search tool.'],['Set-Location','',1,'PowerShell’s cd.'],['chmod','',0,'Unix permissions have no PowerShell twin.'],['Remove-Item','',1,'PowerShell’s rm.'],['apt install','',0,'The Debian and Ubuntu package manager.']]}
 ]},
 {id:'cli-pipes',title:'Pipes and Redirects',blurb:'Chain small tools together',goal:'Chain commands and save their output to files.',steps:[
  {t:'read',title:'Small tools, joined up',body:`<p>The <b>pipe</b> <code>|</code> sends one command’s output into the next. <code>&gt;</code> writes output to a file, replacing it. <code>&gt;&gt;</code> adds to the end.</p><p><code>grep</code> keeps matching lines, <code>wc -l</code> counts lines, and <code>head</code> and <code>tail</code> show the start or end.</p>`},
  {t:'match',q:'Match each operator or tool to its job.',pairs:[['|','Send output into the next command'],['>','Write output to a file, replacing it'],['>>','Add output to the end of a file'],['grep','Keep only lines that match'],['wc -l','Count lines']],why:'Five pieces that combine into thousands of one liners.'},
  {t:'read',title:'Building a pipeline',body:`<p>Each piece does one job, and the pipe and redirects connect them.</p>`,ex:`grep ERROR server.log              lines containing ERROR
grep ERROR server.log | wc -l      count those lines
grep ERROR server.log > errors.txt save them to a file
echo "note" >> errors.txt          add a line to the end
tail -n 2 server.log               the last two lines`},
  {t:'shell',title:'Dig through a log',intro:'Your Grind API wrote a log. Find the trouble. Example data.',fs:{home:{luke:{logs:{'server.log':'09:00 INFO  server started on :3000\n09:02 INFO  GET /api/workouts 200\n09:05 ERROR db timeout after 5000ms\n09:06 INFO  GET /api/feed 200\n09:09 ERROR db timeout after 5000ms\n09:12 WARN  slow query 1800ms\n09:15 ERROR token expired for ebay proxy\n09:20 INFO  GET / 200'}}}},
   tasks:[{q:'Show only the ERROR lines in logs/server.log.',hint:['grep ERROR logs/server.log'],ok:s=>/^grep\b/.test(s.last)&&/ERROR/.test(s.out)&&!/INFO/.test(s.out)&&!/\|/.test(s.last)},
    {q:'Count the ERROR lines by piping into wc -l.',hint:['grep ERROR logs/server.log | wc -l'],ok:s=>/\|/.test(s.last)&&s.out.trim()==='3'},
    {q:'Save the ERROR lines into a new file named errors.txt.',hint:['grep ERROR logs/server.log > errors.txt'],ok:s=>{const t=(s.read('/home/luke/errors.txt')||'').trim().split('\n');return t.length===3&&t.every(l=>/ERROR/.test(l))}},
    {q:'Append the line checked by luke to errors.txt without wiping it.',hint:['echo "checked by luke" >> errors.txt'],ok:s=>{const t=(s.read('/home/luke/errors.txt')||'').trim().split('\n');return t.length===4&&/checked by luke/.test(t[3])}},
    {q:'Show only the last 2 lines of the log.',hint:['tail -n 2 logs/server.log'],ok:s=>/^tail\b/.test(s.last)&&s.out.trim().split('\n').length===2}],
   why:'grep, pipes and redirects turn a wall of log text into answers.'},
  {t:'choice',q:'You run echo hi > notes.txt on a file that had 200 lines. What is left?',o:['One line: hi','201 lines','The same 200 lines','An error'],a:0,why:'A single > replaces the file. Use >> when you mean to add.'},
  {t:'read',title:'Following logs',body:`<p><code>tail</code> shows the end of a file. Add <code>-f</code>, for follow, and it keeps printing new lines as they arrive, until you press Ctrl+C.</p>`},
  {t:'choice',q:'Which command keeps showing new lines as a log grows?',o:['tail -f server.log','head server.log','cat --live server.log','grep -f server.log'],a:0,why:'-f means follow. Press Ctrl+C to stop watching.'}
 ]},
 {id:'cli-ps',title:'PowerShell Essentials',blurb:'Cmdlets, aliases and objects',goal:'Get around Windows in PowerShell and know how it differs from bash.',steps:[
  {t:'read',title:'Verbs and nouns',body:`<p>PowerShell commands, called <b>cmdlets</b>, are named <b>Verb-Noun</b>: <code>Get-ChildItem</code>, <code>Set-Location</code>, <code>Remove-Item</code>. Familiar <b>aliases</b> like <code>ls</code>, <code>cd</code> and <code>cat</code> map onto them, so bash habits mostly work.</p><p>The big difference: PowerShell pipes <b>objects</b> with properties, not plain text.</p>`},
  {t:'read',title:'PowerShell commands',body:`<p>Same jobs as bash, spelled as Verb-Noun.</p>`,ex:`Get-Location                          where am I?
Get-ChildItem                         list
Set-Location Downloads                move
New-Item -ItemType Directory -Name X  make a folder
Move-Item *.jpg Photos                move files
Get-Alias ls                          what ls really runs`},
  {t:'shell',mode:'ps',title:'PowerShell practice',intro:'Same moves, Windows style. Paths use backslashes, but forward slashes work too.',fs:{Users:{luke:{Downloads:{'CP210x_driver.zip':'zip','IMG_7781.jpg':'jpg','IMG_7782.jpg':'jpg'},Documents:{'budget.xlsx':'xlsx'}}}},
   tasks:[{q:'Show where you are, using the full cmdlet name.',hint:['Get-Location'],ok:s=>/^get-location\s*$/i.test(s.last)},
    {q:'List this folder with Get-ChildItem.',hint:['Get-ChildItem'],ok:s=>/^get-childitem\b/i.test(s.last)},
    {q:'Move into Downloads.',hint:['Set-Location Downloads'],ok:s=>s.cwd==='/Users/luke/Downloads'},
    {q:'Make a folder named Photos here with New-Item.',hint:['New-Item -ItemType Directory -Name Photos'],ok:s=>s.isDir('/Users/luke/Downloads/Photos')},
    {q:'Move both .jpg files into Photos.',hint:['Move-Item *.jpg Photos'],ok:s=>s.exists('/Users/luke/Downloads/Photos/IMG_7781.jpg')&&s.exists('/Users/luke/Downloads/Photos/IMG_7782.jpg')&&!s.exists('/Users/luke/Downloads/IMG_7781.jpg')},
    {q:'Find out which cmdlet the alias ls really runs.',hint:['Get-Alias ls'],ok:s=>/^get-alias\s+ls\s*$/i.test(s.last)}],
   why:'Verb-Noun cmdlets read like sentences, and Get-Alias decodes the shortcuts.'},
  {t:'match',q:'Match each cmdlet to its familiar alias.',pairs:[['Get-ChildItem','ls'],['Set-Location','cd'],['Get-Content','cat'],['Remove-Item','rm'],['Copy-Item','cp']],why:'The aliases exist so muscle memory from bash keeps working.'},
  {t:'read',title:'Objects in the pipeline',body:`<p>bash passes plain text between commands, so you cut columns by position. PowerShell passes <b>objects</b>, so later commands use properties by name, like CPU or Name.</p>`,ex:`Get-Process | Sort-Object CPU -Descending | Select-Object -First 3`},
  {t:'choice',q:'Get-Process | Sort-Object CPU -Descending | Select-Object -First 5. How can it sort by CPU without parsing text?',o:['PowerShell pipes objects with properties, not plain text','It reads the screen','CPU is always the first column','Sort-Object only knows CPU'],a:0,why:'Each process is an object with a CPU property, so any cmdlet down the pipe can use it by name.'},
  {t:'read',title:'Execution policy',body:`<p>Windows blocks PowerShell scripts by default. The <b>execution policy</b> controls this. RemoteSigned lets your own scripts run while still blocking unsigned downloaded ones.</p>`},
  {t:'choice',q:'Running .\\setup.ps1 fails: running scripts is disabled on this system. What controls that?',o:['The execution policy','The PATH variable','Windows Firewall','Your Wi-Fi'],a:0,why:'Set-ExecutionPolicy -Scope CurrentUser RemoteSigned allows your own scripts. Do not loosen it for random scripts from the internet.'},
  {t:'read',title:'Linux inside Windows',body:`<p><b>WSL</b>, the Windows Subsystem for Linux, runs a real Linux distribution like Ubuntu next to Windows. You get bash, apt and Linux tools without a second computer.</p>`},
  {t:'choice',q:'You want real bash and apt on your Windows PC. What gives you that?',o:['WSL, the Windows Subsystem for Linux','PowerShell 7','Command Prompt','A Windows Terminal theme'],a:0,why:'WSL runs a real Linux, like Ubuntu, alongside Windows. Everything in this course works inside it.'}
 ]}
]},

{id:'dev-linux',tag:'Unit 2',title:'Linux',sub:'Permissions, packages and services',lessons:[
 {id:'lx-perm',title:'Permissions',blurb:'rwx, chmod and sudo',goal:'Read and set file permissions without guessing.',steps:[
  {t:'read',title:'Who may do what',body:`<p>Every file has an <b>owner</b>, a <b>group</b>, and everyone else, called <b>others</b>. Each gets three switches: <b>r</b>ead, <b>w</b>rite and e<b>x</b>ecute.</p><p>As numbers, read is 4, write is 2 and execute is 1. Add them up per group: rwx is 7, rw- is 6, r-- is 4.</p>`},
  {t:'explore',title:'Read ls -l output',intro:'One line of ls -l. Tap each part.',code:[['-','type'],['rwx','own'],['r-x','grp'],['r--','oth'],['  1  '],['luke','user'],['  '],['dev','group'],['  setup.sh']],tips:{type:['Type','- is a regular file. d would mean a directory.'],own:['Owner rights','The owner can read, write and run it: 7.'],grp:['Group rights','Group members can read and run it: 5.'],oth:['Others','Everyone else can only read it: 4.'],user:['Owner','The user who owns the file.'],group:['Group','The group that gets the middle set of rights.']}},
  {t:'sim',k:'chmod'},
  {t:'input',q:'Owner can read and write, group can read, others can read. What chmod number is that?',accept:['644'],num:true,ph:'Three digits',hint:'rw is 4 + 2, and r is 4.',why:'6 for the owner, 4 and 4 for everyone else. The default for most files.'},
  {t:'read',title:'Common modes',body:`<p>Three numbers cover most files you will ever touch.</p>`,ex:`755  rwxr-xr-x  scripts and folders
644  rw-r--r--  normal files
600  rw-------  private keys and secrets
777  rwxrwxrwx  anyone can do anything, avoid`},
  {t:'choice',q:'ssh refuses your key: permissions 0644 are too open. Fix?',o:['chmod 600 ~/.ssh/id_ed25519','chmod 777 ~/.ssh/id_ed25519','Run ssh with sudo','Delete the key'],a:0,why:'A private key readable by others gets rejected on purpose. 600 means only you.'},
  {t:'choice',q:'Why not chmod 777 everything that complains?',o:['Anyone on the system could change or run it','It slows the disk','It deletes the owner','777 is not a real mode'],a:0,why:'777 hides the real problem and opens a hole. Fix the owner or the specific bit instead.'},
  {t:'read',title:'root and sudo',body:`<p><b>root</b> is the all powerful admin account, and logging in as root is risky. <b>sudo</b> runs one command with root’s power, after checking that you are allowed.</p>`},
  {t:'choice',q:'What does sudo do?',o:['Runs one command as root, the admin user','Speeds up a command','Runs it in the background','Undoes the last command'],a:0,why:'Use it only for commands that truly need admin rights, like installing packages.'}
 ]},
 {id:'lx-pkg',title:'Packages and PATH',blurb:'apt, updates and which',goal:'Install, update and find software on Debian, Ubuntu and Pi OS.',steps:[
  {t:'read',title:'An app store for the terminal',body:`<p><code>apt</code> is the package manager on Debian, Ubuntu and Raspberry Pi OS. <code>apt update</code> refreshes the catalog, and <code>apt upgrade</code> installs newer versions of what you have.</p><p>When you type a command name, the shell searches each folder listed in <code>PATH</code>, in order.</p>`},
  {t:'read',title:'apt commands',body:`<p>apt installs and updates software on Debian, Ubuntu and Raspberry Pi OS.</p>`,ex:`sudo apt update          refresh the package list
sudo apt upgrade         install newer versions
sudo apt install htop    install a package
sudo apt remove htop     remove it`},
  {t:'order',q:'Order a fresh install of htop on a new server.',items:['sudo apt update','sudo apt upgrade','sudo apt install htop','htop'],why:'Refresh the catalog, bring things current, install, then run.'},
  {t:'choice',q:'What does sudo apt update do by itself?',o:['Refreshes the list of available packages, and installs nothing','Upgrades every package','Moves Linux to a new release','Reboots the machine'],a:0,why:'The name confuses everyone. update reads the catalog, and upgrade does the installing.'},
  {t:'read',title:'PATH',body:`<p><b>PATH</b> is a list of folders separated by colons. When you type a command, the shell checks each folder in order and runs the first match. <code>which</code> shows which file that is.</p>`},
  {t:'term',intro:'Ask the shell where it finds docker. Example output.',cmds:[{c:'which docker',out:'/usr/bin/docker'},{c:'echo $PATH',out:'/usr/local/sbin:/usr/local/bin:/usr/sbin:[[/usr/bin]]:/sbin:/bin'}],need:[0,1],q:'How did the shell find docker when you typed it?',o:['It searched each PATH folder in order and found /usr/bin/docker','It downloaded it','It asked Docker Hub','It guessed'],a:0,why:'If a command is not in any PATH folder, you get command not found, even when the file exists.'},
  {t:'choice',q:'You put a tool in ~/bin, but typing its name says command not found. Fix?',o:['Add ~/bin to your PATH','Reboot twice','Rename the tool','Run it with sudo'],a:0,why:'Add export PATH="$HOME/bin:$PATH" to ~/.bashrc, then open a new shell.'}
 ]},
 {id:'lx-svc',title:'Processes and Services',blurb:'ps, kill, systemctl, journalctl',goal:'Find what is running, stop it, and keep services alive.',steps:[
  {t:'read',title:'Programs that stay running',body:`<p>Every running program is a <b>process</b> with an ID number, its <b>PID</b>. Long running programs like Tailscale or Caddy are <b>services</b>.</p><p><b>systemd</b> starts services at boot. <code>systemctl</code> controls them, and <code>journalctl</code> reads their logs.</p>`},
  {t:'match',q:'Match each command to its job.',pairs:[['ps aux','List every running process'],['htop','Live view of CPU and memory'],['kill 4120','Ask process 4120 to stop'],['systemctl restart caddy','Restart a service'],['journalctl -u caddy','Read a service’s logs']],why:'Those five handle most it is broken moments on a server.'},
  {t:'read',title:'enabled versus active',body:`<p><code>systemctl status</code> reports two separate things. <b>enabled</b> means start automatically at boot. <b>active (running)</b> means running right now.</p>`},
  {t:'term',intro:'Check on Tailscale. Example output.',cmds:[{c:'systemctl status tailscaled',out:`● tailscaled.service - Tailscale node agent
     Loaded: loaded (/lib/systemd/system/tailscaled.service; [[enabled]])
     Active: [[active (running)]] since Sat 2026-12-05 21:40:12 MST; 12h ago
   Main PID: 812 (tailscaled)`}],need:[0],q:'What does enabled mean here?',o:['It starts automatically at boot','It is running right now','It has admin rights','It is a paid feature'],a:0,why:'enabled is about boot. active (running) is about right now. A service can be either without the other.'},
  {t:'read',title:'Starting and enabling',body:`<p>start and enable are different switches.</p>`,ex:`sudo systemctl start caddy          run now
sudo systemctl enable caddy         run at every boot
sudo systemctl enable --now caddy   both at once`},
  {t:'choice',q:'What does sudo systemctl enable --now caddy do?',o:['Starts it now and on every boot','Starts it on the next boot only','Starts it now only','Uninstalls it'],a:0,why:'--now saves you a separate start command.'},
  {t:'read',title:'Who is on that port',body:`<p><code>ss</code> lists network sockets. <code>-t</code> means TCP, <code>-l</code> listening, <code>-n</code> numeric ports, and <code>-p</code> shows the process. Pipe it into grep to find one port.</p>`},
  {t:'term',intro:'Your app will not start because port 3000 is busy. Find out who has it.',cmds:[{c:'sudo ss -tlnp | grep :3000',out:'LISTEN 0 511 0.0.0.0:3000 0.0.0.0:* users:(("[[node]]",pid=[[4120]],fd=21))'}],need:[0],q:'What is using port 3000?',o:['A node process with PID 4120','Docker','Tailscale','Nothing, the port is free'],a:0,why:'Stop it with kill 4120, or run your app on another port.'},
  {t:'read',title:'Disk space',body:`<p><code>df -h</code> shows free space per drive in readable sizes. At 100% full, databases, logs and updates all start failing. <code>du -sh *</code> shows which folders are big.</p>`},
  {t:'choice',q:'Your server acts strange, and df -h shows / at 100%. First move?',o:['Find and clear what filled the disk, like old logs or Docker images','Add more RAM','Reboot over and over','Change the hostname'],a:0,why:'A full disk breaks databases, logs and updates. du -sh * helps find the big folders.'}
 ]},
 {id:'lx-ssh',title:'SSH Like a Pro',blurb:'Keys, config and scp',goal:'Log in with keys instead of passwords, and copy files over SSH.',steps:[
  {t:'read',title:'A lock and a key',body:`<p>An SSH key pair has two halves. The <b>private key</b> never leaves your laptop. The <b>public key</b> goes in the server’s <code>~/.ssh/authorized_keys</code>.</p><p>The server checks that you hold the matching private key, so no password crosses the network. <code>ed25519</code> is the modern default.</p>`},
  {t:'read',title:'Setting up keys',body:`<p>Three commands move you from passwords to keys.</p>`,ex:`ssh-keygen -t ed25519        make a key pair
ssh-copy-id luke@latitude    install the public half
ssh luke@latitude            log in, no password asked`},
  {t:'order',q:'Order a switch to key logins.',items:['ssh-keygen -t ed25519','ssh-copy-id luke@latitude','ssh luke@latitude, with no password asked','Set PasswordAuthentication no on the server'],why:'Make the key, install it, prove it works, then turn passwords off.'},
  {t:'explore',title:'Read ~/.ssh/config',intro:'This file gives servers short names. Tap each part.',code:[['Host lat','alias'],['\n  '],['HostName 100.101.102.103','hn'],['\n  '],['User luke','user'],['\n  '],['IdentityFile ~/.ssh/id_ed25519','key']],tips:{alias:['Host','The nickname you type, as in ssh lat.'],hn:['HostName','The real address. This one is a Tailscale IP.'],user:['User','Which account to log in as.'],key:['IdentityFile','Which private key to use.']}},
  {t:'choice',q:'With that config, what does ssh lat do?',o:['Connects to luke@100.101.102.103 with that key','Connects to a server named lat.com','Opens Latitude settings','Nothing, Host must be an IP'],a:0,why:'One short word replaces the user, address and key every time.'},
  {t:'read',title:'Copying with scp',body:`<p><code>scp</code> copies files over SSH. The source comes first, then the destination. A colon marks the remote side: <code>lat:~/</code> means the home folder on the host named lat.</p>`},
  {t:'choice',q:'Copy build.zip from your laptop to the server’s home folder.',o:['scp build.zip lat:~/','scp lat:~/ build.zip','ssh build.zip lat','cp build.zip lat'],a:0,why:'scp is source first, destination second. lat: means the server from your config.'},
  {t:'read',title:'Hardening the SSH server',body:`<p>The server’s settings live in /etc/ssh/sshd_config. Restart ssh after changes, and keep a working session open while you test.</p>`,ex:`PasswordAuthentication no    keys only
PermitRootLogin no           no direct root logins`},
  {t:'config',title:'Harden SSH',intro:'Set up the Latitude so you can always get in, and nobody else can.',opts:[{id:'key',label:'Your public key in authorized_keys',type:'toggle',value:false},{id:'pw',label:'PasswordAuthentication yes',type:'toggle',value:true},{id:'root',label:'PermitRootLogin yes',type:'toggle',value:true},{id:'fwd',label:'Port 22 forwarded on the router',type:'toggle',value:true},{id:'ts',label:'Tailscale running',type:'toggle',value:false}],tests:[{label:'You can log in from your phone anywhere',ok:v=>(v.key||v.pw)&&(v.ts||v.fwd),fail:'You need a way to authenticate and a network path in.'},{label:'Password guessing is impossible',ok:v=>!v.pw,fail:'Passwords allow brute force attempts.'},{label:'You cannot lock yourself out',ok:v=>v.key||v.pw,fail:'With passwords off, a key must be installed first.'},{label:'Nobody can log in directly as root',ok:v=>!v.root,fail:'Log in as yourself, then use sudo.'},{label:'No SSH port is open to the internet',ok:v=>!v.fwd,fail:'Port 22 is forwarded to the whole world.'}],why:'Keys only, no root logins, and Tailscale instead of an open port.'},
  {t:'choice',q:'Which file must never leave your laptop?',o:['id_ed25519, the private key','id_ed25519.pub, the public key','authorized_keys','known_hosts'],a:0,why:'The .pub file is safe to share. The file without .pub is your identity.'}
 ]},
 {id:'lx-cron',title:'Scripts and Cron',blurb:'Automate it, then schedule it',goal:'Turn commands into a script and run it on a schedule that works.',steps:[
  {t:'read',title:'Commands in a file',body:`<p>A <b>shell script</b> is a text file of commands. The first line, the <b>shebang</b>, says which program runs it. Make it executable once with <code>chmod +x</code>, then run it by its path.</p>`,ex:`#!/usr/bin/env bash
set -euo pipefail
echo "Backup started"

chmod +x backup.sh
./backup.sh`},
  {t:'explore',title:'Read a careful script',intro:'Tap each part of this small cleanup script.',code:[['#!/usr/bin/env bash','sb'],['\n'],['set -euo pipefail','set'],['\n'],['dir="$1"','arg'],['\nfind '],['"$dir"','q'],[' \\\n  -name "*.log" -mtime +14 '],['-delete','del']],tips:{sb:['Shebang','Run this file with bash.'],set:['Strict mode','Stop when a command fails, when a variable is unset, or when any part of a pipe fails.'],arg:['Argument','$1 is the first word you type after the script name.'],q:['Quotes','They keep a folder name with spaces in one piece.'],del:['The risky part','Removes each match for good. Run it once with -print to see the list first.']}},
  {t:'choice',q:'A script runs cd /data/old and then rm -rf ./*. The folder does not exist, and there is no strict mode. What happens?',o:['cd fails, and rm deletes everything in the folder you were already in','The script stops at cd','rm refuses to run','Only /data is deleted'],a:0,why:'Without set -e, bash carries on after an error. Strict mode stops at the failed cd.'},
  {t:'read',title:'Cron’s five fields',body:`<p><code>crontab -e</code> edits your schedule. Each line has five time fields, then the command. A star means every.</p>`,ex:`┌ minute  0 to 59
│  ┌ hour  0 to 23
│  │ ┌ day of month
│  │ │ ┌ month
│  │ │ │ ┌ day of week, 0 is Sunday
30 2 * * *  /home/luke/backup.sh     every day at 2:30 AM
*/15 * * * *  ...                    every 15 minutes`},
  {t:'match',q:'Match each schedule to when it runs.',pairs:[['0 * * * *','Every hour, on the hour'],['*/5 * * * *','Every 5 minutes'],['0 3 * * 0','Sundays at 3 AM'],['0 9 1 * *','The 1st of each month at 9 AM']],why:'Read left to right: minute, hour, day, month, weekday.'},
  {t:'input',q:'Write the five fields for every day at 6:15 AM.',accept:['15 6 * * *','15 06 * * *'],ph:'Five fields',hint:'Minute first, then hour, then three stars.',why:'15 6 * * * means minute 15 of hour 6, every day.'},
  {t:'read',title:'It works when I run it',body:`<p>Cron starts with a very short PATH and does not read your <code>.bashrc</code>. Its output goes nowhere you will look. Use full paths, and send output to a log.</p>`,ex:`30 2 * * * /home/luke/backup.sh >> /home/luke/backup.log 2>&1

2>&1 sends errors to the same place as normal output`},
  {t:'term',intro:'The nightly job never works, but the script runs fine by hand. Example output.',cmds:[{c:'crontab -l',out:'30 2 * * * /home/luke/backup.sh >> /home/luke/backup.log 2>&1'},{c:'tail -n 2 backup.log',out:`Backup started
/home/luke/backup.sh: line 4: [[rclone: command not found]]`},{c:'which rclone',out:'/home/luke/.local/bin/rclone'}],need:[0,1,2],q:'What is the fix?',o:['Use the full path /home/luke/.local/bin/rclone in the script','Run cron as root','Schedule it an hour later','Reinstall Linux'],a:0,why:'Your shell has ~/.local/bin in its PATH, and cron does not. Setting PATH at the top of the crontab also works.'},
  {t:'choice',q:'The Latitude was asleep at 2:30 AM. What happens to that cron job?',o:['It is skipped until the next night','It runs as soon as the laptop wakes','It runs twice the next night','Cron wakes the laptop'],a:0,why:'Plain cron does not catch up. A systemd timer with Persistent=true does, and so does anacron.'}
 ]},
 {id:'lx-backup',title:'Backups That Restore',blurb:'3-2-1, rsync and testing',goal:'Set up a backup you have proven you can restore.',steps:[
  {t:'read',title:'3-2-1',body:`<p>The classic rule: keep <b>3</b> copies of anything you care about, on <b>2</b> different devices, with <b>1</b> somewhere else. A drive failure, a stolen laptop and a house fire each take out a different copy.</p>`},
  {t:'choice',q:'Your photos are on the Latitude and on a USB drive plugged into it. What does that not protect against?',o:['A power surge or theft that takes both','The laptop’s drive failing','The USB drive failing','Deleting one photo by accident last week'],a:0,why:'They share a room and an outlet. An off site copy is the missing piece.'},
  {t:'read',title:'Sync is not backup',body:`<p>A synced folder copies your mistakes too. Delete a file or let malware scramble it, and the change spreads to every copy in seconds. A real backup keeps <b>older versions</b>.</p>`},
  {t:'read',title:'rsync',body:`<p><code>rsync</code> copies only what changed. The slash at the end of the source matters: with it you copy the folder’s contents, and without it you copy the folder itself. Try <code>--dry-run</code> first.</p>`,ex:`rsync -av --dry-run photos/ /mnt/usb/photos/

-a        keep dates, permissions and links
-v        list each file
--delete  also remove files that are gone from the source`},
  {t:'spot',q:'This plan runs every night. Tap the line that can wipe out the backup.',lines:['mount /mnt/usb','rsync -a photos/ /mnt/usb/photos/','rsync -a --delete projects/ /mnt/usb/projects/','echo "done" >> backup.log'],bad:2,hint:'What happens if projects is empty one night?',why:'If projects is ever empty or damaged, --delete copies that emptiness. Keep dated snapshots with a tool like restic or borg.'},
  {t:'read',title:'Databases are special',body:`<p>A running database changes its files constantly, so a plain copy can catch it mid write. Ask the database for a clean export, then back up that file.</p>`,ex:`docker exec grind-db pg_dump -U grind grind > grind.sql
sqlite3 app.db ".backup app-copy.db"`},
  {t:'choice',q:'What proves that a backup works?',o:['Restoring a file from it and opening that file','A log that says done','A green icon','The size of the drive'],a:0,why:'Many people discover an empty backup on the worst day. Practice a restore a few times a year.'},
  {t:'config',title:'Protect the Latitude',intro:'It holds family photos and a Postgres database. Set up backups, then run the disasters.',opts:[{id:'usb',label:'Nightly copy to a USB drive',type:'toggle',value:false},{id:'off',label:'Encrypted copy to cloud storage',type:'toggle',value:false},{id:'ver',label:'Old versions kept',type:'pick',choices:['None, mirror only','30 days'],value:'None, mirror only'},{id:'db',label:'Database',type:'pick',choices:['Copy the live files','pg_dump first'],value:'Copy the live files'},{id:'t',label:'Practice a restore twice a year',type:'toggle',value:false}],tests:[{label:'The laptop’s drive dies, and you restore the same day',ok:v=>v.usb,fail:'A local copy is the fast way back.'},{label:'Someone steals the laptop and the USB drive',ok:v=>v.off,fail:'Nothing is stored away from home.'},{label:'You notice a file you deleted two weeks ago',ok:v=>(v.usb||v.off)&&v.ver==='30 days',fail:'A mirror deleted it too.'},{label:'The database opens cleanly after a restore',ok:v=>v.db==='pg_dump first'&&(v.usb||v.off),fail:'Copying live files can catch a half finished write.'},{label:'You know the steps before you need them',ok:v=>v.t,fail:'An untested backup is a guess.'}],why:'Local for speed, off site for disasters, versions for mistakes, and practice for confidence.'}
 ]}
]},

{id:'dev-docker',tag:'Unit 3',title:'Docker',sub:'Containers on the Latitude',lessons:[
 {id:'dk-why',title:'Why Containers',blurb:'Images, containers, registries',goal:'Explain images and containers, and when to use them.',steps:[
  {t:'read',title:'Ship the whole kitchen',body:`<p>An <b>image</b> packages an app with everything it needs: runtime, libraries and settings. A <b>container</b> is a running copy of an image.</p><p>Images live in a <b>registry</b> like Docker Hub or GitHub’s GHCR. Containers share the host’s Linux kernel, so they start in a second and use far less memory than virtual machines.</p>`},
  {t:'match',q:'Match each Docker term to its meaning.',pairs:[['Image','A packaged app, like a recipe'],['Container','A running copy of an image'],['Registry','Where images are stored and pulled from'],['Dockerfile','Instructions that build an image'],['Volume','Storage that outlives the container']],why:'Build from a Dockerfile, push to a registry, run as containers, and keep data in volumes.'},
  {t:'read',title:'Containers versus VMs',body:`<p>A <b>virtual machine</b> emulates a whole computer and boots its own operating system. A <b>container</b> is an isolated process on the host’s Linux kernel, so it starts in about a second and uses little memory.</p>`},
  {t:'choice',q:'Why is a container lighter than a virtual machine?',o:['It shares the host’s kernel instead of booting its own operating system','It has no files','It only runs on Macs','It skips the CPU'],a:0,why:'No second OS to boot means seconds to start and megabytes of overhead instead of gigabytes.'},
  {t:'read',title:'What to containerize',body:`<p>Apps, databases and web services containerize well, since they are just programs plus dependencies. Hardware drivers and the kernel belong to the host.</p>`},
  {t:'multi',q:'Which are good fits for Docker on a home server?',o:['An Uptime Kuma status page','A Postgres database for an app','Several apps needing different Node versions','Your laptop’s Wi-Fi driver','The Linux kernel itself'],a:[0,1,2],why:'Apps and services containerize well. Drivers and the kernel belong to the host.'}
 ]},
 {id:'dk-run',title:'docker run',blurb:'Ports, volumes and logs',goal:'Run, inspect and debug a container from the command line.',steps:[
  {t:'explore',title:'Read a docker run',intro:'This one line starts a status page on the Latitude. Tap each part.',code:[['docker run '],['-d','d'],[' '],['--name kuma','name'],[' '],['-p 3001:3001','port'],[' \\\n  '],['-v kuma-data:/app/data','vol'],[' '],['--restart unless-stopped','rs'],[' \\\n  '],['louislam/uptime-kuma:1','img']],tips:{d:['-d','Detached: run in the background and give your prompt back.'],name:['--name','A friendly name, so you can type kuma instead of an ID.'],port:['-p host:container','Port 3001 on the Latitude forwards to port 3001 inside.'],vol:['-v volume:path','A named volume holds the app’s data, so it survives updates.'],rs:['--restart','Come back after crashes and reboots, unless you stopped it.'],img:['Image and tag','Which image to run. The :1 tag pins the major version.']}},
  {t:'read',title:'Inspecting containers',body:`<p>Four commands answer most what is going on questions.</p>`,ex:`docker ps                 running containers
docker ps -a              including stopped ones
docker logs NAME          what the container printed
docker exec -it NAME sh   a shell inside it`},
  {t:'term',intro:'Something is wrong on the server. Check the containers. Example output.',cmds:[{c:'docker ps',out:`CONTAINER ID   IMAGE                    STATUS               PORTS                    NAMES
8c1f0a2b9e4d   louislam/uptime-kuma:1   Up 2 hours           0.0.0.0:3001->3001/tcp   kuma
3b7e91d0c2aa   postgres:16              [[Restarting (1)]]                            grind-db`},{c:'docker logs grind-db',out:`[[Error: Database is uninitialized and superuser password is not specified.]]
       You must specify POSTGRES_PASSWORD to a non-empty value for the
       superuser.`}],need:[0,1],q:'Why is grind-db stuck restarting?',o:['It needs a POSTGRES_PASSWORD environment variable','Port 3001 is taken','The image is too new','Docker needs a reboot'],a:0,why:'docker logs almost always names the problem. Add -e POSTGRES_PASSWORD=... and run it again.'},
  {t:'choice',q:'With -p 8080:80, which port do you open in a browser on the Latitude?',o:['8080','80','Both','Neither'],a:0,why:'Host first, container second, the same rule as the Ports lesson in Networking.'},
  {t:'choice',q:'How do you get a shell inside the running kuma container?',o:['docker exec -it kuma sh','docker run kuma bash','ssh kuma','docker logs kuma'],a:0,why:'exec runs a command in a container that is already running. -it makes it interactive.'},
  {t:'read',title:'Containers are disposable',body:`<p>Files a container writes go into its own thin layer, which vanishes when the container is removed. Anything worth keeping belongs in a volume or a mounted folder.</p>`},
  {t:'choice',q:'You delete a container that had no volume. What happens to the data it wrote?',o:['It is gone with the container','It moves to a volume automatically','It is saved into the image','Docker keeps a backup'],a:0,why:'A container’s own filesystem is disposable. Anything worth keeping goes in a volume.'}
 ]},
 {id:'dk-compose',title:'Compose',blurb:'Whole stacks in one file',goal:'Describe a multi container stack in compose.yaml and run it.',steps:[
  {t:'read',title:'One file, whole stack',body:`<p>A <code>compose.yaml</code> lists your services, their images, ports, volumes and settings. <code>docker compose up -d</code> starts all of them.</p><p>Services join a private network where they find each other <b>by service name</b>, like <code>db</code>.</p>`},
  {t:'read',title:'Anatomy of compose.yaml',body:`<p>Each service names an image, plus optional ports, environment variables, volumes and a restart policy. Named volumes are declared at the bottom.</p>`,ex:`services:
  web:
    image: nginx:1.27
    ports:
      - "8080:80"        # host:container
    restart: unless-stopped`},
  {t:'blank',q:'Finish this stack: an API plus its database. Fill the blanks in order.',code:`services:
  app:
    image: ghcr.io/lpworx/grind-api:1.4
    ports:
      - "{0}"
    environment:
      DATABASE_URL: postgres://grind:secret@{1}:5432/grind
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - {2}
volumes:
  pgdata:`,blanks:[['3000:3000','3000','localhost:3000','3000-3000'],['db','localhost','127.0.0.1','postgres.com'],['pgdata:/var/lib/postgresql/data','/tmp','pgdata','data:data']],hints:['host:container','Containers reach each other by service name.','Named volume, then the folder where Postgres keeps data.'],why:'Ports out, service names for talking inside, and a named volume so the data survives.'},
  {t:'read',title:'Compose commands',body:`<p>You will use these four constantly.</p>`,ex:`docker compose up -d     start or update everything
docker compose pull      download newer images
docker compose logs -f   follow the logs
docker compose down      stop and remove the containers`},
  {t:'order',q:'Order a typical update of a running stack.',items:['Edit compose.yaml','docker compose pull','docker compose up -d','docker compose logs -f app'],why:'Change, fetch new images, recreate what changed, then watch it come up.'},
  {t:'read',title:'Service names are hostnames',body:`<p>Compose puts every service on a shared network with built in DNS. Inside the app container, <code>db</code> resolves to the database container, and <code>localhost</code> means the app container itself.</p>`},
  {t:'choice',q:'Inside the app container, why does localhost:5432 fail to reach Postgres?',o:['localhost means the app container itself. Use the service name db','Postgres blocks localhost','Port 5432 is reserved','Compose turns off networking'],a:0,why:'Each container has its own localhost. Compose’s built in DNS answers for service names.'},
  {t:'spot',q:'The app listens on 3000 inside its container. You want it on port 8080 of the Latitude. Tap the wrong line.',lines:['services:','  web:','    image: ghcr.io/lpworx/web:2','    ports:','      - "3000:8080"','    restart: unless-stopped'],bad:4,hint:'Which side is the host?',why:'Host comes first: it should be "8080:3000".'},
  {t:'config',title:'Fix the stack',intro:'The app listens on 3000 inside its container. You want it at http://latitude:8080, with its Postgres data safe.',opts:[{id:'ports',label:'app ports',type:'pick',choices:['"3000:8080"','"8080:3000"','"3000"'],value:'"3000:8080"'},{id:'host',label:'Database host in DATABASE_URL',type:'pick',choices:['localhost','db'],value:'localhost'},{id:'vol',label:'Named volume pgdata on the db service',type:'toggle',value:false},{id:'rs',label:'restart policy',type:'pick',choices:['no','unless-stopped'],value:'no'}],tests:[{label:'http://latitude:8080 opens the app',ok:v=>v.ports==='"8080:3000"',fail:'The host port comes first, then the container port.'},{label:'The app reaches Postgres',ok:v=>v.host==='db',fail:'localhost is the app container itself.'},{label:'Data survives docker compose down and up',ok:v=>v.vol,fail:'Without a volume, the data lives inside a disposable container.'},{label:'The stack comes back after a reboot',ok:v=>v.rs==='unless-stopped',fail:'restart: no leaves it stopped after a reboot.'}],why:'Host port first, service names inside, volumes for data, and a restart policy.'},
  {t:'read',title:'down versus down -v',body:`<p><code>docker compose down</code> removes containers and networks but keeps named volumes. Adding <code>-v</code> deletes those volumes too, along with their data.</p>`},
  {t:'choice',q:'What does docker compose down -v do that plain down does not?',o:['Deletes the named volumes too, so the data is gone','Shows verbose output','Stops one service only','Updates the images'],a:0,why:'Plain down keeps your volumes. -v wipes them, so be sure.'}
 ]},
 {id:'dk-build',title:'Build Your Own Image',blurb:'Dockerfiles and layers',goal:'Write a Dockerfile that builds fast and stays small.',steps:[
  {t:'read',title:'A recipe in layers',body:`<p>A <b>Dockerfile</b> starts <code>FROM</code> a base image, then <code>COPY</code>s files and <code>RUN</code>s commands, and ends with a <code>CMD</code> that starts the app.</p><p>Each instruction makes a cached <b>layer</b>. When one changes, it and every layer after it rebuild, so order matters.</p>`},
  {t:'read',title:'Layer caching',body:`<p>Docker reuses a cached layer when its instruction and inputs have not changed. Once one layer changes, every layer after it rebuilds, so put slow, rarely changing steps first.</p>`},
  {t:'order',q:'Order this Node Dockerfile so installs stay cached when only your code changes.',items:['FROM node:22-slim','WORKDIR /app','COPY package*.json ./','RUN npm ci','COPY . .','CMD ["node", "server.js"]'],why:'Dependencies change rarely and code changes constantly. Copy the package files first so npm ci stays cached.'},
  {t:'read',title:'The build context',body:`<p><code>docker build</code> sends the folder you point at, the <b>build context</b>, to the builder. A .dockerignore file leaves out things like node_modules and .git.</p>`},
  {t:'choice',q:'Builds are slow and the image is huge because node_modules and .git get copied in. Fix?',o:['List them in .dockerignore','Use a bigger disk','Build twice','Uninstall Docker'],a:0,why:'.dockerignore works like .gitignore for the build context.'},
  {t:'read',title:'Tags',body:`<p>An image tag like <code>postgres:16</code> names a version. <code>latest</code> is just a tag that moves whenever a new version ships, so pulling it can upgrade you by surprise.</p>`},
  {t:'choice',q:'Why pin postgres:16 instead of postgres:latest?',o:['latest can jump a major version and break your data or app','latest is slower','16 is free and latest is paid','Tags do nothing'],a:0,why:'A pinned tag means an update happens when you choose, not whenever you pull.'},
  {t:'read',title:'Secrets and images',body:`<p>Every layer of an image can be inspected by anyone who pulls it. Pass secrets at run time, with environment variables or Docker secrets, never in the Dockerfile.</p>`},
  {t:'choice',q:'Where should secrets like API keys go?',o:['Environment variables or secrets at run time, not baked into the image','A RUN echo line in the Dockerfile','The image name','A public README'],a:0,why:'Anything in an image layer can be read by anyone who pulls the image.'}
 ]}
]},

{id:'dev-git',tag:'Unit 4',title:'Git',sub:'Save points for your code',badge:'gitu',lessons:[
 {id:'git-snap',title:'Snapshots',blurb:'init, add, commit, log',goal:'Record clean save points with Git, typed by hand.',steps:[
  {t:'read',title:'Three places a change can be',body:`<p>Git tracks your project in three places: the <b>working folder</b> where you edit, the <b>staging area</b> where you gather changes, and the <b>history</b> of commits.</p><p><code>git add</code> moves changes into staging. <code>git commit</code> saves everything staged as a snapshot you can always return to.</p>`},
  {t:'read',title:'The basic loop',body:`<p>These five commands are most of everyday Git.</p>`,ex:`git init                  start tracking this folder
git status                what changed?
git add FILE              stage it
git commit -m "message"   save a snapshot
git log --oneline         history, one line each`},
  {t:'shell',git:true,title:'Your first commits',intro:'Put Red Pencil under version control. Change files with echo, since there is no editor here.',fs:{home:{luke:{redpencil:{'index.html':'<h1>Red Pencil</h1>','app.js':'// quiz engine','notes.txt':'idea: daily streak'}}}},cwd:'/home/luke/redpencil',
   tasks:[{q:'Turn this folder into a Git repository.',hint:['git init'],ok:s=>!!s.repo},
    {q:'Ask Git what it sees.',hint:['git status'],ok:s=>/^git status/.test(s.last)},
    {q:'Stage index.html and app.js, but leave notes.txt out.',hint:['git add index.html app.js'],ok:s=>s.staged('index.html')&&s.staged('app.js')&&!s.staged('notes.txt')},
    {q:'Commit them with the message First version.',hint:['git commit -m "First version"'],ok:s=>s.count()>=1&&s.headFile('notes.txt')==null},
    {q:'Append a line to app.js, then stage it and commit it.',hint:['echo "// streaks" >> app.js','git add app.js','git commit -m "Add streaks"'],ok:s=>s.count()>=2&&s.headFile('app.js')!=='// quiz engine'},
    {q:'Show the history, one line per commit.',hint:['git log --oneline'],ok:s=>/^git log\b.*--oneline/.test(s.last)}],
   why:'Edit, add, commit, repeat. Every commit is a save point you can return to.'},
  {t:'match',q:'Match each file state to its meaning.',pairs:[['Untracked','A new file Git is not watching yet'],['Modified','Changed since the last commit, not staged'],['Staged','Marked to go in the next commit'],['Committed','Saved in history']],why:'git status always tells you which state each file is in.'},
  {t:'read',title:'Commit messages',body:`<p>A good message is a short summary of what the commit does and why, in the present tense. You will read these in git log for years.</p>`,ex:`Fix score total when a round is passed
Add dark mode toggle to settings`},
  {t:'choice',q:'Which is the best commit message?',o:['Fix score total when a round is passed','stuff','asdf','Updated files'],a:0,why:'Future you reads these in git log. Say what changed and why, in one line.'},
  {t:'read',title:'.gitignore',body:`<p>A <code>.gitignore</code> file lists names and patterns Git should never track. Ignored files never show up as untracked.</p>`,ex:`node_modules/
.env
dist/`},
  {t:'choice',q:'How do you keep node_modules and .env out of every commit?',o:['List them in .gitignore','Delete them before each commit','Make them read only','Rename them'],a:0,why:'Ignored files never show as untracked, so they cannot be added by accident.'}
 ]},
 {id:'git-branch',title:'Branches',blurb:'switch, merge and conflicts',goal:'Work on a branch and merge it back cleanly.',steps:[
  {t:'read',title:'Parallel timelines',body:`<p>A <b>branch</b> is a movable label on a commit. Build a feature on its own branch, and main stays safe and deployable.</p><p>When the feature is done, <b>merge</b> it into main. If main has not moved since you branched, Git just slides main’s label forward, which is a <b>fast forward</b>.</p>`},
  {t:'read',title:'Branch commands',body:`<p>Four commands cover the everyday feature flow.</p>`,ex:`git switch -c dark-mode    create a branch and switch to it
git switch main            go back
git merge dark-mode        bring its commits in
git branch -d dark-mode    delete it once merged`},
  {t:'shell',git:true,repo:true,title:'Branch and merge',intro:'Tichu Scorer already has one commit. Add a dark mode on a branch.',fs:{home:{luke:{'tichu-scorer':{'index.html':'<h1>Tichu</h1>','style.css':'body{background:#fff}','app.js':'// scores'}}}},cwd:'/home/luke/tichu-scorer',
   tasks:[{q:'Create a branch named dark-mode and switch to it.',hint:['git switch -c dark-mode'],ok:s=>s.branch==='dark-mode'},
    {q:'Replace style.css with a dark background, then commit it on this branch.',hint:['echo "body{background:#111}" > style.css','git add style.css','git commit -m "Dark mode"'],ok:s=>s.branch==='dark-mode'&&s.tip('dark-mode')!==s.tip('main')&&/#111/.test(s.headFile('style.css')||'')},
    {q:'Switch back to main, then cat style.css. Notice it changed back.',hint:['git switch main','cat style.css'],ok:s=>s.branch==='main'&&/^cat\b.*style\.css/.test(s.last)},
    {q:'Merge dark-mode into main.',hint:['git merge dark-mode'],ok:s=>s.branch==='main'&&s.tip('main')===s.tip('dark-mode')},
    {q:'Delete the merged branch.',hint:['git branch -d dark-mode'],ok:s=>!s.branches().includes('dark-mode')}],
   why:'Branch, commit, switch back, merge, clean up. That is the everyday feature flow.'},
  {t:'read',title:'Merge conflicts',body:`<p>When both branches changed the same lines, Git cannot choose, so it writes both versions between markers. Edit the file to the version you want, delete the markers, then git add and git commit.</p>`,ex:`<<<<<<< HEAD
  your branch’s version
=======
  the other branch’s version
>>>>>>> dark-mode`},
  {t:'spot',q:'A merge stopped with a conflict. You want dark-mode’s color. Besides the three marker lines, which line do you delete?',lines:['body {','<<<<<<< HEAD','  background: #ffffff;','=======','  background: #111111;','>>>>>>> dark-mode','}'],bad:2,hint:'Keep the dark color.',why:'Delete #ffffff and the three marker lines, keep #111111, then git add and git commit to finish the merge.'},
  {t:'read',title:'Fast forward',body:`<p>If main has no new commits since you branched, merging just slides main’s label forward to your latest commit. No merge commit is needed.</p>`},
  {t:'choice',q:'main has not moved since you branched. What kind of merge happens?',o:['A fast forward: main’s label just moves up to your commit','A merge conflict','A new branch is created','Nothing happens'],a:0,why:'No new commits on main means nothing to combine, so no merge commit is needed.'}
 ]},
 {id:'git-remote',title:'GitHub and Remotes',blurb:'clone, pull, push, PRs',goal:'Sync with GitHub and fix the classic push errors.',steps:[
  {t:'read',title:'Copies that talk',body:`<p>A <b>remote</b> is another copy of the repo, usually on GitHub, named <code>origin</code>. <code>git push</code> sends your commits up. <code>git pull</code> fetches theirs and merges them in.</p><p>On GitHub, a <b>pull request</b> asks to merge a branch, with a place to review the diff first.</p>`},
  {t:'match',q:'Match each command or idea to what it does.',pairs:[['git clone','Download a repo with its history'],['git fetch','Get new commits without touching your files'],['git pull','Fetch, then merge into your branch'],['git push','Send your commits to the remote'],['Pull request','Ask to merge a branch, with review']],why:'Fetch is the safe look, and pull is fetch plus merge.'},
  {t:'read',title:'Why pushes get rejected',body:`<p>GitHub only accepts a push that builds on top of its latest commit. If someone, or an agent, pushed first, your push is rejected until you bring their commits in.</p>`},
  {t:'term',intro:'You try to publish your work. Example output.',cmds:[{c:'git push origin main',out:`To github.com:LPworx/LPworx.github.io.git
 [[! [rejected]        main -> main (fetch first)]]
error: failed to push some refs to 'github.com:LPworx/LPworx.github.io.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.`}],need:[0],q:'Why was the push rejected?',o:['GitHub has commits you do not have yet, so pull first','Your password expired','The repo is private','Pushes are blocked on Sundays'],a:0,why:'Often an agent or another machine pushed in the meantime.'},
  {t:'read',title:'Merge or rebase',body:`<p><code>git pull</code> merges GitHub’s commits with yours. <code>git pull --rebase</code> replays your commits on top of theirs, for a straight history. <code>git push --force</code> overwrites the remote and can erase other work.</p>`},
  {t:'choice',q:'Cleanest fix for that rejection when your local commits are small?',o:['git pull --rebase, then push again','git push --force','Delete the repo','Clone it fresh and redo the work'],a:0,why:'Rebase replays your commits on top of GitHub’s. Force push would erase the other work.'},
  {t:'read',title:'History keeps everything',body:`<p>Deleting a file in a new commit does not remove it from older commits, and anyone can browse history. A leaked key must be revoked and replaced first.</p>`},
  {t:'choice',q:'You pushed your eBay API key to a public repo, then deleted it in the next commit. Is it safe?',o:['No. It is still in the history. Rotate the key now','Yes, it was deleted','Yes, if nobody starred the repo','Only after you rename the repo'],a:0,why:'Bots scan GitHub for keys within minutes. Revoke it first, then clean up the history.'},
  {t:'choice',q:'Your lpworx.com changes appear about a minute after git push. What does that?',o:['GitHub Pages builds and deploys main after each push','Cloudflare watches your laptop','Your browser uploads the files','DNS updates itself'],a:0,why:'Push to main triggers a Pages build, which is the same flow every app on lpworx.com uses.'}
 ]},
 {id:'git-undo',title:'Undo Anything',blurb:'restore, revert, reset, stash',goal:'Back out of mistakes without losing work.',steps:[
  {t:'read',title:'Every mistake has an exit',body:`<p>Git can undo at every level: one file’s edits, a staged change, a whole commit, or even a reset you regret.</p><p>The golden rule: commands that <b>rewrite history</b> are fine on your own unpushed work, and risky on anything already shared.</p>`},
  {t:'read',title:'The undo toolbox',body:`<p>Each command undoes at a different level.</p>`,ex:`git restore FILE             throw away unstaged edits
git restore --staged FILE    unstage, keep the edits
git revert COMMIT            new commit that undoes an old one
git reset --hard HEAD~1      erase the last commit and edits
git stash                    park changes for later`},
  {t:'match',q:'Match each command to what it undoes.',pairs:[['git restore app.js','Throw away unstaged edits to a file'],['git restore --staged app.js','Unstage, but keep the edits'],['git revert a1b2c3d','A new commit that undoes an old one'],['git reset --hard HEAD~1','Erase the last commit and all edits'],['git stash','Park changes to pick up later']],why:'restore for files, revert for shared commits, reset for your own local commits.'},
  {t:'read',title:'The shared history rule',body:`<p>Commands that <b>add</b> commits, like revert and merge, are safe on shared branches. Commands that <b>remove or replace</b> commits, like reset, amend after a push, and force push, rewrite history others may have.</p>`},
  {t:'rapid',q:'Safe on shared history, or does it rewrite it?',buckets:['Safe to share','Rewrites history'],cards:[['git revert','',0,'Adds a new commit, and nothing disappears.'],['git reset --hard HEAD~3','',1,'Throws commits away.'],['git commit --amend after pushing','',1,'Replaces a commit others may have.'],['git push --force','',1,'Overwrites the remote’s history.'],['git merge','',0,'Adds a merge commit on top.'],['git restore file','',0,'Only touches your working copy.']]},
  {t:'read',title:'reflog',body:`<p>Git records every position HEAD has been at in the <b>reflog</b>. Commits you reset away still exist for weeks, and <code>git reflog</code> shows their IDs so you can get them back.</p>`},
  {t:'choice',q:'You ran git reset --hard and lost a commit. Is it gone?',o:['Usually not. git reflog lists recent positions so you can get it back','Yes, forever','Only GitHub has it','Only if you pushed it'],a:0,why:'Git keeps unreferenced commits for a while. Find it in reflog, then git switch -c rescue <id>.'},
  {t:'choice',q:'A coding agent made a mess of 12 files. You committed right before it started. Fastest clean slate?',o:['git restore . and git clean -fd for new files','Fix each file by hand','Delete the repo','git push --force'],a:0,why:'This is why you commit before handing work to an agent.'}
 ]},
 {id:'git-actions',title:'GitHub Actions',blurb:'Let a push run your tests',goal:'Read a workflow file and fix one that fails.',steps:[
  {t:'read',title:'A computer that wakes up for you',body:`<p><b>GitHub Actions</b> runs your commands on a fresh machine when something happens: a push, a pull request, or a time of day. The instructions live in <code>.github/workflows/</code> as YAML.</p><p>LP’s Podcast uses one to check for new episodes every few hours.</p>`},
  {t:'explore',title:'Read a workflow',intro:'This one tests every push. Tap each part.',code:[['on: [push]','on'],['\njobs:\n  test:\n    '],['runs-on: ubuntu-latest','run'],['\n    steps:\n      - '],['uses: actions/checkout@v4','uses'],['\n      - uses: actions/setup-node@v4\n      - '],['run: npm ci','ci'],['\n      - '],['run: npm test','test']],tips:{on:['Trigger','What starts it. Others include pull_request, schedule and workflow_dispatch, which adds a button.'],run:['Runner','A clean Linux machine, thrown away afterward.'],uses:['Action','A ready made step. This one copies your repo onto the machine, which starts out empty.'],ci:['npm ci','Installs the exact versions in the lock file.'],test:['The point','If this command fails, the push gets a red X.']}},
  {t:'order',q:'Order what happens after git push.',items:['GitHub sees the push and finds the workflow','A fresh machine starts','checkout copies your code onto it','Dependencies install','Tests run, and the result shows on the commit'],why:'The machine starts empty every time, which is why it catches files you forgot to commit.'},
  {t:'term',title:'It works on my laptop',intro:'Tests pass on your laptop and fail on GitHub. Example output.',cmds:[{c:'gh run view --log-failed',out:`test  run npm test
test  [[Error: Cannot find module './Scoring.js']]
test      at /home/runner/work/tichu/tests/game.test.js`},{c:'git ls-files engine',out:`engine/cards.js
engine/[[scoring.js]]`}],need:[0,1],q:'Why does it only fail on GitHub?',o:['Linux treats Scoring.js and scoring.js as different files, and Windows does not','GitHub is missing Node','The tests are too slow','The repo is private'],a:0,why:'Windows and most Macs ignore upper and lower case in file names. The Linux runner does not.'},
  {t:'read',title:'Secrets',body:`<p>Store keys under the repo’s settings, in <b>Secrets</b>, and read them as <code>secrets.NAME</code>. GitHub hides them in logs. Give each job only the permissions it needs.</p>`,ex:`permissions:
  contents: read
steps:
  - run: python3 sync.py
    env:
      FEED_URL: \${{ secrets.FEED_URL }}`},
  {t:'choice',q:'A stranger’s action asks for write access and your deploy key. What should you do first?',o:['Read what it does, and pin it to an exact commit if you use it','Give it access and watch','Paste the key into the workflow file','Make the repo public'],a:0,why:'An action runs with whatever you hand it. A tag like @v1 can be moved to new code later, and a commit ID cannot.'},
  {t:'read',title:'Schedules',body:`<p>Workflows accept the same five cron fields you know from Linux. Times are in <b>UTC</b>, runs can start late when GitHub is busy, and in a public repo a schedule switches off after 60 days with no activity.</p>`},
  {t:'input',q:'You want a run at 6 AM Mountain Standard Time, which is UTC minus 7. What UTC hour goes in the cron line?',accept:['13'],num:true,ph:'Hour',hint:'Add 7 hours.',why:'6 + 7 = 13, so 0 13 * * *. In summer it will run at 7 AM, because UTC never changes its clocks.'},
  {t:'config',title:'Ship it safely',intro:'Set up a workflow that tests and deploys a small app.',opts:[{id:'on',label:'Deploy when',type:'pick',choices:['Any branch is pushed','main is pushed'],value:'Any branch is pushed'},{id:'need',label:'Deploy waits for tests to pass',type:'toggle',value:false},{id:'key',label:'Cloudflare token',type:'pick',choices:['Written in the workflow','Stored in Secrets'],value:'Written in the workflow'},{id:'pr',label:'Run tests on pull requests',type:'toggle',value:false}],tests:[{label:'Half finished branches never go live',ok:v=>v.on==='main is pushed',fail:'Every branch would deploy over your live site.'},{label:'A failing test stops the deploy',ok:v=>v.need,fail:'Without needs: test, both jobs run side by side.'},{label:'Nobody can read the token in the repo',ok:v=>v.key==='Stored in Secrets',fail:'Workflow files are visible to everyone who can see the repo.'},{label:'You see problems before you merge',ok:v=>v.pr,fail:'Tests only run after the code is already on main.'}],why:'Test on every pull request, deploy only from main, and only when the tests pass.'}
 ]}
]},

{id:'dev-final',tag:'Unit 5',title:'On Call',sub:'Everything at once',lessons:[
 {id:'dev-boss',boss:true,badge:'devboss',win:'Uptime restored',lose:'The pager won',title:'Server Room Panic',blurb:'Three hearts, five incidents',goal:'Fix five server problems before you lose all three hearts.',steps:[
  {t:'read',title:'The pager goes off',body:`<p>Your Latitude server is having a bad night. You have <b>three hearts</b>, and every wrong call costs one.</p><p>Run the commands and read the output before you answer.</p>`},
  {t:'term',title:'Incident 1 of 5',intro:'Apps fail to write anything, and updates abort.',cmds:[{c:'df -h /',out:`Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2       117G  117G     0 [[100%]] /`},{c:'docker system df',out:`TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          38        4         64.1GB    [[61.2GB (95%)]]
Containers      4         4         112MB     0B (0%)
Local Volumes   6         3         2.3GB     410MB (17%)
Build Cache     212       0         9.8GB     [[9.8GB]]`}],need:[0,1],q:'Best fix?',o:['Remove unused images and build cache with docker system prune -a','Delete /usr to make room','Add more RAM','chmod 777 the disk'],a:0,why:'Old images and build cache ate 70 GB. Plain prune only clears untagged images, and -a clears every image no container uses. Running containers and volumes stay.'},
  {t:'term',title:'Incident 2 of 5',intro:'The Grind API keeps restarting.',cmds:[{c:'docker logs grind-api --tail 3',out:`Starting grind-api 1.4
Connecting to database...
[[Error: connect ECONNREFUSED 127.0.0.1:5432]]`}],need:[0],q:'What is wrong?',o:['It looks for Postgres on localhost. Inside Compose it should use the service name db','Postgres needs a reboot','Port 5432 is banned','The image is corrupt'],a:0,why:'127.0.0.1 inside a container is the container itself. Set DATABASE_URL to use db.'},
  {t:'term',title:'Incident 3 of 5',intro:'You restored your laptop from a backup, and now SSH fails.',host:'luke@laptop',cmds:[{c:'ssh lat',out:`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
[[Permissions 0644 for '/home/luke/.ssh/id_ed25519' are too open.]]
This private key will be ignored.`}],need:[0],q:'Fix?',o:['chmod 600 ~/.ssh/id_ed25519','chmod 777 ~/.ssh','Run sudo ssh lat','Generate a key every day'],a:0,why:'The backup reset the file mode. 600 makes it readable by you alone, and SSH accepts it again.'},
  {t:'term',title:'Incident 4 of 5',intro:'docker compose up fails for the web app.',cmds:[{c:'docker compose up -d web',out:'[[Error response from daemon: driver failed programming external connectivity: Bind for 0.0.0.0:3000 failed: port is already allocated]]'},{c:'sudo ss -tlnp | grep :3000',out:'LISTEN 0 511 0.0.0.0:3000 0.0.0.0:* users:(("[[node]]",pid=[[4120]],fd=21))'}],need:[0,1],q:'What do you do?',o:['Stop the old node process, or map the container to a different host port','Reinstall Docker','Change the image tag','Reboot the router'],a:0,why:'A leftover dev server holds port 3000. kill 4120, or use "3001:3000" in compose.yaml.'},
  {t:'term',title:'Incident 5 of 5',intro:'You just committed, and something looks off. You have not pushed yet.',cmds:[{c:'git log --oneline -2',out:`[[9e1d2c4]] (HEAD -> main) Add worker config
4b7a0f1 (origin/main) Update podcast feed`},{c:'git show --stat HEAD',out:`commit 9e1d2c4
    Add worker config

 [[.env]]           | 2 ++
 wrangler.toml  | 8 ++++++++`}],need:[0,1],q:'.env holds your Cloudflare token. Best fix before pushing?',o:['git reset --soft HEAD~1, add .env to .gitignore, unstage it, and commit again','Push now and delete it later','Rename .env to env.txt','Make the repo public'],a:0,why:'It has not left your machine yet, so rewriting this one local commit is safe. Once pushed, the token would need rotating.'}
 ]}
]}

]});
