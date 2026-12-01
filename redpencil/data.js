/* Red Pencil: static content (skills, question bank, guide, ranks, badges). */
const SKILLS = [
  {id:"structure", name:"Sentence anatomy", g:"S+V", grp:"Foundations"},
  {id:"flow", name:"Sentence flow", g:"~", grp:"Foundations"},
  {id:"voice", name:"Active / passive", g:"act", grp:"Foundations"},
  {id:"commas", name:"Commas", g:",", grp:"Punctuation"},
  {id:"semicolons", name:"Semicolons & colons", g:";:", grp:"Punctuation"},
  {id:"apostrophes", name:"Apostrophes", g:"’", grp:"Punctuation"},
  {id:"hyphens", name:"Hyphens", g:"-", grp:"Punctuation"},
  {id:"caps", name:"Capitalization", g:"Aa", grp:"Punctuation"},
  {id:"agreement", name:"Subject–verb", g:"s/v", grp:"Grammar"},
  {id:"pronouns", name:"I / me", g:"I·me", grp:"Grammar"},
  {id:"whowhom", name:"Who / whom", g:"wh", grp:"Grammar"},
  {id:"modifiers", name:"Modifiers", g:"↷", grp:"Grammar"},
  {id:"parallel", name:"Parallel structure", g:"∥", grp:"Grammar"},
  {id:"tense", name:"Verb tense", g:"tns", grp:"Grammar"},
  {id:"laylie", name:"Lay / lie & verbs", g:"vb", grp:"Word choice"},
  {id:"confused", name:"Confused words", g:"≠", grp:"Word choice"},
  {id:"fewerless", name:"Fewer / less", g:"#", grp:"Word choice"}
];
const SKILL = Object.fromEntries(SKILLS.map(s=>[s.id,s]));
const TYPES = ["Simple","Compound","Complex","Compound-complex"];

