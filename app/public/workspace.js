import { initHandoff } from './handoff.js';
import { initVoice } from './voice.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
async function request(url, body) {
  const r = await fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Could not save your changes.');
  return data;
}
export async function initWorkspace({ onSelection, onRefresh, onStart, onPreview, onReport }) {
  const openHandoff=initHandoff({onReport});
  let catalog = [], selected = [], questions = [], current = null, dirty = false, runner, hasKey, busy = false;
  const root = document.createElement('section');
  root.id = 'workspace'; root.className = 'workspace';
  root.innerHTML = `
    <div class="ws-heading"><div><span class="eyebrow">A room built around your question</span><h1>Put your next move to the test.</h1><p>Choose the minds. Set the context. Get a different perspective.</p></div><button class="ghost" type="button" id="previewRoom">Preview room <span aria-hidden="true">↗</span></button></div>
    <div class="ws-layout">
      <aside class="question-library"><div class="ws-section-head"><h2>Your questions</h2><button class="ghost" type="button" id="addQuestion" aria-label="New question">＋ New</button></div><div id="questionList"></div><p class="local-note">Saved on this Mac.<br>Profiles and questions stay out of GitHub.</p></aside>
      <form id="questionForm" class="question-editor">
        <div class="ws-section-head"><span class="eyebrow">01 / The question</span><span id="saveState" role="status">New question</span></div>
        <label>Give it a title<input id="questionTitle" maxlength="100" minlength="3" required placeholder="Should we launch the new product?"></label>
        <label>What do you want to validate?<textarea id="questionPrompt" rows="6" maxlength="4000" minlength="10" required placeholder="Describe your decision, the options, what you already know, your constraints and what success would look like."></textarea></label>
        <button class="ghost record-idea" type="button" id="recordIdea">● Record idea</button>
        <p class="field-note">Or dictate your idea, review the text and get a suggested panel.</p>
        <div class="ws-modes"><label><input type="radio" name="questionMode" value="full" checked> Full <small>3 rounds</small></label><label><input type="radio" name="questionMode" value="quick"> Quick <small>2–3 rounds</small></label></div>
        <p class="field-note">Both modes use every validator you select.</p>
        <label>External research<select id="questionResearch"><option value="focused">Focused — check the decisive facts</option><option value="deep">Deep — investigate every validator’s angle</option><option value="none">None — stored knowledge and your brief</option></select></label>
        <p class="field-note" id="researchHelp">Each validator investigates relevant evidence before answering. Research runs in your chosen chat when its tools are available.</p>
        <div class="ws-actions"><button class="convene" type="submit" id="prepareQuestion">Continue in my AI chat</button><button class="ghost" type="button" id="saveQuestion">Save question</button><button class="ghost" type="button" id="runQuestion" hidden>Run with API</button></div>
        <p class="field-note" id="runnerNote">Use your ChatGPT or Claude subscription. Download the brief, open your chat and bring its result back here.</p>
        <p class="ws-error" id="questionError" role="alert"></p>
        <div class="handoff" id="questionHandoff" hidden><span class="eyebrow">Ready for Codex</span><p>Paste this into Codex with this repository open. Your selected panel is saved.</p><code id="questionCommand"></code><button class="ghost" type="button" id="copyCommand">Copy command</button><p class="field-note">Preparing does not start a run. The room will open automatically when the council starts writing its session.</p></div>
      </form>
      <section class="validator-picker"><div class="ws-section-head"><span class="eyebrow">02 / Your validators</span><span id="selectionCount"></span></div><p class="field-note">Choose 1–9 perspectives for this question.</p><button class="ghost" type="button" id="suggestValidators">Suggest validators</button><div id="panelSuggestion" class="panel-suggestion" role="status" hidden></div><div class="picker-tools"><input type="search" id="validatorSearch" placeholder="Search name or expertise" aria-label="Search validators"><button class="ghost" type="button" id="addValidator">＋ Add</button></div><div id="validatorGrid" class="validator-grid"></div></section>
    </div>`;
  document.querySelector('main').before(root);
  const dialog = document.createElement('dialog'); dialog.id = 'validatorDialog'; dialog.className = 'validator-dialog';
  dialog.innerHTML = `<div class="ws-section-head"><div><span class="eyebrow">Your validator library</span><h2>Create a new perspective.</h2></div><button class="ghost" type="button" id="closeValidator" aria-label="Close validator library">✕</button></div><div class="validator-library-layout"><aside><button class="ghost" type="button" id="newValidator">＋ New validator</button><div id="profileList"></div></aside><form id="validatorForm"><input type="hidden" name="key"><div class="ws-two"><label>Name<input name="name" maxlength="80" minlength="2" required placeholder="A person or an original character"></label><label>Expertise<input name="pillar" maxlength="120" minlength="3" required placeholder="Education, product, finance…"></label></div><label>Core question they ask<input name="question" maxlength="240" minlength="10" required placeholder="What evidence would change our mind?"></label><label>Perspective and attributes<textarea name="perspective" rows="3" maxlength="3000" minlength="10" required placeholder="Their background, strengths, biases, tone and how they challenge an idea."></textarea></label><label>Principles and frameworks<textarea name="principles" rows="3" maxlength="6000" placeholder="The values, models or methods they should apply."></textarea></label><label>Reference notes<textarea name="knowledge" rows="4" maxlength="16000" placeholder="Specific information, examples and context this validator should use. Mark assumptions clearly."></textarea></label><label>Source links <span class="field-note">One per line · optional</span><textarea name="sources" rows="2" placeholder="https://…"></textarea></label><p class="field-note">Saving a profile stores links without fetching them. During a researched run, validators may inspect relevant public sources. All validators are simulations.</p><label class="color-label">Accent color<input type="color" name="color" value="#55d6be"></label><p id="validatorError" class="ws-error" role="alert"></p><button class="convene" id="saveValidator" type="submit">Save validator</button></form><section id="builtinProfile" hidden></section></div>`;
  document.body.append(dialog);
  function feedback(message = '') { $('#questionError').textContent = message; }
  function markDirty() { dirty = true; $('#saveState').textContent = 'Unsaved changes'; $('#questionHandoff').hidden = true; feedback(); }
  function remember(id) { try { localStorage.setItem('validators-question', id || ''); } catch {} }
  function renderQuestions() {
    $('#questionList').innerHTML = questions.length ? questions.map(q => `<button type="button" class="question-item ${q.id === current ? 'current' : ''}" data-question="${esc(q.id)}"><strong>${esc(q.title)}</strong><span>${q.seats.length} validator${q.seats.length === 1 ? "" : "s"} · ${esc(q.mode)} · ${esc(q.researchMode || "focused")} research</span></button>`).join('') : '<p class="field-note empty-questions">Your saved questions will appear here. Each keeps its own panel.</p>';
  }
  function renderSelection() {
    const term = $('#validatorSearch').value.toLowerCase();
    $('#selectionCount').textContent = `${selected.length} / 9 selected`;
    const filtered = catalog.filter(s => [s.name, s.pillar, s.perspective].join(' ').toLowerCase().includes(term));
    $('#validatorGrid').innerHTML = filtered.length ? filtered.map(s => `<label class="validator-option ${selected.includes(s.key) ? 'selected' : ''}"><input type="checkbox" value="${esc(s.key)}" ${selected.includes(s.key) ? 'checked' : ''} ${!selected.includes(s.key) && selected.length >= 9 ? 'disabled' : ''}><span class="validator-avatar" style="--validator-color:${/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#55d6be'}">${s.portraits?.base ? `<img src="${esc(s.portraits.base)}" alt="" loading="lazy">` : esc(s.initials)}</span><span class="validator-info"><strong>${esc(s.name)}</strong><small>${esc(s.pillar)}</small>${s.custom ? '<em>Custom</em>' : ''}</span><span class="selection-tick" aria-hidden="true">✓</span></label>`).join('') : '<p class="field-note">No matching validators. Add your own perspective.</p>';
    onSelection(selected);
  }
  async function refresh() {
    const r = await onRefresh(); catalog = r.seats; runner = r.runner; hasKey = r.hasKey;
    if(r.hosted){$('.local-note').textContent='Saved to your signed-in private workspace.';}
    return r;
  }
  function show() { root.hidden = false; document.querySelector('main').hidden = true; }
  function hide() { root.hidden = true; document.querySelector('main').hidden = false; }
  function loadQuestion(q) {
    current = q?.id || null; $('#panelSuggestion').hidden = true;
    $('#questionTitle').value = q?.title || ''; $('#questionPrompt').value = q?.prompt || '';
    $(`input[name="questionMode"][value="${q?.mode || 'full'}"]`).checked = true;
    selected = [...(q?.seats || catalog.filter(s => s.default).map(s => s.key))];
    if (!q) selected = [...defaults];
    $('#questionResearch').value = q?.researchMode || 'focused'; updateRunner();
    dirty = false; remember(current); $('#saveState').textContent = q ? (runner === 'handoff' ? 'Saved to your private workspace' : 'Saved on this Mac') : 'New question';
    $('#questionHandoff').hidden = true; feedback(); renderSelection(); renderQuestions(); show();
  }
  function mayLeave() { return !dirty || window.confirm('Discard the unsaved changes to this question?'); }
  async function save(prepare = false) {
    if (!$('#questionForm').reportValidity()) return null;
    if (!selected.length) { feedback('Choose at least one validator.'); return null; }
    const data = { ...(current ? { id: current } : {}), title: $('#questionTitle').value, prompt: $('#questionPrompt').value, mode: $('input[name="questionMode"]:checked').value, researchMode: $('#questionResearch').value, seats: selected };
    const { question } = await request('/api/questions', data);
    current = question.id; dirty = false; remember(current);
    questions = [question, ...questions.filter(q => q.id !== current)]; renderQuestions();
    $('#saveState').textContent = runner === 'handoff' ? 'Saved to your private workspace' : 'Saved on this Mac'; feedback();
    if (prepare) await openHandoff(question,catalog);

    return question;
  }
  async function action(fn) {
    if (busy) return; busy = true;
    for (const id of ['saveQuestion','prepareQuestion','runQuestion']) $('#' + id).disabled = true;
    try { await fn(); } catch (e) { feedback(e.message); }
    finally { busy = false; for (const id of ['saveQuestion','prepareQuestion','runQuestion']) $('#' + id).disabled = false; updateRunner(); }
  }
  function updateRunner() {
    const mode = $('#questionResearch').value;
    $('#runQuestion').disabled = mode !== 'none';
    $('#researchHelp').textContent = mode === 'deep' ? 'Each validator investigates alternatives, conflicting evidence and practical constraints. More thorough; uses more time and your chat plan’s capacity.' : mode === 'focused' ? 'Each validator checks the few facts most likely to change the decision. Research runs in your chosen chat when its tools are available.' : 'Uses stored perspectives and your brief. No elective web research is claimed.';
    if (runner === 'api' && hasKey) $('#runnerNote').textContent = mode === 'none' ? 'Run with API starts a paid, unresearched Anthropic council.' : 'Prepare in Codex supports research. The separate API runner has no browsing tools.';
  }
  $('#questionForm').addEventListener('input', () => { markDirty(); updateRunner(); });
  $('#questionForm').addEventListener('submit', e => { e.preventDefault(); action(() => save(true)); });
  $('#saveQuestion').onclick = () => action(() => save());
  $('#runQuestion').onclick = () => action(async () => { const q = await save(); if (!q) return; const r = await request('/api/council', { questionId: q.id }); hide(); onStart(r.id); });
  $('#copyCommand').onclick = async () => { try { await navigator.clipboard.writeText($('#questionCommand').textContent); $('#saveState').textContent = 'Command copied'; } catch { feedback('Select the command and copy it manually.'); } };
  $('#previewRoom').onclick = () => { onPreview(); hide(); };
  $('#addQuestion').onclick = () => { if (mayLeave()) loadQuestion(null); };
  $('#questionList').onclick = e => { const b = e.target.closest('[data-question]'); if (b && b.dataset.question !== current && mayLeave()) loadQuestion(questions.find(q => q.id === b.dataset.question)); };
  $('#validatorSearch').oninput = renderSelection;
  $('#validatorGrid').onchange = e => {
    const k = e.target.value;
    selected = e.target.checked ? [...selected, k] : selected.filter(x => x !== k);
    markDirty(); renderSelection();
  };
  function renderProfiles() {
    $('#profileList').innerHTML = catalog.map(s => `<button class="profile-item" type="button" data-profile="${esc(s.key)}"><strong>${esc(s.name)}</strong><small>${s.custom ? 'Custom · edit' : esc(s.pillar)}</small></button>`).join('');
  }
  function editProfile(s) {
    $('#builtinProfile').dataset.key = s?.key || '';
    $('#validatorError').textContent = ''; $('#validatorForm').hidden = !!s && !s.custom; $('#builtinProfile').hidden = !s || s.custom;
    if (s && !s.custom) {
      $('#builtinProfile').innerHTML = `<span class="eyebrow">Included validator</span><h2>${esc(s.name)}</h2><h3>${esc(s.pillar)}</h3><p>${esc(s.question || '')}</p><p class="field-note">This simulated perspective uses the bundled public-source research. To create your own variation, add a new validator with a distinct name.</p><button class="ghost" type="button" id="profileVariation">Create a variation</button>`;
      loadKnowledge(s);
      $('#profileVariation').onclick = () => editProfile({ ...s, key: '', name: `${s.name} — my variation`, custom: true });
      return;
    }
    const f = $('#validatorForm'); f.reset();
    for (const key of ['key','name','pillar','question','perspective','principles','knowledge','sources','color']) f.elements[key].value = key === 'sources' ? (s?.sources || []).join('\n') : s?.[key] || (key === 'color' ? '#55d6be' : '');
    $('#saveValidator').textContent = s?.key ? 'Save changes' : 'Save validator';
  }
  async function loadKnowledge(s) {
    const target = $('#builtinProfile');
    try {
      const data = await request('/api/knowledge/' + encodeURIComponent(s.key));
      if (target.dataset.key !== s.key) return;
      const view = document.createElement('div'); view.className = 'knowledge-view';
      const labels = {'_hot.md':'Quick brief','frameworks.md':'Frameworks','principles.md':'Principles','positions.md':'Positions and changes','voice.md':'Speaking style','stories.md':'Examples and stories','books.md':'Books','sources.md':'Source index'};
      view.innerHTML = `<h3>What is stored</h3><p>${data.wordCount.toLocaleString()} words of notes · ${data.sourceCount} indexed source IDs · ${data.files.length} files</p><p class="field-note">${esc(data.note)}</p><h3>What this validator researches</h3><p>${esc(data.lens.focus)}</p><ul>${data.lens.investigate.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="field-note">${esc(data.lens.boundary)}</p>${data.files.map(f=>`<details><summary>${esc(labels[f.name] || f.name)}</summary><pre>${esc(f.content)}</pre></details>`).join('')}<details><summary>Persona instructions</summary><pre>${esc(data.agent)}</pre></details>`;
      target.append(view);
    } catch (e) { if (target.dataset.key === s.key) { const p = document.createElement('p'); p.className = 'ws-error'; p.textContent = e.message; target.append(p); } }
  }
  function openLibrary(fresh = false) { renderProfiles(); editProfile(fresh ? null : catalog.find(s => s.custom) || null); if (!dialog.open) dialog.showModal(); }
  $('#addValidator').onclick = () => openLibrary(true);
  $('#closeValidator').onclick = () => dialog.close(); $('#newValidator').onclick = () => editProfile(null);
  $('#profileList').onclick = e => { const b = e.target.closest('[data-profile]'); if (b) editProfile(catalog.find(s => s.key === b.dataset.profile)); };
  $('#validatorForm').onsubmit = async e => {
    e.preventDefault(); $('#saveValidator').disabled = true; $('#validatorError').textContent = '';
    try {
      const data = Object.fromEntries(new FormData(e.target));
      data.sources = data.sources.split('\n').map(s => s.trim()).filter(Boolean);
      if (!data.key) delete data.key;
      const { validator } = await request('/api/validators', data);
      await refresh();
      if (!selected.includes(validator.key) && selected.length < 9) { selected.push(validator.key); markDirty(); }
      renderSelection(); dialog.close(); $('#saveState').textContent = dirty ? 'Validator saved · question has unsaved changes' : 'Validator saved';
    } catch (err) { $('#validatorError').textContent = err.message; }
    finally { $('#saveValidator').disabled = false; }
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-open-studio]')) show(); if (e.target.closest('[data-open-library]')) openLibrary(); });
  function applySuggestion(data) {
    selected = [...data.seats]; renderSelection(); markDirty();
    $('#panelSuggestion').hidden = false;
    $('#panelSuggestion').innerHTML = `<p>${esc(data.note)}</p><ul>${data.recommendations.map(x => `<li><b>${esc(x.name)}</b> — ${esc(x.reason)}</li>`).join('')}</ul><p>Adjust any selection below. This does not start a council.</p>`;
  }
  $('#suggestValidators').onclick = async () => {
    const prompt = $('#questionPrompt').value, key = current, panel = selected.join(',');
    $('#suggestValidators').disabled = true; feedback();
    try {
      const data = await request('/api/recommendations', { prompt });
      if (current !== key || $('#questionPrompt').value !== prompt || selected.join(',') !== panel) { feedback('Your question or panel changed. Request a fresh suggestion when ready.'); return; }
      applySuggestion(data);
    } catch (e) { feedback(e.message); }
    finally { $('#suggestValidators').disabled = false; }
  };
  initVoice({ button: $('#recordIdea'), async onTranscript(text) {
    if (text.length < 10) throw new Error('Add enough detail to describe the idea in a sentence.');
    const existing = $('#questionPrompt').value.trim(), prompt = existing ? existing + '\n\n' + text : text;
    if (prompt.length > 4000) throw new Error('The combined question exceeds 4,000 characters. Shorten this transcript before adding it.');
    const data = await request('/api/recommendations', { prompt });
    $('#questionPrompt').value = prompt;
    if (!$('#questionTitle').value.trim()) $('#questionTitle').value = text.slice(0, 80).trim();
    applySuggestion(data);
  } });
  const r = await refresh(); const defaults = [...r.board.default];
  questions = (await request('/api/questions')).questions;
  $('#runQuestion').hidden = runner !== 'api' || !hasKey;
  if (runner === 'api' && hasKey) $('#runnerNote').textContent = 'Prepare in Codex uses your Codex workflow. Run with API starts a paid Anthropic run.';
  let last; try { last = localStorage.getItem('validators-question'); } catch {}
  loadQuestion(questions.find(q => q.id === last) || null);
  return { show, hide, newQuestion() { if (mayLeave()) loadQuestion(null); } };
}
