
    // ══════════════════════════════════════════════════
    //  CANDIDATE DATA
    // ══════════════════════════════════════════════════
    const candidates = {
      boy: [
        { id:'boy1', name:'Alexander Chen',  cls:'Year 12 · Science',    quote:'"Together we build a school where every student thrives and every voice is heard."', tags:['Academic Excellence','Debate Club','Student Council'], photo:'images/alexander.png' },
        { id:'boy2', name:'Marcus Williams',  cls:'Year 12 · Arts',       quote:'"Leadership is about lifting others up — not standing on a pedestal."',              tags:['Drama Lead','Community Service','Prefect'],            photo:'images/marcus.png'    },
        { id:'boy3', name:'Ethan Patel',      cls:'Year 12 · Commerce',   quote:'"Innovation, inclusion, and integrity — three pillars of my vision."',                tags:['Entrepreneur','Sports Captain','Tech Club'],           photo:'images/ethan.png'     },
        { id:'boy4', name:'James Okonkwo',    cls:'Year 12 · Science',    quote:'"A united school is an unstoppable school. Let\'s make history together."',           tags:['Football Captain','Peer Mentor','Eco Club'],           photo:'fallback-james'       }
      ],
      girl: [
        { id:'girl1', name:'Sophia Nguyen',   cls:'Year 12 · Science',    quote:'"Excellence is not a destination — it\'s a daily commitment I make to our school."',  tags:['Head Prefect','Science Olympiad','Debate Captain'],    photo:'images/sophia.png'    },
        { id:'girl2', name:'Isabella Torres', cls:'Year 12 · Humanities', quote:'"Empathy and action — that is how we create change that lasts."',                     tags:['Student Welfare','Choir Lead','Model UN'],             photo:'images/isabella.png'  },
        { id:'girl3', name:'Amara Johnson',   cls:'Year 12 · Arts',       quote:'"Every student deserves to feel seen, heard, and celebrated."',                       tags:['Art Exhibition','Mental Health Advocate','Prefect'],   photo:'images/amara.png'     },
        { id:'girl4', name:'Priya Sharma',    cls:'Year 12 · Commerce',   quote:'"I believe in a school where ambition meets compassion every single day."',            tags:['Entrepreneurship','Volleyball Captain','Eco Warriors'], photo:'fallback-priya'      }
      ]
    };

    // ══════════════════════════════════════════════════
    //  SUPABASE
    // ══════════════════════════════════════════════════
    const supabaseClient = window.supabase ? window.supabase.createClient(
      'https://maggeaeqjaltgxsvsenz.supabase.co',
      'sb_publishable_JyvzkxHr7vIkOOrLIIe7lQ_PIqH07op'
    ) : null;

    // ══════════════════════════════════════════════════
    //  STATE
    //  NOTE: boolean renamed hasVotedFlag to avoid JS naming
    //  collision with the async checkHasVoted() function below.
    // ══════════════════════════════════════════════════
    let hasVotedFlag = false;
    let selectedBoy  = null;
    let selectedGirl = null;
    let votes        = { boy: {}, girl: {} };
    let sessionName  = '';
    let sessionClass = '';
    let sessionId    = '';

    // ══════════════════════════════════════════════════
    //  WELCOME MODAL (name + class + id gating)
    // ══════════════════════════════════════════════════
    function showWelcomeModal() {
      const overlay = document.createElement('div');
      overlay.id        = 'welcomeModal';
      overlay.className = 'modal-overlay open';
      overlay.style.zIndex = '2000';
      overlay.innerHTML = `
        <div class="modal" style="max-width:480px;padding:44px 36px;text-align:left;">
          <div style="text-align:center;margin-bottom:26px;">
            <div style="font-size:0.72rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:1.6px;margin-bottom:10px;">
              🏫 GEMS The Westminster School – Dubai
            </div>
            <h2 style="font-size:1.45rem;font-weight:800;color:var(--primary);line-height:1.3;margin-bottom:10px;">
              Welcome to the<br>Head Students Election 2025–2026
            </h2>
            <p style="font-size:0.84rem;color:var(--text-light);line-height:1.6;">
              Please enter your details below to begin voting.
            </p>
          </div>

          <div style="margin-bottom:16px;">
            <label for="wName" style="display:block;font-size:0.73rem;font-weight:700;color:var(--primary);margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;">Full Name</label>
            <input id="wName" type="text" placeholder="e.g. Ahmed Al Rashid" autocomplete="name"
              style="width:100%;padding:13px 16px;border:2px solid #e2e8f0;border-radius:10px;font-family:'Poppins',sans-serif;font-size:0.9rem;color:var(--text-dark);outline:none;box-sizing:border-box;transition:border-color 0.2s;"
              oninput="validateWForm()"
              onfocus="this.style.borderColor='var(--accent)'"
              onblur="this.style.borderColor='#e2e8f0'" />
          </div>

          <div style="margin-bottom:16px;">
            <label for="wClass" style="display:block;font-size:0.73rem;font-weight:700;color:var(--primary);margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;">Class</label>
            <select id="wClass"
              style="width:100%;padding:13px 16px;border:2px solid #e2e8f0;border-radius:10px;font-family:'Poppins',sans-serif;font-size:0.9rem;color:var(--text-dark);outline:none;background:var(--white);cursor:pointer;box-sizing:border-box;transition:border-color 0.2s;"
              onchange="validateWForm()"
              onfocus="this.style.borderColor='var(--accent)'"
              onblur="this.style.borderColor='#e2e8f0'">
              <option value="">— Select your class —</option>
              <option>Year 7</option><option>Year 8</option><option>Year 9</option>
              <option>Year 10</option><option>Year 11</option><option>Year 12</option><option>Year 13</option>
            </select>
          </div>

          <div style="margin-bottom:30px;">
            <label for="wId" style="display:block;font-size:0.73rem;font-weight:700;color:var(--primary);margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;">Student ID</label>
            <input id="wId" type="text" placeholder="e.g. TWS12345" maxlength="12"
              style="width:100%;padding:13px 16px;border:2px solid #e2e8f0;border-radius:10px;font-family:'Poppins',sans-serif;font-size:0.9rem;color:var(--text-dark);outline:none;box-sizing:border-box;transition:border-color 0.2s;"
              oninput="validateWForm()"
              onfocus="this.style.borderColor='var(--accent)'"
              onblur="this.style.borderColor='#e2e8f0'" />
          </div>

          <div style="margin-bottom:30px;">
            <label for="wClass" style="display:block;font-size:0.73rem;font-weight:700;color:var(--primary);margin-bottom:7px;text-transform:uppercase;letter-spacing:1px;">Class</label>
            <select id="wClass"
              style="width:100%;padding:13px 16px;border:2px solid #e2e8f0;border-radius:10px;font-family:'Poppins',sans-serif;font-size:0.9rem;color:var(--text-dark);outline:none;background:var(--white);cursor:pointer;box-sizing:border-box;transition:border-color 0.2s;"
              onchange="validateWForm()"
              onfocus="this.style.borderColor='var(--accent)'"
              onblur="this.style.borderColor='#e2e8f0'">
              <option value="">— Select your class —</option>
              <option>Year 7</option><option>Year 8</option><option>Year 9</option>
              <option>Year 10</option><option>Year 11</option><option>Year 12</option><option>Year 13</option>
            </select>
          </div>

          <button id="beginBtn" onclick="beginVoting()" disabled
            style="width:100%;padding:16px;background:var(--accent);color:#fff;border:none;border-radius:30px;font-family:'Poppins',sans-serif;font-size:1rem;font-weight:700;cursor:not-allowed;opacity:0.4;transition:all 0.25s ease;box-shadow:0 4px 14px rgba(200,16,46,0.3);">
            Begin Voting →
          </button>
          <p style="margin-top:14px;font-size:0.7rem;color:var(--text-light);text-align:center;line-height:1.5;">
            Your selections will be recorded against your name and class for verification purposes.
          </p>
        </div>
      `;
      document.body.appendChild(overlay);
      setTimeout(() => { const el = document.getElementById('wName'); if (el) el.focus(); }, 250);
    }

    function validateWForm() {
      const name  = (document.getElementById('wName')  || {value:''}).value || '';
      const klass = (document.getElementById('wClass') || {value:''}).value || '';
      const sId   = (document.getElementById('wId')    || {value:''}).value || '';
      const btn   = document.getElementById('beginBtn');
      if (!btn) return;
      const ok       = name.trim().length >= 2 && klass !== '' && sId.trim().length >= 2;
      btn.disabled   = !ok;
      btn.style.opacity = ok ? '1' : '0.4';
      btn.style.cursor  = ok ? 'pointer' : 'not-allowed';
    }

    function beginVoting() {
      const nameEl  = document.getElementById('wName');
      const classEl = document.getElementById('wClass');
      const idEl    = document.getElementById('wId');
      if (!nameEl || !classEl || !idEl) return;
      
      const name  = nameEl.value.trim();
      const klass = classEl.value;
      const sId   = idEl.value.trim();
      
      if (!name || !klass || !sId) { showToast('Please fill in all fields.'); return; }
      
      sessionName  = name;
      sessionClass = klass;
      sessionId    = sId;
      
      sessionStorage.setItem('twsVoterName',  name);
      sessionStorage.setItem('twsVoterClass', klass);
      sessionStorage.setItem('twsVoterId', sId);
      
      const modal = document.getElementById('welcomeModal');
      if (modal) {
        modal.classList.remove('open');
        setTimeout(() => { if (modal.parentNode) modal.parentNode.removeChild(modal); }, 350);
      }
    }

    // ══════════════════════════════════════════════════
    //  INIT
    // ══════════════════════════════════════════════════
    async function init() {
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

      renderCandidates('boy');
      renderCandidates('girl');
      updateSubmitBtn();
      
      // We don't automatically refresh results for public view anymore,
      // but we might want to check if they already voted based on their ID.
      // However checkHasVoted is async and requires hashing, so we leave it to submit time,
      // or we can just let them select and it will reject on submit.
    }

    // ══════════════════════════════════════════════════
    //  CRYPTO
    // ══════════════════════════════════════════════════
    async function hashId(raw) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw.trim().toLowerCase()));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
    }

    // ══════════════════════════════════════════════════
    //  SUPABASE OPERATIONS
    // ══════════════════════════════════════════════════
    async function checkHasVoted(hashedId, category) {
      if (!supabaseClient) return false;
      const { data } = await supabaseClient
        .from('eligible_voters')
        .select('voted_categories')
        .eq('student_id', hashedId)
        .maybeSingle();
      return !!(data && data.voted_categories && data.voted_categories.includes(category));
    }

    async function castVote(hashedId, category, candidateId) {
      if (!supabaseClient) throw new Error('Supabase client is not initialized.');
      const { data, error } = await supabaseClient.rpc('cast_vote', {
        p_student_id:    hashedId,
        p_category:      category,
        p_candidate_id:  candidateId,
        p_student_name:  sessionName,
        p_student_class: sessionClass
      });
      if (error) throw new Error(error.message);
      if (data && data.success === false) throw new Error(data.message || 'Vote rejected.');
      return data;
    }

    async function refreshResults() {
      if (!supabaseClient) {
        // Fallback or local results handling if offline
        console.warn('Supabase client is not available. Using local results.');
        return;
      }
      const { data, error } = await supabaseClient.from('votes').select('category, candidate_id');
      const r = { boy: {}, girl: {} };
      candidates.boy.forEach(c  => { r.boy[c.id]  = 0; });
      candidates.girl.forEach(c => { r.girl[c.id] = 0; });
      if (!error && data) {
        data.forEach(v => {
          if (r[v.category] !== undefined)
            r[v.category][v.candidate_id] = (r[v.category][v.candidate_id] || 0) + 1;
        });
      }
      votes = r;
      renderResults();
    }

    // ══════════════════════════════════════════════════
    //  RENDER CANDIDATES
    //  Grid IDs must match HTML: grid-head-boy / grid-head-girl
    // ══════════════════════════════════════════════════
    function renderCandidates(type) {
      const gridId = type === 'boy' ? 'grid-head-boy' : 'grid-head-girl';
      const grid   = document.getElementById(gridId);
      if (!grid) return;
      grid.innerHTML = '';

      candidates[type].forEach((c, i) => {
        const card     = document.createElement('div');
        card.className = 'candidate-card';
        card.id        = `card-${c.id}`;

        // Build photo HTML — fallback to initials if image missing or 'fallback-' prefix
        const initials = c.name.split(' ').map(n => n[0]).join('');
        const bgBoy    = 'linear-gradient(135deg,#00223e,#003057)';
        const bgGirl   = 'linear-gradient(135deg,#6b0000,#C8102E)';
        const bg       = type === 'boy' ? bgBoy : bgGirl;

        let photoHtml;
        if (c.photo.startsWith('fallback-')) {
          photoHtml = `<div class="candidate-photo" style="background:${bg};display:flex;align-items:center;justify-content:center;height:100%;color:#fff;font-size:2.8rem;font-weight:800;">${initials}</div>`;
        } else {
          photoHtml = `<img class="candidate-photo" src="${c.photo}" alt="${c.name}" loading="lazy"
            onerror="this.style.display='none';this.parentNode.insertAdjacentHTML('afterbegin','<div class=\\'candidate-photo\\' style=\\'background:${bg};display:flex;align-items:center;justify-content:center;height:100%;color:#fff;font-size:2.8rem;font-weight:800;\\'>${initials}</div>')" />`;
        }

        card.innerHTML = `
          <div class="candidate-photo-wrapper">
            ${photoHtml}
            <div class="candidate-number">${String(i+1).padStart(2,'0')}</div>
          </div>
          <div class="candidate-info">
            <div class="candidate-name">${c.name}</div>
            <div class="candidate-class">${c.cls}</div>
            <div class="candidate-quote">${c.quote}</div>
            <div class="candidate-tags">${c.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
            <button class="vote-btn" id="voteBtn-${c.id}"
              onclick="event.stopPropagation();selectCandidate('${type}','${c.id}')">
              Select Candidate
            </button>
          </div>
        `;
        card.addEventListener('click', () => selectCandidate(type, c.id));
        grid.appendChild(card);
      });
    }

    // ══════════════════════════════════════════════════
    //  SELECTION LOGIC
    // ══════════════════════════════════════════════════
    function selectCandidate(type, id) {
      if (hasVotedFlag) { showToast('Your ballot has already been submitted.'); return; }

      const prevId = type === 'boy' ? selectedBoy : selectedGirl;

      // Clear previous visual state
      if (prevId) {
        const pc = document.getElementById(`card-${prevId}`);
        const pb = document.getElementById(`voteBtn-${prevId}`);
        if (pc) pc.classList.remove('selected');
        if (pb) pb.textContent = 'Select Candidate';
      }

      // Toggle off if same card
      if (prevId === id) {
        if (type === 'boy') selectedBoy = null; else selectedGirl = null;
        setBadge(type, null);
        updateSubmitBtn();
        return;
      }

      // Apply new selection
      if (type === 'boy') selectedBoy = id; else selectedGirl = id;
      const card = document.getElementById(`card-${id}`);
      const btn  = document.getElementById(`voteBtn-${id}`);
      if (card) card.classList.add('selected');
      if (btn)  btn.textContent = '✓ Selected';

      const found = [...candidates.boy, ...candidates.girl].find(x => x.id === id);
      setBadge(type, found || null);
      updateSubmitBtn();

      // Mark tab check
      const checkEl = document.getElementById(`check-${type === 'boy' ? 'head-boy' : 'head-girl'}`);
      if (checkEl) checkEl.style.display = 'inline';

      if (found) showToast(`${found.name} selected`);
    }

    function setBadge(type, candidate) {
      const nameEl  = document.getElementById(type === 'boy' ? 'selectedBoyName'  : 'selectedGirlName');
      const badgeEl = document.getElementById(type === 'boy' ? 'badgeBoy'          : 'badgeGirl');
      if (nameEl)  nameEl.textContent = candidate ? candidate.name : 'Not selected';
      if (badgeEl) badgeEl.classList.toggle('filled', !!candidate);
    }

    function updateSubmitBtn() {
      const btn = document.getElementById('submitBtn');
      if (btn) btn.disabled = !selectedBoy || !selectedGirl || hasVotedFlag;
    }

    // ══════════════════════════════════════════════════
    //  TABS  (IDs: tab-head-boy, section-head-boy, etc.)
    // ══════════════════════════════════════════════════
    function switchTab(type) {
      ['head-boy','head-girl','deputy-head-boy','deputy-head-girl'].forEach(t => {
        const tab = document.getElementById(`tab-${t}`);
        const sec = document.getElementById(`section-${t}`);
        if (tab) tab.classList.toggle('active', t === type);
        if (sec) sec.classList.toggle('active', t === type);
      });
    }

    // ══════════════════════════════════════════════════
    //  VIEW TOGGLE
    // ══════════════════════════════════════════════════
    let adminInterval;
    function setView(view) {
      const voting = document.getElementById('votingWindow');
      const admin  = document.getElementById('adminWindow');
      clearInterval(adminInterval);
      if (view === 'voting') {
        if (voting) voting.style.display = 'block';
        if (admin)  admin.style.display = 'none';
      } else if (view === 'admin') {
        if (voting) voting.style.display = 'none';
        if (admin)  admin.style.display = 'block';
        refreshAdmin();
        adminInterval = setInterval(refreshAdmin, 8000);
      }
    }

    // ══════════════════════════════════════════════════
    //  CONFIRM MODAL
    // ══════════════════════════════════════════════════
    function openConfirmModal() {
      if (!selectedBoy || !selectedGirl) {
        showToast('Please select both a Head Boy and a Head Girl candidate.');
        return;
      }
      const boyC  = candidates.boy.find(c => c.id === selectedBoy);
      const girlC = candidates.girl.find(c => c.id === selectedGirl);
      if (!boyC || !girlC) return;

      function avatar(c, type) {
        const initials = c.name.split(' ').map(n => n[0]).join('');
        if (c.photo.startsWith('fallback-')) {
          const bg = type === 'boy' ? 'linear-gradient(135deg,#00223e,#003057)' : 'linear-gradient(135deg,#6b0000,#C8102E)';
          return `<div class="confirm-vote-avatar" style="background:${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-size:1rem;font-weight:700;">${initials}</div>`;
        }
        return `<img class="confirm-vote-avatar" src="${c.photo}" alt="${c.name}" />`;
      }

      document.getElementById('confirmVotes').innerHTML = `
        <div class="confirm-vote-row">
          ${avatar(boyC,'boy')}
          <div class="confirm-vote-info">
            <div class="confirm-vote-name">${boyC.name}</div>
            <div class="confirm-vote-role">Head Boy Selection</div>
          </div>
        </div>
        <div class="confirm-vote-row">
          ${avatar(girlC,'girl')}
          <div class="confirm-vote-info">
            <div class="confirm-vote-name">${girlC.name}</div>
            <div class="confirm-vote-role">Head Girl Selection</div>
          </div>
        </div>
      `;
      document.getElementById('confirmModal').classList.add('open');
    }

    function closeConfirmModal() {
      document.getElementById('confirmModal').classList.remove('open');
    }

    // ══════════════════════════════════════════════════
    //  SUBMIT BALLOT
    // ══════════════════════════════════════════════════
    async function submitVote() {
      if (!sessionName || !sessionClass) {
        showToast('Session expired. Please refresh the page.'); closeConfirmModal(); return;
      }
      if (!selectedBoy || !selectedGirl) {
        showToast('Please make your selections first.'); return;
      }
      closeConfirmModal();

      const btn = document.getElementById('submitBtn');
      if (btn) { btn.disabled = true; btn.innerHTML = '<span>Casting Ballot…</span>'; }

      try {
        const hashed = await hashId(sessionId);

        // Guard: check if already voted in DB
        const alreadyB = await checkHasVoted(hashed, 'boy');
        const alreadyG = await checkHasVoted(hashed, 'girl');
        if (alreadyB || alreadyG) {
          showToast('This account has already voted.');
          hasVotedFlag = true; showVotedState(); updateSubmitBtn(); return;
        }

        await castVote(hashed, 'boy',  selectedBoy);
        await castVote(hashed, 'girl', selectedGirl);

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

    function showVotedState() {
      const banner = document.getElementById('votedBanner');
      if (banner) banner.style.display = 'flex';
      [selectedBoy, selectedGirl].forEach(id => {
        if (!id) return;
        const card = document.getElementById(`card-${id}`);
        if (card) card.classList.add('selected');
      });
    }

    function closeSuccessModal() {
      const m = document.getElementById('successModal');
      if (m) m.classList.remove('open');
      resetSession();
    }

    function resetSession() {
      sessionStorage.clear();
      location.reload();
    }

    // ══════════════════════════════════════════════════
    //  ADMIN FUNCTIONS
    // ══════════════════════════════════════════════════
    function openAdminModal() {
      const m = document.getElementById('adminLoginModal');
      if (m) m.classList.add('open');
    }

    function closeAdmin() {
      setView('voting');
    }

    function verifyAdmin() {
      const pwd = document.getElementById('adminPassword').value;
      if (pwd === 'TwsAdmin2026') {
        const m = document.getElementById('adminLoginModal');
        if (m) m.classList.remove('open');
        document.getElementById('adminPassword').value = '';
        setView('admin');
      } else {
        showToast('Incorrect password');
      }
    }

    async function refreshAdmin() {
      if (!supabaseClient) {
        console.warn('Supabase not available.');
        return;
      }
      
      const { data, error } = await supabaseClient
        .from('votes')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error(error);
        return;
      }

      const r = { boy: {}, girl: {} };
      candidates.boy.forEach(c  => { r.boy[c.id]  = 0; });
      candidates.girl.forEach(c => { r.girl[c.id] = 0; });
      
      if (data) {
        data.forEach(v => {
          if (r[v.category] !== undefined && r[v.category][v.candidate_id] !== undefined) {
            r[v.category][v.candidate_id]++;
          }
        });
      }
      votes = r;
      renderAdminResults(data || []);
    }

    function getCandidateName(cat, id) {
      if (cat === 'boy') {
        const c = candidates.boy.find(x => x.id === id);
        return c ? c.name : id;
      } else {
        const c = candidates.girl.find(x => x.id === id);
        return c ? c.name : id;
      }
    }

    function renderAdminResults(ballotsData) {
      // 1. Render Tallies
      const grid = document.getElementById('adminResultsGrid');
      if (grid) {
        grid.innerHTML = '';
        ['boy','girl'].forEach(type => {
          const card      = document.createElement('div');
          card.className  = 'result-card';
          const label     = type === 'boy' ? '👑 Head Boy Standings' : '👑 Head Girl Standings';
          const total     = candidates[type].reduce((s,c) => s + (votes[type][c.id]||0), 0);

          const rows = candidates[type]
            .map(c => { const v = votes[type][c.id]||0; const p = total>0?Math.round(v/total*100):0; return {c,v,p}; })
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
        });

        requestAnimationFrame(() => setTimeout(() => {
          document.querySelectorAll('.result-bar-fill').forEach(b => { b.style.width = b.dataset.w; });
        }, 100));
      }

      // 2. Render Detailed Ballots
      const tbody = document.getElementById('adminBallotsBody');
      if (tbody) {
        tbody.innerHTML = '';
        if (ballotsData.length === 0) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No ballots cast yet.</td></tr>';
          return;
        }

        ballotsData.forEach(b => {
          const tr = document.createElement('tr');
          tr.style.borderBottom = '1px solid #e2e8f0';
          
          const timeStr = b.created_at ? new Date(b.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'}) : '-';
          
          tr.innerHTML = \`
            <td style="padding: 12px 16px; color: var(--text-light);">\${timeStr}</td>
            <td style="padding: 12px 16px; font-family: monospace;">\${b.student_id || '-'}</td>
            <td style="padding: 12px 16px; font-weight: 500;">\${b.student_name || '-'}</td>
            <td style="padding: 12px 16px;">\${b.student_class || '-'}</td>
            <td style="padding: 12px 16px; text-transform: capitalize;">\${b.category || '-'}</td>
            <td style="padding: 12px 16px; font-weight: 600; color: var(--primary);">\${getCandidateName(b.category, b.candidate_id)}</td>
          \`;
          tbody.appendChild(tr);
        });
      }
    }


    // ══════════════════════════════════════════════════
    //  CONFETTI
    // ══════════════════════════════════════════════════
    function launchConfetti() {
      const box = document.getElementById('confettiContainer');
      if (!box) return;
      box.innerHTML = '';
      const colors = ['#C8102E','#003057','#fff','#f87171','#38bdf8','#fbbf24'];
      for (let i = 0; i < 60; i++) {
        const p = document.createElement('div');
        p.className = 'confetti-piece';
        p.style.cssText = `left:${Math.random()*100}%;background:${colors[~~(Math.random()*colors.length)]};animation-delay:${Math.random()}s;animation-duration:${1.4+Math.random()*1.6}s;transform:rotate(${Math.random()*360}deg);width:${5+Math.random()*7}px;height:${5+Math.random()*7}px;border-radius:${Math.random()>.5?'50%':'2px'};`;
        box.appendChild(p);
      }
    }

    // ══════════════════════════════════════════════════
    //  TOAST
    // ══════════════════════════════════════════════════
    let toastTimer;
    function showToast(msg) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 2700);
    }

    // ══════════════════════════════════════════════════
    //  MODAL OUTSIDE-CLICK
    // ══════════════════════════════════════════════════
    document.getElementById('confirmModal').addEventListener('click', e => { if (e.target===e.currentTarget) closeConfirmModal(); });
    document.getElementById('successModal').addEventListener('click', e => { if (e.target===e.currentTarget) closeSuccessModal(); });

    // ══════════════════════════════════════════════════
    //  COUNTDOWN CLOCK
    // ══════════════════════════════════════════════════
    function updateClock() {
      const now = new Date(), midnight = new Date();
      midnight.setHours(24,0,0,0);
      const d = midnight - now;
      const h = Math.floor(d/3600000), m = Math.floor(d%3600000/60000), s = Math.floor(d%60000/1000);
      const p = n => String(n).padStart(2,'0');
      const el = document.getElementById('timerDisplay');
      if (el) el.innerHTML = `⏳ Election closes in <strong>${p(h)}:${p(m)}:${p(s)}</strong> · Your vote is anonymous &amp; secure`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    // ══════════════════════════════════════════════════
    //  BOOT
    // ══════════════════════════════════════════════════
    init();
  