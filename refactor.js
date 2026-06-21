const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove HTML blocks for tabs, sections, and summary
html = html.replace(/<!-- TABS \(IDs[\s\S]*?<!-- ADMIN WINDOW -->/, `
      <!-- TABS -->
      <div class="tabs-container">
        <div class="tabs" id="tabs-container"></div>
      </div>

      <!-- VOTED BANNER -->
      <div class="voted-banner" id="votedBanner">
        ✅ Your ballot has been submitted! Thank you for voting.
      </div>

      <!-- CANDIDATES SECTIONS CONTAINER -->
      <div id="sections-container"></div>

      <!-- SUBMIT SECTION -->
      <div class="submit-section">
        <div class="vote-summary" id="vote-summary-container"></div>
        <button class="submit-btn" id="submitBtn" onclick="openConfirmModal()" disabled>
          <span>Submit My Ballot</span>
        </button>
      </div>
    </div>

    <!-- ADMIN WINDOW -->`);

// 2. State setup
html = html.replace(/\/\/\s*CANDIDATE DATA[\s\S]*?\/\/\s*SUPABASE/i, `// ══════════════════════════════════════════════════
    //  STATE & DATA
    // ══════════════════════════════════════════════════
    let candidates = {};
    let selections = {};
    let votes = {};

    // Helper: format 'head_boy' to 'Head Boy'
    function formatCat(str) {
      if(!str) return '';
      return str.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    // ══════════════════════════════════════════════════
    //  SUPABASE`);

html = html.replace(/let hasVotedFlag = false;\s*let selectedBoy  = null;\s*let selectedGirl = null;\s*let votes        = { boy: {}, girl: {} };/, `let hasVotedFlag = false;`);

// 3. init() updates
html = html.replace(/async function init\(\) \{[\s\S]*?updateSubmitBtn\(\);/, `async function init() {
      // 1. Fetch Candidates from Supabase dynamically
      if (supabaseClient) {
        const { data: dbCandidates, error } = await supabaseClient.from('candidates').select('*');
        if (!error && dbCandidates) {
          dbCandidates.forEach(c => {
            if (!c.category) return;
            if (!candidates[c.category]) {
              candidates[c.category] = [];
              selections[c.category] = null;
              votes[c.category] = {};
            }
            candidates[c.category].push({
              id: c.id,
              name: c.name || 'Unknown',
              cls: c.class || c.cls || '',
              quote: c.quote || '',
              tags: Array.isArray(c.tags) ? c.tags : (c.tags ? c.tags.split(',') : []),
              photo: c.photo || 'fallback-' + c.id
            });
          });
        }
      }

      // Generate UI
      const tabsContainer = document.getElementById('tabs-container');
      const sectionsContainer = document.getElementById('sections-container');
      const summaryContainer = document.getElementById('vote-summary-container');
      
      let isFirst = true;
      Object.keys(candidates).forEach(cat => {
        // Build tab
        tabsContainer.innerHTML += \`<button class="tab-btn \${isFirst?'active':''}" id="tab-\${cat}" onclick="switchTab('\${cat}')">
            👑 \${formatCat(cat)} <span class="tab-check" id="check-\${cat}" style="display:none;color:#22c55e;margin-left:4px;">✓</span>
          </button>\`;
          
        // Build section
        sectionsContainer.innerHTML += \`<div class="candidates-section \${isFirst?'active':''}" id="section-\${cat}">
          <h2 style="font-size:1.2rem;font-weight:700;color:var(--primary);margin-bottom:20px;border-bottom:2px solid var(--bg-section);padding-bottom:8px;">\${formatCat(cat)} Candidates</h2>
          <div class="candidates-grid" id="grid-\${cat}"></div>
        </div>\`;
        
        // Build badge
        summaryContainer.innerHTML += \`<div class="vote-badge" id="badge-\${cat}">
            <div class="badge-label">\${formatCat(cat)}</div>
            <div class="badge-value" id="selectedName-\${cat}">Not selected</div>
          </div>\`;
          
        isFirst = false;
        renderCandidates(cat);
      });

      const sName  = sessionStorage.getItem('twsVoterName');
      const sClass = sessionStorage.getItem('twsVoterClass');
      const sId    = sessionStorage.getItem('twsVoterId');
      
      if (sName && sClass && sId) { 
        sessionName = sName; 
        sessionClass = sClass; 
        sessionId = sId;
      } else { 
        showWelcomeModal(); 
      }

      updateSubmitBtn();`);

// 4. checkHasVoted & castVote updates
html = html.replace(/async function checkHasVoted\(hashedId, category\) \{[\s\S]*?return !!\(data && data\.voted_categories && data\.voted_categories\.includes\(dbCategory\)\);\n    \}/, `async function checkHasVoted(hashedId, category) {
      if (!supabaseClient) return false;
      const { data } = await supabaseClient
        .from('eligible_voters')
        .select('voted_categories')
        .eq('student_id', hashedId)
        .maybeSingle();
      return !!(data && data.voted_categories && data.voted_categories.includes(category));
    }`);

html = html.replace(/async function castVote\(hashedId, category, candidateId\) \{[\s\S]*?const dbCategory = category === 'boy' \? 'head_boy' : \(category === 'girl' \? 'head_girl' : category\);/, `async function castVote(hashedId, category, candidateId) {
      if (!supabaseClient) throw new Error('Supabase client is not initialized.');
      const dbCategory = category;`);

html = html.replace(/const dbCategory = category;([\s\S]*?)p_category:\s*dbCategory/g, `const dbCategory = category;$1p_category:      dbCategory`);

// 5. Render Candidates
html = html.replace(/function renderCandidates\(type\) \{[\s\S]*?grid\.appendChild\(card\);\n      \}\);\n    \}/, `function renderCandidates(category) {
      const grid = document.getElementById('grid-' + category);
      if (!grid || !candidates[category]) return;
      grid.innerHTML = '';

      candidates[category].forEach((c, i) => {
        const card     = document.createElement('div');
        card.className = 'candidate-card';
        card.id        = 'card-' + c.id;

        const initials = c.name.split(' ').map(n => n[0]).join('');
        const bg       = 'linear-gradient(135deg,#00223e,#003057)'; // unified bg or we can vary

        let photoHtml;
        if (c.photo.startsWith('fallback-')) {
          photoHtml = \`<div class="candidate-photo" style="background:\${bg};display:flex;align-items:center;justify-content:center;height:100%;color:#fff;font-size:2.8rem;font-weight:800;">\${initials}</div>\`;
        } else {
          photoHtml = \`<img class="candidate-photo" src="\${c.photo}" alt="\${c.name}" loading="lazy"
            onerror="this.style.display='none';this.parentNode.insertAdjacentHTML('afterbegin','<div class=\\'candidate-photo\\' style=\\'background:\${bg};display:flex;align-items:center;justify-content:center;height:100%;color:#fff;font-size:2.8rem;font-weight:800;\\'>\${initials}</div>')" />\`;
        }

        card.innerHTML = \`
          <div class="candidate-photo-wrapper">
            \${photoHtml}
            <div class="candidate-number">\${String(i+1).padStart(2,'0')}</div>
          </div>
          <div class="candidate-info">
            <div class="candidate-name">\${c.name}</div>
            <div class="candidate-class">\${c.cls}</div>
            <div class="candidate-quote">\${c.quote}</div>
            <div class="candidate-tags">\${c.tags.map(t=>'<span class="tag">'+t+'</span>').join('')}</div>
            <button class="vote-btn" id="voteBtn-\${c.id}"
              onclick="event.stopPropagation();selectCandidate('\${category}','\${c.id}')">
              Select Candidate
            </button>
          </div>
        \`;
        card.addEventListener('click', () => selectCandidate(category, c.id));
        grid.appendChild(card);
      });
    }`);

// 6. Selection logic
html = html.replace(/function selectCandidate\(type, id\) \{[\s\S]*?function setBadge\(type, candidate\) \{[\s\S]*?if \(badgeEl\) badgeEl\.classList\.toggle\('filled', !!candidate\);\n    \}/, `function selectCandidate(category, id) {
      if (hasVotedFlag) { showToast('Your ballot has already been submitted.'); return; }
      
      const prevId = selections[category];

      if (prevId) {
        const pc = document.getElementById('card-' + prevId);
        const pb = document.getElementById('voteBtn-' + prevId);
        if (pc) pc.classList.remove('selected');
        if (pb) pb.textContent = 'Select Candidate';
      }

      if (prevId === id) {
        selections[category] = null;
        setBadge(category, null);
        updateSubmitBtn();
        return;
      }

      selections[category] = id;
      const card = document.getElementById('card-' + id);
      const btn  = document.getElementById('voteBtn-' + id);
      if (card) card.classList.add('selected');
      if (btn)  btn.textContent = '✓ Selected';

      const found = candidates[category].find(x => x.id === id);
      setBadge(category, found || null);
      updateSubmitBtn();

      const checkEl = document.getElementById('check-' + category);
      if (checkEl) checkEl.style.display = 'inline';

      if (found) showToast(found.name + ' selected');
    }

    function setBadge(category, candidate) {
      const nameEl  = document.getElementById('selectedName-' + category);
      const badgeEl = document.getElementById('badge-' + category);
      if (nameEl)  nameEl.textContent = candidate ? candidate.name : 'Not selected';
      if (badgeEl) badgeEl.classList.toggle('filled', !!candidate);
    }`);

html = html.replace(/function updateSubmitBtn\(\) \{[\s\S]*?hasVotedFlag;\n    \}/, `function updateSubmitBtn() {
      const btn = document.getElementById('submitBtn');
      const allSelected = Object.keys(candidates).every(cat => selections[cat] !== null);
      if (btn) btn.disabled = !allSelected || hasVotedFlag;
    }`);

html = html.replace(/function switchTab\(type\) \{[\s\S]*?\}\);[\s\n]*\}/, `function switchTab(category) {
      Object.keys(candidates).forEach(cat => {
        const tab = document.getElementById('tab-' + cat);
        const sec = document.getElementById('section-' + cat);
        if (tab) tab.classList.toggle('active', cat === category);
        if (sec) sec.classList.toggle('active', cat === category);
      });
    }`);