const SEED = [
 {id:"c1",skill:"commas",type:"mc",prompt:"Which sentence uses commas correctly?",choices:["After dinner we walked, to the park.","After dinner, we walked to the park.","After, dinner we walked to the park."],answer:1,explain:"An introductory phrase is usually followed by a comma. Never put a comma between a verb and where it's going."},
 {id:"c2",skill:"commas",type:"spot",prompt:"Find the error, if there is one.",parts:["My brother,"," who lives in Provo,"," is visiting"," next week."],answer:-1,explain:"No error. \"who lives in Provo\" is extra information about one specific brother, so it gets commas on both sides."},
 {id:"c3",skill:"commas",type:"mc",prompt:"Which avoids a comma splice?",choices:["I called Sam, he didn't answer.","I called Sam; he didn't answer.","I called Sam he didn't answer."],answer:1,explain:"Two independent clauses can't be joined with just a comma. Use a period, a semicolon, or a comma plus and/but/so."},
 {id:"a1",skill:"apostrophes",type:"mc",prompt:"The ___ budget was approved on Tuesday.",choices:["countys","county's","countys'"],answer:1,explain:"One county owns the budget: singular possessive is 's."},
 {id:"a2",skill:"apostrophes",type:"spot",prompt:"Find the error, if there is one.",parts:["The dog wagged"," it's tail"," when we"," got home."],answer:1,fix:"The dog wagged its tail when we got home.",explain:"It's always means \"it is\" or \"it has.\" The possessive is its, with no apostrophe, like his and hers."},
 {id:"a3",skill:"apostrophes",type:"mc",prompt:"Both ___ reports were late.",choices:["auditor's","auditors'","auditors's"],answer:1,explain:"Plural noun ending in s (auditors) takes just an apostrophe for possession."},
 {id:"s1",skill:"agreement",type:"mc",prompt:"The list of items ___ on the desk.",choices:["is","are"],answer:0,explain:"The subject is list, not items. Ignore the \"of\" phrase when matching the verb."},
 {id:"s2",skill:"agreement",type:"spot",prompt:"Find the error, if there is one.",parts:["Neither the manager"," nor the clerks"," was told"," about the change."],answer:2,fix:"Neither the manager nor the clerks were told about the change.",explain:"With neither/nor and either/or, the verb agrees with the closer subject. Clerks is plural, so were."},
 {id:"s3",skill:"agreement",type:"mc",prompt:"Each of the students ___ a laptop.",choices:["have","has"],answer:1,explain:"Each is singular, so it takes has."},
 {id:"w1",skill:"whowhom",type:"mc",prompt:"___ did you invite?",choices:["Who","Whom"],answer:1,explain:"Answer it: \"You invited him.\" Him → whom. He → who."},
 {id:"w2",skill:"whowhom",type:"mc",prompt:"Give the extra ticket to ___ needs it most.",choices:["whoever","whomever"],answer:0,explain:"Inside the clause, whoever is the subject of \"needs.\" The clause's own job wins over the preposition \"to.\""},
 {id:"w3",skill:"whowhom",type:"spot",prompt:"Find the error, if there is one.",parts:["The candidate"," whom we believed"," was qualified"," withdrew."],answer:1,fix:"The candidate who we believed was qualified withdrew.",explain:"Strip out \"we believed\": \"who was qualified.\" It's the subject of was, so who."},
 {id:"p1",skill:"pronouns",type:"mc",prompt:"Dad took my brother and ___ fishing.",choices:["I","me","myself"],answer:1,explain:"Drop \"my brother and\": \"Dad took me fishing.\" Object → me."},
 {id:"p2",skill:"pronouns",type:"spot",prompt:"Find the error, if there is one.",parts:["Between you"," and I,"," the meeting"," ran long."],answer:1,fix:"Between you and me, the meeting ran long.",explain:"Between is a preposition, so it takes object pronouns: you and me."},
 {id:"p3",skill:"pronouns",type:"mc",prompt:"In formal writing: \"She is taller than ___.\"",choices:["me","I"],answer:1,explain:"Finish the thought: \"taller than I am.\" Me is common in speech; I is the formal choice."},
 {id:"f1",skill:"confused",type:"mc",prompt:"The new policy will ___ every department.",choices:["affect","effect"],answer:0,explain:"Affect is usually the verb (to influence). Effect is usually the noun (the result)."},
 {id:"f2",skill:"confused",type:"spot",prompt:"Find the error, if there is one.",parts:["If you're ready,"," we can leave"," sooner then"," we planned."],answer:2,fix:"If you're ready, we can leave sooner than we planned.",explain:"Than compares; then is about time or sequence."},
 {id:"f3",skill:"confused",type:"mc",prompt:"She was ___ to admit the mistake.",choices:["loath","loathe"],answer:0,explain:"Loath (adjective) means reluctant. Loathe (verb) means to hate."},
 {id:"m1",skill:"semicolons",type:"mc",prompt:"Which uses a semicolon correctly?",choices:["We visited three cities; Boise, Reno, and Provo.","The report was due Friday; however, it arrived Monday.","Although it rained; we hiked anyway."],answer:1,explain:"A semicolon joins two independent clauses. \"Although it rained\" is a dependent clause, and a list intro wants a colon."},
 {id:"m2",skill:"semicolons",type:"mc",prompt:"Which is punctuated correctly?",choices:["Bring three things: a tent, a stove, and water.","Bring: a tent, a stove, and water.","Bring three things; a tent, a stove, and water."],answer:0,explain:"A colon introduces a list only after an independent clause. \"Bring:\" splits a verb from its object."},
 {id:"m3",skill:"semicolons",type:"spot",prompt:"Find the error, if there is one.",parts:["The team included Ana, from Cedar City;"," Raj, from St. George;"," and Mei;"," from Hurricane."],answer:2,fix:"The team included Ana, from Cedar City; Raj, from St. George; and Mei, from Hurricane.",explain:"Semicolons separate list items that contain commas. Inside an item, keep the comma: \"Mei, from Hurricane.\""},
 {id:"d1",skill:"modifiers",type:"mc",prompt:"Which sentence is clear?",choices:["Walking to work, the rain soaked me.","Walking to work, I got soaked by the rain.","Walking to work, my umbrella broke."],answer:1,explain:"An opening -ing phrase describes whatever comes right after the comma. The rain and the umbrella weren't walking."},
 {id:"d2",skill:"modifiers",type:"mc",prompt:"In careful writing, which says she ate one cookie and no more?",choices:["She only ate one cookie.","She ate only one cookie."],answer:1,explain:"Put only right before the word it limits. \"Only ate\" technically limits the eating, not the number."},
 {id:"d3",skill:"modifiers",type:"spot",prompt:"Find the error, if there is one.",parts:["Having finished the audit,"," the files"," were archived"," by the team."],answer:1,fix:"Having finished the audit, the team archived the files.",explain:"Dangling modifier: the files didn't finish the audit. Put the team right after the comma."},
 {id:"l1",skill:"parallel",type:"mc",prompt:"Which is parallel?",choices:["She likes hiking, swimming, and to bike.","She likes hiking, swimming, and biking."],answer:1,explain:"Items in a list should share the same form: hiking, swimming, biking."},
 {id:"l2",skill:"parallel",type:"spot",prompt:"Find the error, if there is one.",parts:["The goals are"," to reduce costs,"," improving service,"," and to hire staff."],answer:2,fix:"The goals are to reduce costs, to improve service, and to hire staff.",explain:"Two items use \"to + verb,\" so the middle one must too."},
 {id:"l3",skill:"parallel",type:"mc",prompt:"Which is parallel?",choices:["Not only is it fast but also cheap.","It is not only fast but also cheap."],answer:1,explain:"What follows \"not only\" and \"but also\" should match: fast / cheap."},
 {id:"v1",skill:"laylie",type:"mc",prompt:"I'm going to ___ down for a nap.",choices:["lay","lie"],answer:1,explain:"Lie = recline (no object). Lay = put something down (needs an object)."},
 {id:"v2",skill:"laylie",type:"mc",prompt:"Yesterday she ___ on the couch all afternoon.",choices:["laid","lay","lied"],answer:1,explain:"The past tense of lie (recline) is lay. Laid is the past of lay (put). Lied means told an untruth."},
 {id:"v3",skill:"laylie",type:"spot",prompt:"Find the error, if there is one.",parts:["Please lay"," the reports"," on my desk"," before noon."],answer:-1,explain:"No error. You lay something (the reports) down."},
 {id:"n1",skill:"fewerless",type:"mc",prompt:"We had ___ volunteers this year.",choices:["fewer","less"],answer:0,explain:"Fewer for things you count one by one; less for amounts (less water, less time)."},
 {id:"n2",skill:"fewerless",type:"mc",prompt:"There's ___ traffic on Sundays.",choices:["less","fewer"],answer:0,explain:"Traffic is an uncountable mass, so less."},
 {id:"n3",skill:"fewerless",type:"spot",prompt:"Find the error, if there is one.",parts:["The new process"," takes less steps"," and saves"," time."],answer:1,fix:"The new process takes fewer steps and saves time.",explain:"Steps are countable, so fewer."},
 {id:"t1",skill:"tense",type:"spot",prompt:"Find the error, if there is one.",parts:["She walked in,"," sits down,"," and opened"," her laptop."],answer:1,fix:"She walked in, sat down, and opened her laptop.",explain:"Keep verbs in one time frame. The others are past, so sat."},
 {id:"t2",skill:"tense",type:"mc",prompt:"By next June, we ___ the new system for a year.",choices:["will use","will have been using","used"],answer:1,explain:"An ongoing action that will reach a point in the future uses future perfect progressive."},
 {id:"t3",skill:"tense",type:"mc",prompt:"If I ___ you, I'd take the job.",choices:["was","were"],answer:1,explain:"For imagined situations, English uses the subjunctive were for every subject."},

 {id:"h1",skill:"hyphens",type:"mc",prompt:"She is a ___ author.",choices:["well known","well-known"],answer:1,explain:"Two words working together as one adjective before a noun take a hyphen. After the noun, usually not: \"The author is well known.\""},
 {id:"h2",skill:"hyphens",type:"spot",prompt:"Find the error, if there is one.",parts:["The county hired"," a highly-qualified"," analyst"," last spring."],answer:1,fix:"The county hired a highly qualified analyst last spring.",explain:"Never hyphenate after an -ly adverb. \"Highly\" already clearly modifies \"qualified.\""},
 {id:"h3",skill:"hyphens",type:"mc",prompt:"Which is correct?",choices:["a two year old truck","a two-year old truck","a two-year-old truck"],answer:2,explain:"All three words form one adjective before \"truck,\" so hyphenate the whole chain. But: \"The truck is two years old.\""},
 {id:"h4",skill:"hyphens",type:"mc",prompt:"When her contract expired, she decided to ___ for another year.",choices:["resign","re-sign"],answer:1,explain:"Re-sign (sign again) needs the hyphen to avoid confusion with resign (quit)."},
 {id:"k1",skill:"caps",type:"mc",prompt:"Which is correct?",choices:["I called Mom last night.","I called my Mom last night."],answer:0,explain:"Mom used as a name is capitalized. After my, your, or our it's a common noun: \"my mom.\""},
 {id:"k2",skill:"caps",type:"spot",prompt:"Find the error, if there is one.",parts:["We met with"," the Mayor"," and Commissioner Lee"," on Tuesday."],answer:1,fix:"We met with the mayor and Commissioner Lee on Tuesday.",explain:"Capitalize a title only directly before a name (Commissioner Lee). On its own, it's lowercase: the mayor."},
 {id:"k3",skill:"caps",type:"mc",prompt:"Which is correct?",choices:["We drove South to St. George.","We drove south to St. George."],answer:1,explain:"Directions are lowercase. Capitalize them only as region names: \"She grew up in the South.\""},
 {id:"k4",skill:"caps",type:"spot",prompt:"Find the error, if there is one.",parts:["Our busiest season"," is Summer,"," when the parks"," fill up."],answer:1,fix:"Our busiest season is summer, when the parks fill up.",explain:"Seasons are lowercase unless they start a sentence or are part of a name (Summer Games)."},
 {id:"o1",skill:"voice",type:"mc",prompt:"Which sentence is in the passive voice?",choices:["The clerk filed the report.","The report was filed by the clerk.","The clerk is filing the report."],answer:1,explain:"Passive = a form of be + past participle (was filed). The doer moves to a by-phrase or disappears."},
 {id:"o2",skill:"voice",type:"mc",prompt:"Which is more direct?",choices:["Mistakes were made in the reconciliation.","Our team made mistakes in the reconciliation."],answer:1,explain:"Active voice names who did it. \"Mistakes were made\" hides the actor, which readers notice."},
 {id:"o3",skill:"voice",type:"mc",prompt:"When is passive voice the better choice?",choices:["When the doer is unknown or unimportant","When you want to sound formal","Never"],answer:0,explain:"\"The courthouse was built in 1932\" is fine. Who built it doesn't matter. Passive is a tool, not an error."},
 {id:"o4",skill:"voice",type:"spot",prompt:"Which part is in the passive voice?",parts:["The auditors arrived Monday,"," the files were reviewed,"," and we answered"," their questions."],answer:1,fix:"The auditors arrived Monday, reviewed the files, and asked us questions.",explain:"\"Were reviewed\" is passive in the middle of active verbs, so the sentence loses its actor. Keep one subject doing the actions."},
 {id:"st1",skill:"structure",type:"mc",prompt:"Which is an independent clause?",choices:["Because the budget was late","When we reviewed the numbers","The budget was late","Although nobody noticed"],answer:2,explain:"An independent clause has a subject, a verb, and a complete thought. Words like because, when, and although turn a clause into a dependent one."},
 {id:"st2",skill:"structure",type:"mc",prompt:"\"I finished the report, but the numbers changed.\" What type of sentence is this?",choices:TYPES,answer:1,explain:"Two independent clauses joined by a comma and a coordinating conjunction (but) make a compound sentence."},
 {id:"st3",skill:"structure",type:"mc",prompt:"\"Although it rained, we hiked to the overlook.\" What type of sentence is this?",choices:TYPES,answer:2,explain:"One dependent clause (Although it rained) plus one independent clause (we hiked…) makes a complex sentence."},
 {id:"st4",skill:"structure",type:"mc",prompt:"Which is a sentence fragment?",choices:["She left early.","Since she left early.","Leave early."],answer:1,explain:"\"Since she left early\" is a dependent clause standing alone. \"Leave early\" is complete: a command with an implied subject (you)."},
 {id:"st5",skill:"structure",type:"mc",prompt:"In \"The auditor who found the error got a bonus,\" what is \"who found the error\"?",choices:["An independent clause","A dependent (relative) clause","A prepositional phrase"],answer:1,explain:"It has a subject (who) and verb (found) but can't stand alone. It describes the auditor, so it's a relative clause."},
 {id:"st6",skill:"structure",type:"mc",prompt:"What is the subject of \"Behind the courthouse stands an old oak tree\"?",choices:["the courthouse","an old oak tree","stands"],answer:1,explain:"Ask who or what stands: the tree. \"Behind the courthouse\" is a prepositional phrase, and the subject never sits inside one."},
 {id:"st7",skill:"structure",type:"mc",prompt:"\"We closed the books, and the audit began before the board, which had been waiting, could meet.\" What type of sentence is this?",choices:TYPES,answer:3,explain:"Two independent clauses (we closed…, the audit began…) plus at least one dependent clause (before the board could meet) make compound-complex."},
 {id:"fl1",skill:"flow",type:"mc",prompt:"Which version flows best?",choices:["The meeting ran long. We missed lunch. Everyone was hungry.","Because the meeting ran long, we missed lunch, and everyone was hungry by two.","The meeting ran long and we missed lunch and everyone was hungry."],answer:1,explain:"A dependent clause (Because…) shows cause and effect. Strings of short sentences feel choppy; and…and chains feel breathless."},
 {id:"fl2",skill:"flow",type:"mc",prompt:"Which is most concise?",choices:["Due to the fact that the system was down, we waited.","Because the system was down, we waited.","Owing to the fact of the system being down, we waited."],answer:1,explain:"\"Due to the fact that\" is five words for \"because.\" Cutting filler makes sentences move faster."},
 {id:"fl3",skill:"flow",type:"mc",prompt:"Which is easier to read?",choices:["The report that the board requested in March after the vendor's delays arrived Friday.","The report arrived Friday, months after the board requested it in March."],answer:1,explain:"Keep the subject and verb close together. In the first version, the reader holds \"The report\" for twelve words before finding \"arrived.\""},
 {id:"fl4",skill:"flow",type:"mc",prompt:"\"Revenue rose 8%. ___, expenses rose 12%, so the margin shrank.\" Which transition fits?",choices:["Therefore","However","For example","Similarly"],answer:1,explain:"However signals contrast. The right transition tells the reader how the next idea relates before they read it."},
 {id:"fl5",skill:"flow",type:"mc",prompt:"Which puts the key information at the end, where readers notice it most?",choices:["We need to cut $40,000 by June, according to the auditor.","According to the auditor, we need to cut $40,000 by June."],answer:1,explain:"The end of a sentence is the stress position. Put the source or setup first and the point you want remembered last."},
 {id:"fl6",skill:"flow",type:"mc",prompt:"Which second sentence connects best to: \"The county adopted a new ERP system in 2024.\"",choices:["Training costs and staff time were underestimated by the planning committee for the system.","The system's rollout took longer than planned because training was underestimated."],answer:1,explain:"Old-to-new: start the next sentence with something the reader just saw (the system), then add new information. It links ideas like a chain."}
];

