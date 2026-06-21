const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Replace empty candidates declaration with the hardcoded object
html = html.replace(/let candidates = \{\};/, `let candidates = {
      head_boy: [
        { id:'hb1', name:'Alexander Chen',  cls:'Year 12 · Science',    quote:\`"Together we build a school where every student thrives and every voice is heard."\`, tags:['Academic Excellence','Debate Club','Student Council'], photo:'images/alexander.png' },
        { id:'hb2', name:'Marcus Williams', cls:'Year 12 · Arts',       quote:\`"Leadership is about lifting others up — not standing on a pedestal."\`,              tags:['Drama Lead','Community Service','Prefect'],            photo:'images/marcus.png'    },
        { id:'hb3', name:'Ethan Patel',     cls:'Year 12 · Commerce',   quote:\`"Innovation, inclusion, and integrity — three pillars of my vision."\`,                tags:['Entrepreneur','Sports Captain','Tech Club'],           photo:'images/ethan.png'     }
      ],
      head_girl: [
        { id:'hg1', name:'Sophia Nguyen',   cls:'Year 12 · Science',    quote:\`"Excellence is not a destination — it's a daily commitment I make to our school."\`, tags:['Head Prefect','Science Olympiad','Debate Captain'],    photo:'images/sophia.png'    },
        { id:'hg2', name:'Isabella Torres', cls:'Year 12 · Humanities', quote:\`"Empathy and action — that is how we create change that lasts."\`,                     tags:['Student Welfare','Choir Lead','Model UN'],             photo:'images/isabella.png'  },
        { id:'hg3', name:'Amara Johnson',   cls:'Year 12 · Arts',       quote:\`"Every student deserves to feel seen, heard, and celebrated."\`,                       tags:['Art Exhibition','Mental Health Advocate','Prefect'],   photo:'images/amara.png'     }
      ],
      deputy_head_boy: [
        { id:'dhb1', name:'Deputy Candidate 1', cls:'Year 11', quote:\`"I will assist the Head Boy in driving school spirit."\`, tags:['Leadership','Sports'], photo:'fallback-dhb1' },
        { id:'dhb2', name:'Deputy Candidate 2', cls:'Year 11', quote:\`"Together we can make the student council stronger."\`, tags:['Debate','Academics'], photo:'fallback-dhb2' },
        { id:'dhb3', name:'Deputy Candidate 3', cls:'Year 11', quote:\`"Dedicated to organizing better school events."\`, tags:['Events','Arts'], photo:'fallback-dhb3' }
      ],
      deputy_head_girl: [
        { id:'dhg1', name:'Deputy Candidate 1', cls:'Year 11', quote:\`"A fresh perspective for our student body."\`, tags:['Innovation','Council'], photo:'fallback-dhg1' },
        { id:'dhg2', name:'Deputy Candidate 2', cls:'Year 11', quote:\`"Advocating for student welfare and wellness."\`, tags:['Wellness','Support'], photo:'fallback-dhg2' },
        { id:'dhg3', name:'Deputy Candidate 3', cls:'Year 11', quote:\`"Empowering voices across all year groups."\`, tags:['Empowerment','Community'], photo:'fallback-dhg3' }
      ]
    };`);

// 2. Remove the dynamic fetch from init() and ensure selections/votes are initialized natively
// First, find the whole block to replace
const initRegex = /async function init\(\) \{[\s\S]*?\/\/ Generate UI/;
html = html.replace(initRegex, `async function init() {
      // Initialize states natively based on hardcoded candidates
      Object.keys(candidates).forEach(cat => {
        selections[cat] = null;
        votes[cat] = {};
      });

      // Generate UI`);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Revert complete.');