// 7. Confirm Modal
html = html.replace(/function openConfirmModal\(\) \{[\s\S]*?document\.getElementById\('confirmModal'\)\.classList\.add\('open'\);\n    \}/, `function openConfirmModal() {
      const allSelected = Object.keys(candidates).every(cat => selections[cat] !== null);
      if (!allSelected) {
        showToast('Please make selections for all categories.');
        return;
      }

      function avatar(c) {
        const initials = c.name.split(' ').map(n => n[0]).join('');
        if (c.photo.startsWith('fallback-')) {
          const bg = 'linear-gradient(135deg,#00223e,#003057)';
          return \`<div class="confirm-vote-avatar" style="background:\${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-size:1rem;font-weight:700;">\${initials}</div>\`;
        }
        return \`<img class="confirm-vote-avatar" src="\${c.photo}" alt="\${c.name}" />\`;
      }

      let htmlstr = '';
      Object.keys(candidates).forEach(cat => {
        const c = candidates[cat].find(x => x.id === selections[cat]);
        if (c) {
          htmlstr += \`<div class="confirm-vote-row">
            \${avatar(c)}
            <div class="confirm-vote-info">
              <div class="confirm-vote-name">\${c.name}</div>
              <div class="confirm-vote-role">\${formatCat(cat)} Selection</div>
            </div>
          </div>\`;
        }
      });
      document.getElementById('confirmVotes').innerHTML = htmlstr;
      document.getElementById('confirmModal').classList.add('open');
    }`);