const G = [
 {id:"structure", title:"Sentence anatomy", html:`
  <p>Every rule in this app uses a few building blocks. Learn these names and the other sections get easier.</p>
  <dl>
   <dt>Subject</dt><dd>Who or what the sentence is about. <i>The <b>clerk</b> filed the report.</i></dd>
   <dt>Verb / predicate</dt><dd>The action or state, plus everything attached to it. <i>The clerk <b>filed the report</b>.</i></dd>
   <dt>Object</dt><dd>What receives the action. <i>The clerk filed <b>the report</b>.</i></dd>
   <dt>Phrase</dt><dd>A group of words without its own subject and verb. <i>after lunch, in the drawer, walking to work</i></dd>
   <dt>Clause</dt><dd>A group of words with a subject and a verb.</dd>
   <dt>Independent clause</dt><dd>A clause that can stand alone as a sentence. <i>The budget was late.</i></dd>
   <dt>Dependent clause</dt><dd>A clause that can't stand alone. It starts with a subordinating word and leans on an independent clause. <i>because the budget was late</i></dd>
   <dt>Relative clause</dt><dd>A dependent clause starting with who, whom, whose, which, or that that describes a noun. <i>the auditor <b>who found the error</b></i></dd>
   <dt>Appositive</dt><dd>A noun phrase that renames the noun beside it. <i>Ana, <b>our new analyst</b>, starts Monday.</i></dd>
  </dl>
  <div class="legend"><span><mark class="ic">independent clause</mark></span><span><mark class="dc">dependent clause</mark></span></div>
  <h4>Four sentence types</h4>
  <div class="tablewrap"><table>
   <tr><th>Type</th><th>Recipe</th><th>Example</th></tr>
   <tr><td>Simple</td><td>1 independent</td><td><mark class="ic">The audit started Monday.</mark></td></tr>
   <tr><td>Compound</td><td>2+ independent</td><td><mark class="ic">The audit started Monday</mark>, but <mark class="ic">the files weren't ready</mark>.</td></tr>
   <tr><td>Complex</td><td>1 independent + 1+ dependent</td><td><mark class="dc">When the audit started</mark>, <mark class="ic">the files weren't ready</mark>.</td></tr>
   <tr><td>Compound-complex</td><td>2+ independent + 1+ dependent</td><td><mark class="dc">When the audit started</mark>, <mark class="ic">the files weren't ready</mark>, so <mark class="ic">we stayed late</mark>.</td></tr>
  </table></div>
  <h4>The joining words</h4>
  <dl>
   <dt>Coordinating conjunctions</dt><dd><b>FANBOYS</b>: for, and, nor, but, or, yet, so. They join equals. Between two independent clauses, put a comma before them.</dd>
   <dt>Subordinating conjunctions</dt><dd>because, although, when, while, if, since, unless, after, before, until. They make a clause dependent.</dd>
   <dt>Conjunctive adverbs</dt><dd>however, therefore, moreover, meanwhile, otherwise. These are not conjunctions; between two independent clauses they need a semicolon (or a period) before and a comma after.</dd>
  </dl>
  <h4>Three structure errors</h4>
  <div class="ex"><span class="bad">Because the meeting ran long.</span><span class="eg">Fragment: a dependent clause or phrase pretending to be a sentence.</span></div>
  <div class="ex"><span class="bad">The meeting ran long we missed lunch.</span><span class="eg">Run-on: two independent clauses with nothing between them.</span></div>
  <div class="ex"><span class="bad">The meeting ran long, we missed lunch.</span><span class="eg">Comma splice: two independent clauses joined by only a comma.</span><span class="good">The meeting ran long, so we missed lunch.</span></div>
  <h4>Restrictive vs. nonrestrictive</h4>
  <p>If the clause or phrase is needed to identify which one, it's <b>restrictive</b>: no commas, and use <i>that</i>. If it's extra information, it's <b>nonrestrictive</b>: commas, and use <i>which</i>.</p>
  <div class="ex"><span class="eg">The report that you sent is wrong. (identifies which report)</span><span class="eg">The Q3 report, which you sent Friday, is wrong. (extra detail)</span></div>`},
 {id:"flow", title:"Sentence flow", html:`
  <p>Flow is how easily a reader moves through your writing. Most of it comes from a handful of habits.</p>
  <ul>
   <li><b>Vary sentence length.</b> A short sentence after a long one adds punch. Five short ones in a row sound choppy.</li>
   <li><b>Combine with subordination.</b> Turn one of two choppy sentences into a dependent clause that shows how they relate: because, although, after, which.</li>
   <li><b>Keep subject and verb close.</b> Don't make the reader hold the subject through a long interruption.</li>
   <li><b>Old to new.</b> Start a sentence with something the reader already knows, and end with new information.</li>
   <li><b>Put the point at the end.</b> The last words of a sentence get the most emphasis.</li>
   <li><b>Use real transitions.</b> However (contrast), therefore (result), for example (illustration), meanwhile (time).</li>
   <li><b>Cut filler.</b> "Due to the fact that" → because. "In order to" → to. "At this point in time" → now.</li>
   <li><b>Prefer active verbs.</b> Name who did what. Turn nouns back into verbs: "made a decision" → decided.</li>
   <li><b>Read it aloud.</b> Wherever you stumble or run out of breath, the reader will too.</li>
  </ul>
  <h4>Before and after</h4>
  <div class="ex"><span class="bad">The reconciliation was completed. It took three weeks. There were many errors in it. The errors were from the old system.</span><span class="good">The reconciliation took three weeks because the old system had left many errors.</span></div>
  <div class="ex"><span class="bad">A decision was made by the commission to approve the amendment.</span><span class="good">The commission approved the amendment.</span></div>`},
 {id:"voice", title:"Active / passive voice", html:`
  <p><b>Active:</b> the subject does the action. <b>Passive:</b> the subject receives it. Passive = a form of <i>be</i> + past participle.</p>
  <div class="ex"><span class="eg">Active: The clerk filed the report.</span><span class="eg">Passive: The report was filed (by the clerk).</span></div>
  <p>Quick test: if you can add "by zombies" after the verb and it still makes sense, it's passive. <i>The report was filed by zombies.</i></p>
  <p>Use active by default. Use passive when the doer is unknown, unimportant, or obvious, or when you want the receiver in the subject spot.</p>
  <div class="ex"><span class="good">The courthouse was built in 1932.</span><span class="bad">Mistakes were made.</span></div>`},
 {id:"commas", title:"Commas", html:`
  <ul>
   <li><b>Before a FANBOYS word joining two independent clauses.</b> <i>I called, but she didn't answer.</i></li>
   <li><b>After an introductory element.</b> <i>After dinner, we walked.</i> (Very short ones may skip it.)</li>
   <li><b>Around nonrestrictive information.</b> <i>My brother, who lives in Provo, is visiting.</i></li>
   <li><b>Between items in a series.</b> The serial (Oxford) comma before "and" prevents confusion: <i>red, white, and blue.</i></li>
   <li><b>Between coordinate adjectives</b> you could join with "and": <i>a long, tedious meeting.</i></li>
   <li><b>Around direct address</b> and with dates and places: <i>Thanks, Luke. On May 4, 2026, in St. George, Utah, we met.</i></li>
  </ul>
  <h4>Don't put a comma</h4>
  <ul><li>Between a subject and its verb.</li><li>Between a verb and its object.</li><li>Alone between two independent clauses (comma splice).</li></ul>
  <div class="ex"><span class="bad">The list of approved vendors, is on the shared drive.</span><span class="good">The list of approved vendors is on the shared drive.</span></div>`},
 {id:"semicolons", title:"Semicolons & colons", html:`
  <p><b>Semicolon</b> = a soft period. Use it between two closely related independent clauses, or before a conjunctive adverb.</p>
  <div class="ex"><span class="good">The report was due Friday; it arrived Monday.</span><span class="good">The report was due Friday; however, it arrived Monday.</span></div>
  <p>Also use semicolons to separate list items that already contain commas.</p>
  <p><b>Colon</b> = "here it comes." Use it after an independent clause to introduce a list, explanation, or quote.</p>
  <div class="ex"><span class="good">We need three things: a tent, a stove, and water.</span><span class="bad">We need: a tent, a stove, and water.</span></div>
  <p>Test: the words before a colon or semicolon should be able to stand alone as a sentence.</p>`},
 {id:"apostrophes", title:"Apostrophes", html:`
  <dl>
   <dt>Singular possessive</dt><dd>add 's: the county's budget, James's car</dd>
   <dt>Plural possessive</dt><dd>plural ending in s: add ' only (the auditors' reports). Plural not ending in s: add 's (the children's toys).</dd>
   <dt>Contractions</dt><dd>apostrophe marks missing letters: it's = it is, they're = they are, you're = you are</dd>
   <dt>Never for plurals</dt><dd>the 1990s, three CPAs, the Pecks (not Peck's)</dd>
  </dl>
  <p>Possessive pronouns have no apostrophe: its, hers, ours, theirs, whose.</p>
  <div class="ex"><span class="bad">The department met it's goal.</span><span class="good">The department met its goal.</span></div>`},
 {id:"hyphens", title:"Hyphens", html:`
  <ul>
   <li><b>Compound adjective before a noun</b>: hyphenate. <i>a well-known author, a full-time job, a two-year-old truck.</i></li>
   <li><b>After the noun</b>: usually no hyphen. <i>The author is well known. The job is full time.</i></li>
   <li><b>Never after -ly adverbs</b>: <i>a highly qualified analyst, a newly built road.</i></li>
   <li><b>To prevent confusion</b>: re-sign vs. resign, re-cover vs. recover, small-business owner vs. small business owner.</li>
   <li><b>Numbers</b>: twenty-one through ninety-nine; fractions as adjectives (a two-thirds majority).</li>
  </ul>
  <p>Hyphen (-) joins words. En dash (–) shows ranges: 2024–2026. Em dash (—) sets off a break in thought.</p>`},
 {id:"caps", title:"Capitalization", html:`
  <ul>
   <li><b>Titles</b>: capitalize directly before a name (Mayor Smith, Commissioner Lee); lowercase alone or after a name (the mayor; Jane Smith, the mayor).</li>
   <li><b>Family words</b>: capitalize when used as a name (I called Mom), lowercase after a possessive (my mom).</li>
   <li><b>Directions</b>: lowercase (drive south); capitalize regions (the South, the Mountain West).</li>
   <li><b>Seasons</b>: lowercase (summer, fall).</li>
   <li><b>Departments and agencies</b>: capitalize the official name (Washington County Auditor's Office); lowercase generic uses (the auditor's office).</li>
   <li><b>After a colon</b>: lowercase, unless what follows is a full sentence (style guides differ) or a proper noun.</li>
   <li><b>Headings</b>: pick title case or sentence case and stay consistent.</li>
  </ul>`},
 {id:"agreement", title:"Subject–verb agreement", html:`
  <ul>
   <li>Find the real subject. Ignore phrases in between: <i>The list <s>of items</s> <b>is</b>…</i></li>
   <li>Each, every, either, neither, everyone, anybody: singular. <i>Each of the reports <b>is</b> late.</i></li>
   <li>With or / nor, match the closer subject: <i>Neither the manager nor the clerks <b>were</b>…</i></li>
   <li>Subjects joined by and are plural: <i>The audit and the budget <b>are</b> due.</i></li>
   <li>Inverted sentences: find the subject after the verb. <i>There <b>are</b> three issues.</i></li>
  </ul>`},
 {id:"pronouns", title:"I / me and pronoun case", html:`
  <p>Subjects use <b>I, he, she, we, they, who</b>. Objects use <b>me, him, her, us, them, whom</b>.</p>
  <p>Trick: drop the other person. <i>Dad took (my brother and) <b>me</b>.</i> <i>(Sam and) <b>I</b> went.</i></p>
  <p>After prepositions (between, for, with, to), use objects: <i>between you and <b>me</b>.</i></p>
  <p>Myself only reflects back to I or adds emphasis: <i>I did it myself.</i> Not: <i>Send it to John or myself.</i></p>`},
 {id:"whowhom", title:"Who / whom", html:`
  <p>Who = he/she (subject). Whom = him/her (object). Answer the question in your head.</p>
  <div class="ex"><span class="eg">Whom did you call? → I called him.</span><span class="eg">Who called? → He called.</span></div>
  <p>Inside a clause, the clause's own grammar wins: <i>Give it to <b>whoever</b> needs it</i> (whoever needs).</p>
  <p>Ignore interrupters like "we think" or "I believe": <i>the person <b>who</b> (we think) did it.</i></p>`},
 {id:"modifiers", title:"Modifiers", html:`
  <p>A modifier describes something. Put it right next to what it describes.</p>
  <dl>
   <dt>Dangling</dt><dd>The thing being described is missing. <i>Having finished the audit, the files were archived.</i> → Who finished? Fix: <i>Having finished the audit, the team archived the files.</i></dd>
   <dt>Misplaced</dt><dd>It's next to the wrong word. <i>She only ate one cookie.</i> → <i>She ate only one cookie.</i></dd>
  </dl>
  <p>Rule of thumb: an opening phrase ending in a comma describes the very next noun.</p>`},
 {id:"parallel", title:"Parallel structure", html:`
  <p>Items in a list or pair should share the same grammatical form.</p>
  <div class="ex"><span class="bad">The goals are to reduce costs, improving service, and hiring staff.</span><span class="good">The goals are to reduce costs, improve service, and hire staff.</span></div>
  <p>Paired conjunctions must line up: not only… but also, either… or, both… and.</p>
  <div class="ex"><span class="good">It is not only fast but also cheap.</span></div>`},
 {id:"tense", title:"Verb tense", html:`
  <ul>
   <li>Stay in one time frame unless the time actually changes.</li>
   <li><b>Present perfect</b> (has filed) links past to now: <i>We have filed every year since 2019.</i></li>
   <li><b>Past perfect</b> (had filed) is "earlier past": <i>We had filed before the deadline changed.</i></li>
   <li><b>Subjunctive</b> for imagined situations: <i>If I were you…</i></li>
  </ul>`},
 {id:"laylie", title:"Lay / lie and tricky verbs", html:`
  <div class="tablewrap"><table>
   <tr><th>Verb</th><th>Meaning</th><th>Past</th><th>Has…</th></tr>
   <tr><td>lie</td><td>recline (no object)</td><td>lay</td><td>lain</td></tr>
   <tr><td>lay</td><td>put something down</td><td>laid</td><td>laid</td></tr>
   <tr><td>rise</td><td>go up (no object)</td><td>rose</td><td>risen</td></tr>
   <tr><td>raise</td><td>lift something</td><td>raised</td><td>raised</td></tr>
   <tr><td>sit</td><td>be seated</td><td>sat</td><td>sat</td></tr>
   <tr><td>set</td><td>place something</td><td>set</td><td>set</td></tr>
  </table></div>
  <p>Trick: lay, raise, and set need an object. You lay <i>something</i> down.</p>`},
 {id:"confused", title:"Confused words", html:`
  <dl>
   <dt>affect / effect</dt><dd>affect = verb (influence); effect = noun (result)</dd>
   <dt>than / then</dt><dd>than compares; then is time</dd>
   <dt>its / it's</dt><dd>its = possessive; it's = it is</dd>
   <dt>their / there / they're</dt><dd>owned / place / they are</dd>
   <dt>ensure / insure</dt><dd>make certain / buy insurance</dd>
   <dt>principal / principle</dt><dd>main or head person / a rule or belief</dd>
   <dt>loath / loathe</dt><dd>reluctant / to hate</dd>
   <dt>i.e. / e.g.</dt><dd>that is (restates) / for example (lists some)</dd>
   <dt>comprise / compose</dt><dd>the whole comprises the parts; the parts compose the whole</dd>
  </dl>`},
 {id:"fewerless", title:"Fewer / less", html:`
  <p><b>Fewer</b> for things you count: fewer steps, fewer volunteers. <b>Less</b> for amounts: less time, less traffic.</p>
  <p>Exceptions: money, time, and distance as amounts take less: <i>less than $50, less than three miles.</i></p>
  <p>Same idea: number of (countable) vs. amount of (uncountable); many vs. much.</p>`}
];
const GUIDE = Object.fromEntries(G.map(g=>[g.id,g]));

