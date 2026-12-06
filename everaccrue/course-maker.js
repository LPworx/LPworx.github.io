/* everaccrue course: Maker Boards. Pin numbers assume a classic ESP32 DevKit, an Arduino Uno R3, and a Raspberry Pi 4 or 5. */
(window.COURSES=window.COURSES||[]).push({id:'maker',title:'Maker Boards',badge:'c_hw',units:[

{id:'hw-pick',tag:'Unit 1',title:'Pick a Board',sub:'Microcontrollers versus tiny computers',lessons:[
 {id:'hw-boards',title:'Brains on a Board',blurb:'ESP32, Arduino, Raspberry Pi',goal:'Pick the right board for a project in seconds.',steps:[
  {t:'read',title:'Two kinds of brains',body:`<p>A <b>microcontroller</b>, like an Arduino Uno, ESP32, or Raspberry Pi Pico, runs one program with no operating system. It boots instantly, sips power, and talks straight to pins.</p><p>A <b>single board computer</b>, like a Raspberry Pi 5, is a full Linux computer. It runs many programs, Docker, and a desktop, but needs more power and a proper shutdown.</p>`},
  {t:'match',q:'Match each board to what it is known for.',pairs:[['Arduino Uno R3','5 V classic with a huge beginner community'],['ESP32','Built in Wi-Fi and Bluetooth, 3.3 V'],['Raspberry Pi 5','Full Linux computer with HDMI and USB'],['Raspberry Pi Pico','Cheap microcontroller from the Pi makers']],why:'Uno for learning at 5 V, ESP32 for connected gadgets, Pi for Linux jobs, Pico for cheap control.'},
  {t:'rapid',q:'Which board fits the project?',buckets:['Arduino Uno','ESP32','Raspberry Pi'],cards:[['Battery Wi-Fi temperature sensor','',1,'Wi-Fi plus deep sleep makes the ESP32 the classic pick.'],['Run Pi-hole and a Docker container','',2,'Docker needs Linux.'],['Teach a kid to blink an LED with 5 V parts','',0,'The Uno is forgiving and works at 5 V.'],['Home Assistant sensor with ESPHome','',1,'ESPHome was built for ESP chips.'],['Camera running a vision model','',2,'Heavy compute and a camera port.'],['Bluetooth button for your phone','',1,'Bluetooth is built in.']]},
  {t:'choice',q:'You pull the power on each board mid task. Which one can corrupt its storage?',o:['Raspberry Pi, since Linux may be writing to the SD card','Arduino Uno','ESP32','None of them'],a:0,why:'Microcontrollers just restart. A Pi can catch its SD card mid write, so shut it down first.'},
  {t:'choice',q:'Which boots and runs your code in under a second?',o:['A microcontroller like the ESP32','A Raspberry Pi 5 running Raspberry Pi OS','Both take about a minute','Neither'],a:0,why:'No operating system to load. Power on and your loop is running.'}
 ]},
 {id:'hw-esp32',title:'Meet the ESP32',blurb:'Pins, buttons and variants',goal:'Read an ESP32 dev board and avoid its trick pins.',steps:[
  {t:'explore',title:'Read the dev board',intro:'These are the labels printed on a typical ESP32 DevKit. Tap each one.',code:[['ESP32-WROOM-32','mod'],['     '],['EN','en'],['   '],['BOOT','boot'],['\n'],['3V3','v3'],['   '],['GND','gnd'],['   '],['VIN','vin'],['\n'],['GPIO2','g2'],['   '],['GPIO34','g34'],['   '],['CP2102','usb']],tips:{mod:['Module','The metal can holds the ESP32 chip, its flash memory, and the antenna trace.'],en:['EN button','Reset. Restarts your program.'],boot:['BOOT button','Holds GPIO0 low at reset so the chip waits for new code.'],v3:['3V3','3.3 V out from the board’s regulator. Logic runs at this voltage.'],gnd:['GND','Ground. Every part in a circuit must share it.'],vin:['VIN','Power in, usually 5 V from USB, before the regulator.'],g2:['GPIO2','On many dev boards this drives the small onboard LED.'],g34:['GPIO34','Input only on the classic ESP32. Pins 34 to 39 cannot drive anything.'],usb:['USB chip','Turns USB into serial for uploads. Usually a CP2102 or CH340, which may need a driver.']}},
  {t:'choice',q:'You wire an LED to GPIO35 and it never lights. Why?',o:['GPIO34 to 39 are input only on the classic ESP32','The LED needs Wi-Fi','GPIO35 is a 5 V pin','You need a second ground'],a:0,why:'Those pins can read signals but cannot output. Move the LED to an output capable pin.'},
  {t:'match',q:'Match each ESP32 variant to its strength.',pairs:[['ESP32 classic','The original dual core, with Bluetooth Classic'],['ESP32-S3','Native USB and vector instructions for AI'],['ESP32-C3','Small, cheap, single core RISC-V'],['ESP32-C6','Wi-Fi 6 plus Thread and Zigbee']],why:'Same family, different jobs. The C6 is the pick for Matter and Thread smart home gear.'},
  {t:'choice',q:'Your classic ESP32 cannot read the sensor on GPIO25 while Wi-Fi is on. Why?',o:['GPIO25 is an ADC2 pin, and ADC2 is busy while Wi-Fi runs. Use an ADC1 pin like GPIO34','Analog sensors need 5 V','Wi-Fi switches off every pin','GPIO25 is output only'],a:0,why:'On the classic ESP32, analog reads with Wi-Fi on need ADC1 pins, GPIO32 to 39.'},
  {t:'choice',q:'Your ESP32 cannot see your home network, but your phone can. The router only offers 5 GHz. Why?',o:['Most ESP32 chips only support 2.4 GHz Wi-Fi','The password is too long','The ESP32 needs Ethernet first','Routers block microcontrollers'],a:0,why:'The classic, S3, C3 and C6 are 2.4 GHz only. Keep a 2.4 GHz network for your gadgets.'}
 ]}
]},

{id:'hw-elec',tag:'Unit 2',title:'Electricity',sub:'Volts, amps and wiring',lessons:[
 {id:'hw-ohm',title:'Volts, Amps, Ohms',blurb:'Ohm’s law with real LEDs',goal:'Pick a safe resistor for an LED without guessing.',steps:[
  {t:'read',title:'Push, flow and squeeze',body:`<p><b>Voltage</b>, in volts, is the push. <b>Current</b>, in amps or milliamps, is how much flows. <b>Resistance</b>, in ohms, limits the flow.</p><p>They are tied together by <b>Ohm’s law</b>: <code>V = I × R</code>. An LED has almost no resistance of its own, so it always needs a resistor in series.</p>`},
  {t:'match',q:'Match each unit to what it measures.',pairs:[['Volt (V)','Electrical push'],['Amp (A)','How much current flows'],['Ohm (Ω)','Resistance to flow'],['Watt (W)','Power, volts times amps']],why:'Volts push, amps flow, ohms resist, watts are the work done.'},
  {t:'input',q:'A 330 Ω resistor has 3.3 V across it. How many milliamps flow?',accept:['10','10ma'],num:true,ph:'mA',hint:'I = V ÷ R gives amps. Multiply by 1000 for mA.',why:'3.3 ÷ 330 = 0.01 A, which is 10 mA.'},
  {t:'sim',k:'ohm'},
  {t:'choice',q:'Which LED leg goes toward positive?',o:['The longer leg, the anode','The shorter leg, the cathode','Either, LEDs do not care','The leg by the flat side'],a:0,why:'Current flows anode to cathode. The flat edge on the rim marks the cathode.'},
  {t:'choice',q:'A USB charger is rated 5 V at 2 A. How many watts can it supply?',o:['10 W','7 W','2.5 W','3 W'],a:0,why:'Watts are volts times amps: 5 × 2 = 10 W.'}
 ]},
 {id:'hw-bread',title:'The Breadboard',blurb:'Which holes connect',goal:'Build circuits on a breadboard without mystery shorts.',steps:[
  {t:'read',title:'Hidden metal strips',body:`<p>Inside a breadboard, each numbered column of five holes, <b>a to e</b>, is one metal strip. <b>f to j</b> is a separate strip. The center gap splits them so chips can straddle it.</p><p>The long <b>rails</b> along the edges carry power, marked +, and ground, marked −.</p>`},
  {t:'sim',k:'board'},
  {t:'choice',q:'An LED sits with its legs in c10 and d10. What happens?',o:['Nothing lights, because both legs are on the same strip','It lights normally','It blinks','It glows twice as bright'],a:0,why:'Both legs share one strip, so current bypasses the LED. Put the legs in different columns.'},
  {t:'choice',q:'The ESP32 and a sensor run from different supplies, and nothing works. What is usually missing?',o:['A shared ground between them','A second ESP32','More resistors','Thicker wire'],a:0,why:'Signals are measured against ground. Without a common ground, 3.3 V on one side means nothing to the other.'},
  {t:'order',q:'Order a safe build.',items:['Unplug power','Place the parts on the breadboard','Run the power and ground wires','Check for shorts between + and −','Plug in power and test'],why:'Wire everything cold, check, then power up. Most dead boards die from a live wiring slip.'}
 ]},
 {id:'hw-levels',title:'3.3 V versus 5 V',blurb:'Logic levels and dividers',goal:'Connect 5 V parts to 3.3 V boards without frying pins.',steps:[
  {t:'read',title:'Two voltage worlds',body:`<p>ESP32 and Raspberry Pi pins run at <b>3.3 V</b> and are <b>not 5 V tolerant</b>. Arduino Uno and Mega pins run at <b>5 V</b>.</p><p>A 5 V signal into a 3.3 V pin can damage it for good. Scale it down first.</p>`},
  {t:'rapid',q:'3.3 V or 5 V logic?',buckets:['3.3 V','5 V'],cards:[['ESP32','',0,'All ESP32 chips are 3.3 V.'],['Arduino Uno R3','',1,'The classic 5 V board.'],['Raspberry Pi 5 GPIO','',0,'Every Pi GPIO is 3.3 V.'],['Raspberry Pi Pico','',0,'The RP2040 is a 3.3 V chip.'],['Arduino Mega 2560','',1,'Same 5 V family as the Uno.'],['ESP32-C3','',0,'Still 3.3 V.']]},
  {t:'choice',q:'A 5 V sensor output connects straight to a Raspberry Pi GPIO. What is the risk?',o:['5 V can permanently damage the Pi’s 3.3 V pin','None, the Pi converts it','The sensor runs slower','Wi-Fi drops out'],a:0,why:'There is no protection on Pi GPIO. Use a level shifter or a divider.'},
  {t:'choice',q:'A divider feeds 5 V through R1 = 10 kΩ and R2 = 20 kΩ. Vout = 5 × R2 ÷ (R1 + R2). What is Vout?',o:['About 3.3 V','About 1.7 V','5 V','10 V'],a:0,why:'5 × 20 ÷ 30 = 3.33 V, right at a safe 3.3 V level.'},
  {t:'match',q:'Match each part to its job.',pairs:[['Voltage divider','Two resistors that scale a signal down'],['Level shifter','A chip that translates signals both ways'],['Regulator','Turns a 5 V supply into steady 3.3 V'],['Common ground','The shared reference every signal needs']],why:'Dividers for slow one way signals, shifters for buses like I2C.'},
  {t:'choice',q:'Can an ESP32 pin power a 5 V relay coil directly?',o:['No. Use a transistor or a relay module with a driver','Yes, any pin can power anything','Only GPIO2','Only through VIN'],a:0,why:'A pin gives a few milliamps at 3.3 V. A coil needs more, plus a flyback diode for the spike when it switches off.'}
 ]}
]},

{id:'hw-code',tag:'Unit 3',title:'Code Meets Hardware',sub:'Outputs, inputs and PWM',lessons:[
 {id:'hw-blink',title:'Blink',blurb:'Your first sketch',goal:'Read, fix and upload an Arduino sketch.',steps:[
  {t:'explore',title:'Read the sketch',intro:'Arduino code runs on the Uno and, with the ESP32 add-on, on the ESP32. Tap each part.',code:[['void setup()','setup'],[' {\n  '],['pinMode(2, OUTPUT)','pm'],[';\n  '],['Serial.begin(115200)','ser'],[';\n}\n\n'],['void loop()','loop'],[' {\n  '],['digitalWrite(2, HIGH)','dw'],[';\n  '],['delay(500)','dl'],[';\n  digitalWrite(2, LOW);\n  delay(500);\n}']],tips:{setup:['setup()','Runs once when the board powers on or resets.'],pm:['pinMode','Makes pin 2 an output. On many ESP32 dev boards that is the onboard LED.'],ser:['Serial.begin','Opens the USB serial link at 115200 baud, for debug messages.'],loop:['loop()','Runs over and over, forever, after setup finishes.'],dw:['digitalWrite','Sets the pin HIGH, which is 3.3 V on an ESP32, and lights the LED.'],dl:['delay','Pauses 500 milliseconds. The board does nothing else meanwhile.']}},
  {t:'choice',q:'How many times does setup() run?',o:['Once, at power on or reset','Forever','Every 500 ms','Never'],a:0,why:'setup() prepares pins and connections. loop() does the repeating work.'},
  {t:'blank',q:'Blink once every 2 seconds: on 1 second, off 1 second. Fill the blanks in order.',code:`void setup() {
  pinMode(2, {0});
}
void loop() {
  digitalWrite(2, {1});
  delay({2});
  digitalWrite(2, LOW);
  delay(1000);
}`,blanks:[['OUTPUT','INPUT','HIGH','5V'],['HIGH','ON','1000','OUTPUT'],['1000','1','1s','ON']],hints:['The pin drives an LED.','Arduino uses HIGH and LOW.','delay() counts milliseconds.'],why:'One second is 1000 milliseconds. HIGH turns it on, LOW turns it off.'},
  {t:'term',host:'Serial Monitor',intro:'You uploaded the sketch. Open the Serial Monitor.',cmds:[{c:'open at 9600 baud',out:'[[⸮⸮⸮x⸮⸮⸮f⸮⸮]]'},{c:'switch to 115200 baud',out:`Booting...
LED on
LED off`}],need:[0,1],q:'Why was the first output garbage?',o:['The baud rate did not match Serial.begin(115200)','The LED was off','The USB cable was upside down','The code has a typo'],a:0,why:'Both ends must agree on the speed. Garbled characters almost always mean a baud mismatch.'},
  {t:'spot',q:'This sketch never blinks. Tap the bug.',lines:['void setup() {','  pinMode(2, INPUT);','}','void loop() {','  digitalWrite(2, HIGH);','  delay(500);','  digitalWrite(2, LOW);','  delay(500);','}'],bad:1,hint:'Look at how the pin is set up.',why:'An input pin cannot drive an LED. It must be OUTPUT.'}
 ]},
 {id:'hw-input',title:'Buttons and Sensors',blurb:'Pull-ups and analog reads',goal:'Read a button reliably and turn a sensor voltage into a number.',steps:[
  {t:'read',title:'Floating pins lie',body:`<p>An input pin connected to nothing <b>floats</b> and reads random noise. A <b>pull-up</b> resistor holds it HIGH until a button connects it to ground.</p><p><code>pinMode(pin, INPUT_PULLUP)</code> turns on a pull-up built into the chip, so you need no extra resistor.</p>`},
  {t:'choice',q:'A button runs from GPIO4 to GND, with pinMode(4, INPUT_PULLUP). What does digitalRead(4) return while it is pressed?',o:['LOW','HIGH','It depends on Wi-Fi','A random number'],a:0,why:'Pressed connects the pin to ground, so it reads LOW. Released, the pull-up makes it HIGH.'},
  {t:'choice',q:'One press registers as five. What is happening?',o:['Contact bounce. Debounce in code or with a capacitor','The ESP32 is too fast to work','The button is broken','The button needs 5 V'],a:0,why:'Metal contacts chatter for a few milliseconds. Ignore changes for about 20 ms after the first one.'},
  {t:'read',title:'Voltage to numbers',body:`<p>An <b>ADC</b>, analog to digital converter, turns a voltage into a number. The ESP32 gives <b>0 to 4095</b> for about 0 to 3.3 V. The Arduino Uno gives <b>0 to 1023</b> for 0 to 5 V.</p>`},
  {t:'input',q:'On an ESP32, analogRead returns 2048. Roughly what voltage is on the pin?',accept:['1.65','1.6','1.7','1.65v','1.6v','1.7v'],ph:'Volts',hint:'2048 is about half of 4095. What is half of 3.3?',why:'Around 1.65 V. The ESP32 ADC is not perfectly linear, so calibrate if precision matters.'},
  {t:'input',q:'An Arduino Uno reads 512 on A0. About how many volts is that?',accept:['2.5','2.5v'],ph:'Volts',hint:'512 is half of 1023, and the Uno measures up to 5 V.',why:'About 2.5 V, half of the 5 V range.'}
 ]},
 {id:'hw-pwm',title:'PWM and Motion',blurb:'Dimming, servos and motors',goal:'Fade an LED with PWM and drive motors safely.',steps:[
  {t:'read',title:'Fake analog, real fast',body:`<p>Digital pins are only on or off. <b>PWM</b>, pulse width modulation, flips a pin hundreds of times per second. The share of time it is on, the <b>duty cycle</b>, sets the average power.</p><p>An LED looks dimmer, a motor spins slower, and nothing in between ever sees a middle voltage.</p>`},
  {t:'sim',k:'pwm'},
  {t:'choice',q:'What sets a hobby servo’s position?',o:['The width of a pulse sent about 50 times a second, roughly 1 to 2 ms','The voltage level','How long you hold a button','The wire color'],a:0,why:'Around 1 ms is one end, 1.5 ms is the middle, 2 ms is the other end.'},
  {t:'choice',q:'Your servo jitters, and the ESP32 resets whenever it moves. Best fix?',o:['Power the servo from its own 5 V supply and share ground','Use thinner wire','Add more delay() calls','Run it from the 3V3 pin'],a:0,why:'Motors pull current spikes that sag the board’s supply and trigger resets.'},
  {t:'multi',q:'What does a DC motor need that an LED does not?',o:['A driver, like a MOSFET or H-bridge board','A flyback diode for the spike when it stops','Enough current from a separate supply','A Wi-Fi connection','An SD card'],a:[0,1,2],why:'Pins cannot supply motor current, and a stopping motor kicks back a voltage spike.'}
 ]}
]},

{id:'hw-net',tag:'Unit 4',title:'Connected Gadgets',sub:'Buses and Wi-Fi',lessons:[
 {id:'hw-bus',title:'I2C, SPI, UART',blurb:'How chips talk',goal:'Wire an I2C sensor and find it on the bus.',steps:[
  {t:'read',title:'Three common languages',body:`<p><b>I2C</b> uses two shared wires, SDA for data and SCL for clock. Each device has an address, like <code>0x76</code>.</p><p><b>SPI</b> is faster but needs more wires, plus one chip select line per device. <b>UART</b> is a simple pair, TX and RX, between two devices.</p>`},
  {t:'match',q:'Match each bus to how it works.',pairs:[['I2C','Two shared wires, devices have addresses'],['SPI','Clock, data lines, and a select per device'],['UART','TX to RX, one partner'],['GPIO','A single on or off pin']],why:'I2C for many slow sensors, SPI for fast displays and SD cards, UART for GPS modules and debug.'},
  {t:'match',q:'Wire a BME280 I2C sensor to a classic ESP32 DevKit, using the default pins.',pairs:[['VCC','3V3'],['GND','GND'],['SDA','GPIO21'],['SCL','GPIO22']],why:'GPIO21 and 22 are the default I2C pins on the classic ESP32. Power it from 3V3, not 5 V.'},
  {t:'choice',q:'Which UART wiring between two boards is right?',o:['TX to RX, and RX to TX','TX to TX, and RX to RX','Only TX in both directions','SDA to SCL'],a:0,why:'One side’s talk is the other side’s listen, so the wires cross.'},
  {t:'term',host:'luke@raspberrypi',intro:'Scan the Pi’s I2C bus for devices.',cmds:[{c:'i2cdetect -y 1',out:`     0  1  2  3  4  5  6  7  8  9  a  b  c  d  e  f
00:          -- -- -- -- -- -- -- -- -- -- -- -- --
10: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
20: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
30: -- -- -- -- -- -- -- -- -- -- -- -- [[3c]] -- -- --
40: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
50: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
60: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
70: -- -- -- -- -- -- [[76]] --`}],need:[0],q:'What is on the bus?',o:['Two devices, at 0x3c and 0x76','One device at address 1','No devices','76 devices'],a:0,why:'0x3c is a common OLED display address, and 0x76 is a common BME280 address.'}
 ]},
 {id:'hw-wifi',title:'ESP32 Online',blurb:'Wi-Fi, MQTT and Home Assistant',goal:'Get sensor data off the board and onto your home network.',steps:[
  {t:'read',title:'A tiny network citizen',body:`<p>An ESP32 joins Wi-Fi like a phone does and gets a private IP from your router. From there it can serve a small web page, publish readings to an <b>MQTT</b> broker, or let <b>ESPHome</b> handle everything for Home Assistant.</p>`},
  {t:'order',q:'Order one cycle of a battery Wi-Fi sensor.',items:['Connect to Wi-Fi with the network name and password','Get an IP address from the router by DHCP','Read the sensor','Publish the reading to the MQTT broker','Deep sleep until the next reading'],why:'Wake, connect, measure, send, sleep. The radio is on for only a few seconds.'},
  {t:'match',q:'Match each MQTT term to its meaning.',pairs:[['Broker','The post office that routes messages'],['Topic','An address like home/garage/temp'],['Publish','Send a reading to a topic'],['Subscribe','Receive every message on a topic']],why:'Sensors publish, dashboards subscribe, and the broker, often Mosquitto, sits in the middle.'},
  {t:'choice',q:'A battery sensor reports every 10 minutes. How does it last for months?',o:['Deep sleep between readings, where the chip draws microamps','A bigger antenna','Leaving Wi-Fi on nonstop','Turning off only the ADC'],a:0,why:'Wi-Fi draws a lot of current, so the trick is to keep it off as much as possible.'},
  {t:'choice',q:'What does ESPHome let you do?',o:['Describe a device in YAML and get firmware that shows up in Home Assistant','Run Linux on an ESP32','Charge batteries faster','Skip Wi-Fi setup forever'],a:0,why:'A few lines of YAML replace hundreds of lines of C++.'},
  {t:'choice',q:'Your ESP32 serves a page at http://192.168.1.57. Why can’t you open it from work?',o:['It is a private address behind your home router’s NAT','ESP32s block phones','The page is too big','Port 80 is broken'],a:0,why:'Same idea as the Networking course’s Home Lab unit: reach it through Tailscale or a tunnel, not an open port.'}
 ]}
]},

{id:'hw-pi',tag:'Unit 5',title:'Raspberry Pi',sub:'A Linux computer with pins',lessons:[
 {id:'hw-pisetup',title:'Pi Setup',blurb:'Imager, SSH and power',goal:'Set up a Pi with no monitor and reach it over SSH.',steps:[
  {t:'read',title:'No screen needed',body:`<p><b>Raspberry Pi Imager</b> writes Raspberry Pi OS to a microSD card, and lets you preset the hostname, user, Wi-Fi and SSH before first boot.</p><p>That makes the Pi <b>headless</b>: no monitor or keyboard. You control it from your laptop over SSH.</p>`},
  {t:'term',host:'luke@latitude',intro:'Connect to the new Pi from your laptop. Example output.',cmds:[{c:'ssh luke@raspberrypi.local',out:`Linux raspberrypi 6.6 aarch64
[[luke@raspberrypi:~ $]]`},{c:'hostname -I',out:'192.168.1.42'},{c:'vcgencmd measure_temp',out:"temp=48.2'C"}],need:[0,1],q:'How did raspberrypi.local find the Pi with no DNS record?',o:['mDNS: devices answer for .local names on the local network','Cloudflare added the record','It guessed the IP','The router emailed it'],a:0,why:'Multicast DNS lets a device announce its own name on your LAN. It does not work over the internet.'},
  {t:'choice',q:'Your Pi 5 shows low voltage warnings and random crashes. Usual cause?',o:['A weak power supply or thin cable. Use the official 27 W supply','The SD card is too big','Wi-Fi interference','Too many SSH sessions'],a:0,why:'The Pi 5 wants 5 V at up to 5 A. Phone chargers often sag under load.'},
  {t:'choice',q:'What is the best way to turn off a Pi?',o:['Run sudo shutdown now, then unplug','Pull the plug','Hold the reset pin','Close the SSH window'],a:0,why:'Shutting down first lets Linux finish writing to the card.'},
  {t:'multi',q:'Which make a Pi a good always on home server?',o:['Boot from an SSD instead of a microSD card','A solid power supply','A case with cooling','Running it at 90°C','Unplugging it nightly'],a:[0,1,2],why:'SSDs survive constant writes far better than SD cards, and stable power and cooling prevent most crashes.'}
 ]},
 {id:'hw-pigpio',title:'Pi GPIO with Python',blurb:'gpiozero and pin numbers',goal:'Wire an LED and button to the Pi and control them from Python.',steps:[
  {t:'read',title:'Two ways to count pins',body:`<p>The Pi’s 40 pin header has two numbering schemes: <b>physical</b> positions, 1 to 40, and <b>GPIO</b> numbers, also called BCM numbers.</p><p>The <code>gpiozero</code> Python library uses GPIO numbers. Run <code>pinout</code> on the Pi to see the map.</p>`},
  {t:'input',q:'Your LED is wired to physical pin 11, which is GPIO17. What number goes in LED( )?',accept:['17'],num:true,ph:'Number',hint:'gpiozero uses GPIO numbers, not physical positions.',why:'LED(17). Mixing up the two schemes is the most common Pi wiring bug.'},
  {t:'blank',q:'The button is on GPIO2. Light the LED only while the button is held.',code:`from gpiozero import LED, Button
from signal import pause

led = LED(17)
button = Button({0})
button.when_pressed = led.{1}
button.when_released = led.{2}
pause()`,blanks:[['2','3','pin2','BOARD2'],['on','off','toggle','blink'],['off','on','close','stop']],hints:['Use the GPIO number.','Pressed should light it.','Released should turn it off.'],why:'gpiozero wires events to actions in one line each. pause() keeps the script alive.'},
  {t:'choice',q:'Why does Button() work with no resistor on the breadboard?',o:['gpiozero turns on an internal pull-up by default','Python does not need resistors','The Pi runs at 5 V','GPIO2 is a ground pin'],a:0,why:'Same pull-up idea as INPUT_PULLUP on the Arduino, switched on for you.'},
  {t:'spot',q:'One line in this wiring plan can destroy a pin. Tap it.',lines:['LED anode → 330 Ω → GPIO17','LED cathode → GND','Button → GPIO2 and GND','Sensor OUT, a 5 V signal → GPIO27','Sensor VCC → 5V pin'],bad:3,hint:'Pi pins are 3.3 V only.',why:'A 5 V signal into GPIO27 can kill it. Add a divider or level shifter. Powering the sensor from the 5V pin is fine.'}
 ]},
 {id:'hw-boss',boss:true,badge:'hwboss',win:'Bench saved',lose:'The bench won',title:'Workbench Disaster',blurb:'Three hearts, five incidents',goal:'Fix five hardware failures before you lose all three hearts.',steps:[
  {t:'read',title:'Saturday on the bench',body:`<p>Every project on your bench is misbehaving. You have <b>three hearts</b>, and every wrong call costs one.</p><p>Run the commands and read the output before you answer.</p>`},
  {t:'term',title:'Incident 1 of 5',host:'luke@latitude',intro:'Your new ESP32 does not show up as a port when you plug it in.',cmds:[{c:'ls /dev/ttyUSB*',out:"ls: cannot access '/dev/ttyUSB*': [[No such file or directory]]"},{c:'lsusb',out:`Bus 001 Device 002: ID 8087:8001 Intel Corp. Integrated Hub
Bus 002 Device 003: ID 0bda:0129 Realtek Card Reader
[[(nothing new appears when the board is plugged in)]]`}],need:[0,1],q:'Most likely cause?',o:['A charge only USB cable with no data wires','The ESP32 is out of Wi-Fi range','Wrong baud rate','A typo in the sketch'],a:0,why:'If the computer never sees a USB device, suspect the cable first. Many cables only carry power.'},
  {t:'term',title:'Incident 2 of 5',host:'luke@latitude',intro:'The port shows up now, but the upload fails.',cmds:[{c:'pio run -t upload',out:`Connecting........_____....._____
[[A fatal error occurred: Failed to connect to ESP32: Timed out waiting for packet header]]`}],need:[0],q:'What gets it uploading?',o:['Hold BOOT while it says Connecting, then release','Restart the Wi-Fi router','Add a resistor to GPIO2','Use a bigger SD card'],a:0,why:'Some boards do not enter download mode on their own. BOOT holds GPIO0 low so the chip waits for code.'},
  {t:'term',title:'Incident 3 of 5',host:'Serial Monitor',intro:'Your servo project restarts every time the arm moves.',cmds:[{c:'move the servo',out:`Servo to 90
[[Brownout detector was triggered]]

ets Jun  8 2016 00:22:57
rst:0xc (SW_CPU_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)`}],need:[0],q:'What fixes it?',o:['Give the servo its own 5 V supply with a shared ground','Lower the baud rate','Use INPUT_PULLUP','Flash the sketch again'],a:0,why:'The servo’s current spike sags the supply, the chip sees low voltage and resets itself.'},
  {t:'term',title:'Incident 4 of 5',host:'luke@raspberrypi',intro:'The Pi crashes a few times a day.',cmds:[{c:'vcgencmd get_throttled',out:'throttled=[[0x50005]]'},{c:'dmesg | grep -i voltage',out:'[  112.4] hwmon hwmon1: [[Undervoltage detected!]]'}],need:[0,1],q:'Why does it keep crashing?',o:['Under voltage from the power supply, so it is being throttled','The SD card is too fast','Too many GPIO pins are in use','SSH is out of date'],a:0,why:'0x50005 means under voltage now and since boot, with throttling. Swap in a proper supply and cable.'},
  {t:'term',title:'Incident 5 of 5',host:'luke@raspberrypi',intro:'Your new BME280 does not respond.',cmds:[{c:'i2cdetect -y 1',out:`     0  1  2  3  4  5  6  7  8  9  a  b  c  d  e  f
00:          -- -- -- -- -- -- -- -- -- -- -- -- --
...
70: -- -- -- -- -- -- -- --   [[(empty)]]`},{c:'cat wiring.txt',out:`BME280 VCC → 3V3 (pin 1)
BME280 GND → GND (pin 6)
BME280 SDA → [[GPIO3 (pin 5)]]
BME280 SCL → [[GPIO2 (pin 3)]]`}],need:[0,1],q:'Why is the bus empty?',o:['SDA and SCL are swapped. SDA belongs on GPIO2 and SCL on GPIO3','The sensor needs 5 V','I2C only works on ESP32','The address is too high'],a:0,why:'On the Pi, GPIO2 at pin 3 is SDA and GPIO3 at pin 5 is SCL. Swap the two wires and 0x76 appears.'}
 ]}
]}

]});