// 8. Submit Vote
html = html.replace(/async function submitVote\(\) \{[\s\S]*?function showVotedState\(\) \{/, `async function submitVote() {
      if (!sessionName || !sessionClass) {
        showToast('Session expired. Please refresh the page.'); closeConfirmModal(); return;
      }
      const allSelected = Object.keys(candidates).every(cat => selections[cat] !== null);
      if (!allSelected) {
        showToast('Please make your selections first.'); return;
      }
      closeConfirmModal();

      const btn = document.getElementById('submitBtn');
      if (btn) { btn.disabled = true; btn.innerHTML = '<span>Casting Ballot…</span>'; }

      try {
        const hashed = await hashId(sessionId);

        // Guard: check if already voted in DB
        let alreadyVoted = false;
        for (const cat of Object.keys(candidates)) {
          if (await checkHasVoted(hashed, cat)) alreadyVoted = true;
        }
        if (alreadyVoted) {
          showToast('This account has already voted.');
          hasVotedFlag = true; showVotedState(); updateSubmitBtn(); return;
        }

        // Cast all
        for (const cat of Object.keys(candidates)) {
          await castVote(hashed, cat, selections[cat]);
        }

        hasVotedFlag = true;
        showVotedState();
        updateSubmitBtn();
        launchConfetti();
        const sm = document.getElementById('successModal');
        if (sm) sm.classList.add('open');

      } catch (e) {
        console.error(e);
        showToast(e.message || 'An error occurred. Please try again.');
        if (btn && !hasVotedFlag) { btn.disabled = false; btn.innerHTML = '<span>Submit My Ballot</span>'; updateSubmitBtn(); }
      }
    }

    function showVotedState() {`);

// 9. showVotedState
html = html.replace(/\[selectedBoy, selectedGirl\]\.forEach\(id => \{[\s\S]*?\}\);/, `Object.values(selections).forEach(id => {
        if (!id) return;
        const card = document.getElementById('card-' + id);
        if (card) card.classList.add('selected');
      });`);

// 10. Admin
html = html.replace(/const r = \{ boy: \{\}, girl: \{\} \};\s*candidates\.boy\.forEach.*?\s*candidates\.girl\.forEach.*?if \(data\) \{[\s\S]*?\}\s*votes = r;/g, `
      const r = {};
      Object.keys(candidates).forEach(cat => {
        r[cat] = {};
        candidates[cat].forEach(c => r[cat][c.id] = 0);
      });
      if (data) {
        data.forEach(v => {
          if (r[v.category] !== undefined && r[v.category][v.candidate_id] !== undefined) {
            r[v.category][v.candidate_id]++;
          }
        });
      }
      votes = r;`);

html = html.replace(/function getCandidateName\(cat, id\) \{[\s\S]*?return c \? c\.name : id;\n      \}\n    \}/, `function getCandidateName(cat, id) {
      if (!candidates[cat]) return id;
      const c = candidates[cat].find(x => x.id === id);
      return c ? c.name : id;
    }`);

html = html.replace(/\['boy','girl'\]\.forEach\(type => \{[\s\S]*?grid\.appendChild\(card\);\n        \}\);/, `Object.keys(candidates).forEach(cat => {
          const card      = document.createElement('div');
          card.className  = 'result-card';
          const label     = '👑 ' + formatCat(cat) + ' Standings';
          const total     = candidates[cat].reduce((s,c) => s + (votes[cat][c.id]||0), 0);

          const rows = candidates[cat]
            .map(c => { const v = votes[cat][c.id]||0; const p = total>0?Math.round(v/total*100):0; return {c,v,p}; })
            .sort((a,b) => b.v - a.v);

          card.innerHTML = \`
            <div class="result-card-title">\${label}</div>
            \${rows.map((r,i) => \`
              <div class="result-row">
                <div class="result-row-header">
                  <span class="result-candidate-name">\${i===0&&r.v>0?'🥇 ':''}\${r.c.name}</span>
                  <span class="result-vote-count">\${r.v} vote\${r.v!==1?'s':''} · \${r.p}%</span>
                </div>
                <div class="result-bar-track">
                  <div class="result-bar-fill" data-w="\${r.p}%" style="width:0%"></div>
                </div>
              </div>
            \`).join('')}
            <div style="margin-top:14px;font-size:0.75rem;color:var(--text-light);text-align:right;">
              Total: \${total} vote\${total!==1?'s':''}
            </div>
          \`;
          grid.appendChild(card);
        });`);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Refactor complete.');