const RANKS = [[0,"Copy Kid"],[150,"Proofreader"],[400,"Copy Editor"],[800,"Line Editor"],[1400,"Senior Editor"],[2200,"Managing Editor"],[3300,"Editor-in-Chief"],[5000,"Style Guide Author"]];
const INTERVALS = [0, 1, 3, 7, 16, 35];
const DAILY = 20, SESSION = 10, DAY = 86400000;

const BADGES = [
 {id:"first", g:"1", name:"First Proof", desc:"Finish a practice session"},
 {id:"combo5", g:"×5", name:"On a Roll", desc:"5 right in a row"},
 {id:"combo10", g:"×10", name:"Untouchable", desc:"10 right in a row"},
 {id:"streak3", g:"3d", name:"Habit Forming", desc:"3-day streak"},
 {id:"streak7", g:"7d", name:"Weekly Regular", desc:"7-day streak"},
 {id:"streak30", g:"30d", name:"Ink in the Veins", desc:"30-day streak"},
 {id:"intern", g:"INT", name:"Beat the Intern", desc:"Win Race to Press on Intern"},
 {id:"editor", g:"ED", name:"Beat the Editor", desc:"Win Race to Press on Editor"},
 {id:"chief", g:"EIC", name:"Beat the Chief", desc:"Win against the Editor-in-Chief"},
 {id:"clock20", g:"20", name:"Overtime", desc:"20 correct in Beat the Clock"},
 {id:"swarm25", g:"25", name:"Exterminator", desc:"Squash 25 typos in one game"},
 {id:"master", g:"100", name:"Skill Master", desc:"Reach 100% on any skill"},
 {id:"wide", g:"40+", name:"Well Rounded", desc:"Every skill at 40% or more"},
 {id:"flow5", g:"~5", name:"Flow Coach", desc:"Polish 5 pieces in Flow Lab"},
 {id:"builder", g:"+", name:"Bank Builder", desc:"Have Claude write new questions"},
 {id:"rank", g:"CE", name:"Promoted", desc:"Reach Copy Editor rank"}
];
const BADGE = Object.fromEntries(BADGES.map(b=>[b.id,b]));
