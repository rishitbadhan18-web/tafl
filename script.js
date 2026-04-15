/* ================================================================
   NAVIGATION
   ================================================================ */
function showPage(name, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  if (btn) btn.classList.add('active');
  if (name === 'quiz' && qIdx === 0) { loadQ(); }
}

/* ================================================================
   HIERARCHY — toggle expand
   ================================================================ */
function toggleLayer(n, e) {
  e.stopPropagation();
  const el = document.getElementById('layer-' + n);
  el.classList.toggle('open');
  const chevron = el.querySelector(':scope > .h-layer-header .h-chevron');
  if (chevron) chevron.style.transform = el.classList.contains('open') ? 'rotate(180deg)' : 'rotate(0deg)';
}

/* ================================================================
   HIERARCHY — inline "Try it" mini tester
   ================================================================ */
// Map layer type numbers to a canonical langDef key
const layerLangMap = { 0: 0, 1: 1, 2: 2, 3: 3 };

function toggleLayerTryIt(layerNum, e) {
  if (e) e.stopPropagation();
  const bar = document.getElementById('tryit-' + layerNum);
  if (!bar) return;
  const isOpen = bar.classList.contains('open');
  // Close all others first
  [0, 1, 2, 3].forEach(n => {
    const b = document.getElementById('tryit-' + n);
    if (b) b.classList.remove('open');
  });
  if (!isOpen) {
    bar.classList.add('open');
    const inp = document.getElementById('tryit-input-' + layerNum);
    if (inp) { inp.focus(); runLayerTest(layerNum); }
  }
}

function runLayerTest(layerNum) {
  const langId = layerLangMap[layerNum];
  const lang = langDefs[langId];
  const inp = document.getElementById('tryit-input-' + layerNum);
  const resEl = document.getElementById('tryit-result-' + layerNum);
  if (!lang || !inp || !resEl) return;

  const s = inp.value;
  const result = lang.test(s);

  // Render compact verdict
  if (result.accept === null) {
    resEl.innerHTML = `<span class="tryit-badge tryit-unk">⚠ UNDECIDABLE</span><span class="tryit-reason">TM may loop — outcome unknown</span>`;
  } else if (result.accept) {
    const lastStep = result.steps[result.steps.length - 1] || '';
    resEl.innerHTML = `<span class="tryit-badge tryit-ok">✓ ACCEPTED</span><span class="tryit-reason">${lastStep}</span>`;
  } else {
    const lastStep = result.steps[result.steps.length - 1] || '';
    resEl.innerHTML = `<span class="tryit-badge tryit-fail">✗ REJECTED</span><span class="tryit-reason">${lastStep}</span>`;
  }
}

/* Navigation shortcut from chips */
function goTesterLang(lang, str) {
  document.querySelectorAll('.nav-tab')[3].click();
  setTimeout(() => { selectTestLang(lang); document.getElementById('testInput').value = str; runTest(); }, 100);
}

/* ================================================================
   VENN DIAGRAM
   ================================================================ */
/* ================================================================
   INTERACTIVE VENN — DATA + LOGIC
   ================================================================ */

const VENN_DATA = [
  /* ── TYPE-0 ─────────────────────────────────────────────── */
  {
    type: 0, name: 'Recursively Enumerable', badge: 'TYPE-0', abbr: 'RE',
    color: '#f5b830', colorDim: 'rgba(212,144,15,0.12)',
    grammar: {
      form: 'α → β',
      note: 'α∈(V∪Σ)⁺,  β∈(V∪Σ)*  — no restriction on form.\nLHS must contain at least one symbol; it can be any non-empty string. RHS can be empty (ε).'
    },
    machine: {
      name: 'Turing Machine (TM)',
      desc: 'M = (Q, Σ, Γ, δ, q₀, q_acc, q_rej)\nInfinite R/W tape. Transition δ: Q×Γ → Q×Γ×{L,R}.\nAccepts by entering q_acc; rejects by entering q_rej OR looping forever.'
    },
    decidability: {
      yes: false, label: 'Semi-decidable',
      text: 'TM accepts w iff w∈L but may loop forever if w∉L. The complement co-RE is NOT semi-decidable in general. A language is fully decidable iff both it and its complement are in RE.'
    },
    complexity: 'RE-complete / Σ₁⁰  (arithmetic hierarchy)',
    closure: [
      { op: '∪', yes: true },
      { op: '∩', yes: true },
      { op: '·', yes: true },
      { op: 'Σ*', yes: true },
      { op: '¬', yes: false, note: 'co-RE ≠ RE' },
      { op: 'Rev', yes: true },
    ],
    pumping: 'No pumping lemma. Membership reduces to the halting problem — undecidable in general.\nRice\'s Theorem implies no non-trivial semantic property of TM programs is decidable.\nExample: you cannot decide if two TMs recognize the same language, if a TM ever outputs "hello", or if a TM halts on all inputs.',
    examples: [
      { lang: 'L_halt', full: 'L_halt = {⟨M,w⟩ | TM M halts on w}', note: 'The halting problem — canonical undecidable language. Proven undecidable by Turing in 1936 via diagonalization. In RE but not decidable.' },
      { lang: 'L_u', full: 'L_u = {⟨M,w⟩ | TM M accepts w}', note: 'Universal TM language. Recognized by the Universal TM U which simulates M on w. In RE; its complement (co-TM-acceptance) is not in RE.' },
      { lang: 'PCP', full: 'Post Correspondence Problem', note: 'Given tiles (u_i, v_i), does a sequence exist where concat of top strings = concat of bottom strings? RE but undecidable. Often used to prove other problems undecidable.' },
      { lang: 'L_eq', full: 'L_eq = {⟨M₁,M₂⟩ | L(M₁) = L(M₂)}', note: 'TM equivalence. Not even RE — it\'s Π₂⁰-complete, two levels above RE in the arithmetic hierarchy.' },
    ],
    theorems: [
      { name: "Rice's Theorem", body: 'For any non-trivial semantic property P of languages, the set {⟨M⟩ | L(M) satisfies P} is undecidable. Corollary: you cannot decide if a TM halts on all inputs, accepts at least one string, computes a specific function, or any other meaningful property.' },
      { name: 'Church-Turing Thesis', body: 'Every effectively computable function (informal notion) is Turing-computable. Not a theorem but a thesis — justifies TMs as the universal model of computation.' },
      { name: 'co-RE separation', body: 'RE ≠ co-RE. A language is decidable (recursive) iff both it and its complement are RE. This means the halting problem\'s complement is not in RE — no TM can recognize "does not halt".' },
    ],
    containment: 'Contains all other classes: CSL ⊊ RE,  CFL ⊊ RE,  REG ⊊ RE'
  },

  /* ── TYPE-1 ─────────────────────────────────────────────── */
  {
    type: 1, name: 'Context-Sensitive', badge: 'TYPE-1', abbr: 'CSL',
    color: '#44d4a8', colorDim: 'rgba(46,140,120,0.12)',
    grammar: {
      form: 'αAβ → αγβ',
      note: 'A∈V (single non-terminal), α,β∈(V∪Σ)*, γ∈(V∪Σ)⁺.\nMonotone constraint: |αAβ| ≤ |αγβ|. Strings only grow during derivation.\nException: S→ε is allowed if S doesn\'t appear on any RHS.'
    },
    machine: {
      name: 'Linear Bounded Automaton (LBA)',
      desc: 'TM restricted to a tape of size c·|w| (linear in input length).\nAlways terminates — finite configurations imply halting.\n|Q| × c·|w| × c·|w| = polynomial bound on configurations.'
    },
    decidability: {
      yes: true, label: 'Decidable',
      text: 'Decidable because LBA has at most |Q|·|Γ|^(c|w|)·c|w| distinct configurations (all bounded by input length). Enumerate all; detect cycles. Membership is PSPACE-complete in general.'
    },
    complexity: 'PSPACE-complete  (membership problem)',
    closure: [
      { op: '∪', yes: true },
      { op: '∩', yes: true },
      { op: '·', yes: true },
      { op: 'Σ*', yes: true },
      { op: '¬', yes: true, note: 'PSPACE=coPSP' },
    ],
    pumping: 'No classical pumping lemma for CSL.\nKey structural property: the monotone constraint means every sentential form is at least as long as the previous one. Derivations are bounded in length.\nFor non-CSL proofs: show the language requires shrinking productions, or use closure properties with a known non-CSL.',
    examples: [
      { lang: 'aⁿbⁿcⁿ', full: 'L = {aⁿbⁿcⁿ | n≥1}', note: 'The canonical CSL. Requires counting three equal groups. Fails CFL pumping lemma for any decomposition of a^p b^p c^p. CSG: uses context-sensitive rules to coordinate B and C symbols.' },
      { lang: 'ww', full: 'Copy language L = {ww | w∈{a,b}*}', note: 'LBA marks the midpoint and verifies both halves match character-by-character. Not CFL (CFL pumping lemma fails). Useful in compiler theory for detecting exact code repetition.' },
      { lang: 'aⁿ prime', full: 'L = {aⁿ | n is prime}', note: 'Requires primality testing. LBA can compute trial division in O(n) space. Demonstrates that number-theoretic properties can be CSL.' },
      { lang: 'aⁿ²', full: 'L = {a^(n²) | n≥1} = {a, aaaa, aaaaaaaaa, ...}', note: 'LBA computes n² via repeated addition in O(n) tape. Perfect squares. Higher powers a^(n³), a^(n^k) are all CSL.' },
    ],
    theorems: [
      { name: 'Monotone constraint', body: 'Productions αAβ→αγβ satisfy |LHS|≤|RHS|. This means the sentential form only grows, bounding derivation length by |Γ|^|tape| — making membership decidable.' },
      { name: 'LBA open problem', body: 'Whether DLBA = NLBA is open — analogous to P=NP. Deterministic vs. nondeterministic LBA: do they recognize the same class? If DLBA=NLBA then CSL=co-CSL, already known. Open since 1963.' },
      { name: 'Savitch\'s theorem', body: 'NSPACE(f(n)) ⊆ DSPACE(f(n)²). For LBA: NPSPACE ⊆ PSPACE = NPSPACE. This is why CSL is closed under complement — PSPACE = coPSPACE.' },
    ],
    containment: 'Contains: CFL ⊊ CSL,  REG ⊊ CSL.  Contained in: CSL ⊊ RE'
  },

  /* ── TYPE-2 ─────────────────────────────────────────────── */
  {
    type: 2, name: 'Context-Free', badge: 'TYPE-2', abbr: 'CFL',
    color: '#b878f0', colorDim: 'rgba(122,68,176,0.13)',
    grammar: {
      form: 'A → γ',
      note: 'A∈V (exactly one non-terminal on LHS), γ∈(V∪Σ)*.\nContext of A is ignored — replacement depends only on A itself.\nCNF (Chomsky Normal Form): A→BC | a. Every CFG can be converted to CNF.'
    },
    machine: {
      name: 'Nondeterministic Pushdown Automaton (NPDA)',
      desc: 'PDA = (Q, Σ, Γ, δ, q₀, Z₀, F)\nStack provides unbounded but O(n) memory. δ:Q×(Σ∪{ε})×Γ→P_fin(Q×Γ*).\nDPDA (deterministic) recognizes a proper subset: DCFL ⊊ CFL.'
    },
    decidability: {
      yes: true, label: 'Decidable',
      text: 'Membership decidable via CYK in O(n³|G|). Earley parser: O(n³) general, O(n²) unambiguous, O(n) for LR/LL grammars. Emptiness, finiteness, and ambiguity testing: all decidable.'
    },
    complexity: 'O(n³) CYK  ·  O(n) for DCFL (LR parsers)',
    closure: [
      { op: '∪', yes: true },
      { op: '∩', yes: false, note: 'CFL∩CFL may be CSL' },
      { op: '·', yes: true },
      { op: 'Σ*', yes: true },
      { op: '¬', yes: false, note: '¬CFL may not be CFL' },
    ],
    pumping: 'CFL Pumping Lemma (uvxyz Lemma): ∀L∈CFL, ∃p>0 s.t. ∀w∈L with |w|≥p:\nw = uvxyz  where  |vy|≥1,  |vxy|≤p,  ∀i≥0: uvⁱxyⁱz∈L.\nv and y are pumped simultaneously. Proof: pick a long enough string, use the parse tree — a path of length >|V| must repeat a non-terminal (pigeonhole).\nOgden\'s Lemma: stronger version, marks "distinguished" positions, gives tighter proofs.',
    examples: [
      { lang: 'aⁿbⁿ', full: 'L = {aⁿbⁿ | n≥0}', note: 'The canonical CFL. Stack pushes for each \'a\', pops for each \'b\'. Grammar: S→aSb|ε. Every prefix has #a≥#b; whole string has #a=#b.' },
      { lang: 'Brackets', full: 'Balanced parentheses {w | every prefix has #(≥#)}', note: 'Basis of all syntactic parsing. Grammar: S→(S)S|ε. Stack depth = current nesting depth. Powers all compilers and interpreters.' },
      { lang: 'Palindromes', full: 'L_pal = {w | w = wᴿ, w∈{a,b}*}', note: 'Requires NPDA. DPDA cannot recognize over {a,b} without end-marker. Grammar: S→aSa|bSb|a|b|ε. Non-determinism needed to guess the midpoint.' },
      { lang: 'Programs', full: 'Most programming language grammars (BNF/EBNF syntax)', note: 'C, Java, Python, Rust, etc. The theoretical basis of all LR(k) and LL(k) parsers. Context-free is exactly the power needed for recursive structure (nested calls, expressions).' },
    ],
    theorems: [
      { name: 'CYK Algorithm', body: 'Convert grammar to CNF, then fill an n×n DP table T where T[i,j] = {NT deriving w[i..j]}. Build bottom-up. Entry T[1,n] contains S iff w∈L. Time O(n³|G|), Space O(n²|G|).' },
      { name: 'DCFL ≠ CFL', body: 'Deterministic PDA recognizes a proper subset of CFL. aⁿbⁿ is DCFL; palindromes over {a,b} are not DCFL. DCFL is not closed under union (unlike CFL) or complement, but DCFL ⊊ CFL ⊊ CSL.' },
      { name: 'Inherent Ambiguity', body: 'Some CFLs have no unambiguous grammar (every grammar for them is ambiguous). Example: {aⁿbⁿcᵐ | n,m≥0} ∪ {aⁿbᵐcᵐ | n,m≥0} is inherently ambiguous. Ambiguity of a grammar is undecidable.' },
    ],
    containment: 'Contains: REG ⊊ CFL.  Contained in: CFL ⊊ CSL ⊊ RE'
  },

  /* ── TYPE-3 ─────────────────────────────────────────────── */
  {
    type: 3, name: 'Regular', badge: 'TYPE-3', abbr: 'REG',
    color: '#7adc50', colorDim: 'rgba(62,138,44,0.13)',
    grammar: {
      form: 'A → aB  |  a',
      note: 'Right-linear: A→aB or A→a  (A,B∈V, a∈Σ).\nEquivalently left-linear: A→Ba | a.\nOnly one non-terminal, always at one end of the RHS. Terminal-only productions allowed.'
    },
    machine: {
      name: 'Deterministic Finite Automaton (DFA) / NFA',
      desc: 'DFA: M=(Q,Σ,δ,q₀,F),  δ:Q×Σ→Q.  O(1) memory (finite states only).\nNFA: δ:Q×(Σ∪{ε})→P(Q). NFA and DFA are equivalent in power (subset construction).\nNFA→DFA can be exponential: |Q_DFA| ≤ 2^|Q_NFA|. Minimal DFA is unique (up to isomorphism).'
    },
    decidability: {
      yes: true, label: 'Fully Decidable',
      text: 'All decision problems decidable: membership O(n), emptiness O(|Q|), universality, equivalence O(|Q₁|·|Q₂|), inclusion, minimization O(|Q|log|Q|). Regular languages have the best computational properties of any infinite class.'
    },
    complexity: 'O(n) membership (DFA)  ·  Hopcroft minimization O(|Q|·|Σ|·log|Q|)',
    closure: [
      { op: '∪', yes: true },
      { op: '∩', yes: true },
      { op: '·', yes: true },
      { op: 'Σ*', yes: true },
      { op: '¬', yes: true, note: 'Boolean complete' },
      { op: 'Rev', yes: true },
    ],
    pumping: 'Regular Pumping Lemma: ∀L∈REG, ∃p>0 s.t. ∀w∈L with |w|≥p, w=xyz where |xy|≤p, |y|≥1, ∀i≥0: xyⁱz∈L.\nProof: DFA has p states; on input of length ≥p, some state repeats (pigeonhole) — the loop is the pumpable segment.\n\nMyhill-Nerode Theorem (iff characterization): L is regular ⟺ ~_L (where x~_L y iff ∀z: xz∈L ↔ yz∈L) has finite index. This gives the unique minimal DFA and an exact test for regularity — stronger than pumping lemma (which is only necessary).',
    examples: [
      { lang: '(ab)*', full: 'L = (ab)* = {ε, ab, abab, ababab, ...}', note: '3-state DFA: q₀(acc)→(a)→q₁→(b)→q₀→loop | q_err. Myhill-Nerode index=3. Classes: {(ab)*}, {(ab)*a}, {everything else}.' },
      { lang: 'a*b*', full: 'L = a*b* — zero or more a\'s then zero or more b\'s', note: 'DFA: q₀→(a)→q₀; q₀→(b)→q₁; q₁→(b)→q₁; q₁→(a)→q_err. 3 states + 1 dead state. Myhill-Nerode index=3.' },
      { lang: 'Even a\'s', full: 'L = {w∈{a,b}* | #_a(w) is even}', note: '2-state parity DFA: q_even↔(a)↔q_odd; both loop on b. Myhill-Nerode index=2 (even/odd parity). Simplest non-trivial regular language.' },
      { lang: 'Lexer tokens', full: 'Lexical tokens: [a-z][a-z0-9]* (identifiers), integers, floats', note: 'Practical basis of lexical analysis (lex, flex). All lexer specifications are unions of regular languages. Provably the correct formalism for tokenization.' },
    ],
    theorems: [
      { name: "Kleene's Theorem (1951)", body: 'The following are equivalent: (1) languages described by regular expressions, (2) languages recognized by DFA, (3) languages recognized by NFA, (4) languages generated by right-linear grammars. All four characterizations define exactly the class REG.' },
      { name: 'Myhill-Nerode Theorem', body: 'L is regular ⟺ the right-congruence ~_L has finite index. Consequences: the unique minimal DFA has exactly index(~_L) states; an iff test for regularity; every regular language has a canonical representation.' },
      { name: 'Boolean closure', body: 'REG is closed under all Boolean operations: ∪, ∩, ¬, symmetric difference (⊕). Makes REG a Boolean algebra. Product construction for ∩: at most |Q₁|×|Q₂| states. This distinguishes REG from all larger classes (CFL is not closed under ∩).' },
    ],
    containment: 'Innermost class. Contained in all others: REG ⊊ CFL ⊊ CSL ⊊ RE'
  },
];

let vennSelected = 0;

function initVennInteractive() {
  // Attach events to each annular SVG area
  [0, 1, 2, 3].forEach(i => {
    const el = document.getElementById('varea-' + i);
    if (!el) return;
    el.addEventListener('mouseenter', () => {
      applyVennHighlight(i, 'hover');
      const d = VENN_DATA[i];
      const hint = document.getElementById('vennHintText');
      if (hint) hint.textContent = d.badge + ' · ' + d.name + ' — click for full detail';
    });
    el.addEventListener('mouseleave', () => {
      applyVennHighlight(vennSelected, 'select');
      const hint = document.getElementById('vennHintText');
      if (hint) hint.textContent = VENN_DATA[vennSelected].badge + ' · ' + VENN_DATA[vennSelected].name + ' selected';
    });
    el.addEventListener('click', () => selectVennType(i));
  });
  // Default: show TYPE-0
  selectVennType(0);
}

function selectVennType(i) {
  vennSelected = i;
  applyVennHighlight(i, 'select');
  renderVennDetail(i);
  const hint = document.getElementById('vennHintText');
  if (hint) hint.textContent = VENN_DATA[i].badge + ' · ' + VENN_DATA[i].name + ' selected';
  // Show matching example panel, hide others
  [0, 1, 2, 3].forEach(j => {
    const panel = document.getElementById('venn-ex-' + j);
    if (panel) panel.style.display = j === i ? '' : 'none';
  });
}

function applyVennHighlight(i, mode) {
  [0, 1, 2, 3].forEach(j => {
    const area = document.getElementById('varea-' + j);
    const border = document.getElementById('vring-border-' + j);
    if (area) { area.classList.remove('varea-hover', 'varea-selected', 'varea-dim'); }
    if (border) { border.classList.remove('vring-active'); }
    if (j === i) {
      if (area) area.classList.add(mode === 'hover' ? 'varea-hover' : 'varea-selected');
      if (border) border.classList.add('vring-active');
    } else {
      if (area) area.classList.add('varea-dim');
    }
  });
}

function renderVennDetail(i) {
  const d = VENN_DATA[i];
  const panel = document.getElementById('vennDetailPanel');
  if (!panel) return;
  const c = d.color;

  const closureHtml = d.closure.map(cl => `
    <div class="vd-closure-item" style="border-color:${cl.yes ? c + '44' : 'rgba(255,255,255,0.07)'}">
      <span class="vd-cl-op" style="color:${cl.yes ? c : 'var(--cream-mute)'}">${cl.op}</span>
      <span class="vd-cl-verdict">${cl.yes ? '✓' : '✗'}</span>
      ${cl.note ? `<span class="vd-cl-note">${cl.note}</span>` : ''}
    </div>`).join('');

  const examplesHtml = d.examples.map(ex => `
    <div class="vd-example">
      <div class="vd-ex-lang" style="color:${c}">${ex.lang}</div>
      <div class="vd-ex-full">${ex.full}</div>
      <div class="vd-ex-note">${ex.note}</div>
    </div>`).join('');

  const theoremsHtml = d.theorems.map(th => `
    <div class="vd-theorem">
      <div class="vd-thm-name" style="color:${c}">${th.name}</div>
      <div class="vd-thm-body">${th.body}</div>
    </div>`).join('');

  panel.innerHTML = `
    <div class="vd-header" style="border-color:${c}44;background:${d.colorDim}">
      <div class="vd-badge" style="color:${c};border-color:${c}55;background:${c}1a">${d.badge}</div>
      <div class="vd-header-text">
        <div class="vd-name" style="color:${c}">${d.name}</div>
        <div class="vd-abbr">${d.abbr} &mdash; ${d.machine.name}</div>
      </div>
    </div>
    <div class="vd-body">
      <div class="vd-section">
        <div class="vd-sec-title">Grammar / Production Form</div>
        <div class="vd-code-block"><span style="color:${c}">${d.grammar.form}</span></div>
        <div class="vd-grammar-note">${d.grammar.note.replace(/\n/g, '<br>')}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Recognizer</div>
        <div class="vd-machine-name" style="color:${c}">${d.machine.name}</div>
        <div class="vd-machine-desc">${d.machine.desc.replace(/\n/g, '<br>')}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Decidability &amp; Complexity</div>
        <div class="vd-decide-row">
          <span class="vd-decide-badge ${d.decidability.yes ? 'vd-dec-yes' : 'vd-dec-no'}">${d.decidability.label}</span>
          <span class="vd-complexity">${d.complexity}</span>
        </div>
        <div class="vd-decide-text">${d.decidability.text}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Closure Properties</div>
        <div class="vd-closure-grid">${closureHtml}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Pumping Lemma</div>
        <div class="vd-pumping">${d.pumping.replace(/\n/g, '<br>')}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Canonical Examples</div>
        <div class="vd-examples">${examplesHtml}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Key Theorems &amp; Results</div>
        <div class="vd-theorems">${theoremsHtml}</div>
      </div>
      <div class="vd-section">
        <div class="vd-sec-title">Containment</div>
        <div class="vd-contains" style="color:${c}">${d.containment}</div>
      </div>
    </div>`;
}

/* ================================================================
   GRAMMAR SANDBOX
   ================================================================ */
const grammarExamples = {
  regular: `S → aS | bS | a | b\n# Right-linear grammar — produces any non-empty string over {a,b}`,
  cfg: `S → aSb | ε\n# Context-free: generates aⁿbⁿ for n≥0`,
  csl: `S → aSBC | aBC\nCB → BC\naB → ab\nbB → bb\nbC → bc\ncC → cc\n# Context-sensitive: generates aⁿbⁿcⁿ for n≥1`,
  re: `S → AB | BA\nAB → BA\nA → aA | a\nB → bB | b\n# Unrestricted — context rearrangement`
};

function loadGEx(type) {
  document.getElementById('grammarInput').value = grammarExamples[type];
  classifyGrammar();
}

function classifyGrammar() {
  const raw = document.getElementById('grammarInput').value.trim();
  if (!raw) return;
  const lines = raw.split('\n').filter(l => l.trim() && !l.trim().startsWith('#'));
  const prods = lines.map(l => {
    const [lhs, rhs] = l.split('→').map(s => s.trim());
    return { lhs, rhss: rhs ? rhs.split('|').map(s => s.trim()) : [] };
  }).filter(p => p.lhs && p.rhss.length);

  if (!prods.length) { document.getElementById('sandboxResult').className = 'result-display result-unknown'; document.getElementById('sandboxResult').textContent = 'No valid productions found.'; return; }

  let isRegular = true, isCFG = true, isCSG = true;
  let reasons = [];

  for (const p of prods) {
    // Check CFG: LHS must be single uppercase letter
    if (!/^[A-Z]$/.test(p.lhs)) {
      isCFG = false; isRegular = false;
      if (p.lhs.length > 1) {
        // Check CSG: |LHS| <= |RHS| for all alternatives
        for (const rhs of p.rhss) {
          const rhsLen = rhs === 'ε' ? 0 : rhs.length;
          if (rhsLen < p.lhs.length) { isCSG = false; reasons.push(`${p.lhs}→${rhs}: |RHS| < |LHS| — violates CSG (not monotone)`); }
        }
        reasons.push(`LHS "${p.lhs}" has length > 1 → not CFG`);
      }
    } else {
      // LHS is single NT — check if regular
      for (const rhs of p.rhss) {
        const isRL = /^[a-z][A-Z]?$/.test(rhs) || rhs === 'ε' || /^[a-z]$/.test(rhs);
        const isLL = /^[A-Z]?[a-z]$/.test(rhs) || rhs === 'ε';
        if (!isRL && !isLL) { isRegular = false; reasons.push(`${p.lhs}→${rhs}: not right/left-linear`); }
      }
    }
  }

  const res = document.getElementById('sandboxResult');
  const analysis = document.getElementById('sandboxAnalysis');
  const tree = document.getElementById('sandboxTree');

  let type, cls, label;
  if (isRegular) { type = 3; cls = 'result-3'; label = 'TYPE-3: REGULAR GRAMMAR'; }
  else if (isCFG) { type = 2; cls = 'result-2'; label = 'TYPE-2: CONTEXT-FREE GRAMMAR'; }
  else if (isCSG) { type = 1; cls = 'result-1'; label = 'TYPE-1: CONTEXT-SENSITIVE GRAMMAR'; }
  else { type = 0; cls = 'result-0'; label = 'TYPE-0: UNRESTRICTED GRAMMAR'; }

  res.className = 'result-display ' + cls;
  res.innerHTML = `<b>${label}</b><br>Productions analyzed: ${prods.length}<br>` + (reasons.length ? reasons.slice(0, 3).join('<br>') : `All productions satisfy ${['', 'CSG', 'CFG', 'regular grammar'][type]} constraints`);

  let analysisText = '';
  prods.forEach(p => {
    const mark = isCFG ? (isRegular ? '✓ right-linear' : '✓ single-NT LHS') : `${isCSG ? '✓ monotone' : '✗ shrinking'}`;
    analysisText += `  ${p.lhs} → ${p.rhss.join(' | ')}   [${mark}]\n`;
  });
  analysis.style.whiteSpace = 'pre';
  analysis.textContent = analysisText;

  // Derivation example
  let deriv = 'Derivation trace:\n\n';
  const start = prods[0];
  if (start) {
    deriv += `  Start: ${start.lhs}\n`;
    start.rhss.slice(0, 4).forEach((rhs, i) => {
      deriv += `  ├─ ${start.lhs} → ${rhs}\n`;
      const sub = prods.find(p => rhs.includes(p.lhs) && p.lhs !== start.lhs);
      if (sub && i < 2) {
        sub.rhss.slice(0, 2).forEach(r2 => { deriv += `  │    ├─ ${sub.lhs} → ${r2}\n`; });
      }
    });
    if (start.rhss.length > 4) deriv += `  └─ ... (${start.rhss.length - 4} more alternatives)\n`;
  }
  tree.style.whiteSpace = 'pre';
  tree.textContent = deriv;
}

/* ================================================================
   STRING TESTER — ADVANCED
   ================================================================ */
let activeLang = 3;
let testHistory = [];       // [{s, accept, langId}]
let currentInputMode = 'single';

/* ──────────────────────────────────────────────────────────────
   LANGUAGE DEFINITIONS
   Each test() returns { accept, steps, stats }
   stats = { length, alpha, charFreq, n, maxStack, passes,
             timeComplexity, spaceComplexity, decidable,
             machineType, pumpingLength, whyText, formalWhy }
   ────────────────────────────────────────────────────────────── */
const langDefs = {

  /* ── TYPE-3: (ab)* ─────────────────────────────────────── */
  3: {
    name: 'L=(ab)*', type: 3,
    ex: ['ab', 'abab', 'ababab', 'ababababab', '', 'a', 'abb', 'bab', 'ba', 'abba'],
    machine: 'DFA', alphabet: '{a, b}',
    desc: 'Right-linear. Recognized by 3-state DFA. Myhill-Nerode index = 3.',
    test(s) {
      const freq = charFreq(s);
      const statBase = {
        length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq,
        timeComplexity: 'O(n)', spaceComplexity: 'O(1)', decidable: true,
        machineType: 'DFA', pumpingLength: 2, myhillNerode: 3
      };

      const statePath = []; // DFA state path
      let state = 0; // 0=q₀(accept), 1=q₁, 2=q_err
      const states = ['q₀', 'q₁', 'q_err'];
      statePath.push({ state: 0, sym: null });
      for (let i = 0; i < s.length; i++) {
        const sym = s[i];
        const key = `${state},${sym}`;
        const trans = { '0,a': 1, '1,b': 0, '0,b': 2, '1,a': 2, '2,a': 2, '2,b': 2 };
        state = (trans[key] !== undefined) ? trans[key] : 2;
        statePath.push({ state, sym });
      }

      if (s === '') {
        return {
          accept: true, steps: ['ε ∈ (ab)* — zero repetitions → q₀ is accept state → ACCEPT'],
          stats: {
            ...statBase, n: 0, dfaPath: statePath,
            whyText: 'Empty string represents 0 repetitions of "ab". q₀ is the accept state, so ε is accepted.',
            formalWhy: 'w = ε = (ab)⁰  ∈  (ab)*\nDFA halts in q₀ (start = accept state)'
          }
        };
      }

      const steps = [`DFA: testing "${s}" against L=(ab)*`];
      let curState = 0;
      const trans = { '0,a': 1, '1,b': 0, '0,b': 2, '1,a': 2, '2,a': 2, '2,b': 2 };
      const stNames = ['q₀', 'q₁', 'q_err'];
      for (let i = 0; i < s.length; i++) {
        const sym = s[i];
        const key = `${curState},${sym}`;
        const next = (trans[key] !== undefined) ? trans[key] : 2;
        steps.push(`Pos ${i}: '${sym}' in ${stNames[curState]} → ${stNames[next]}`);
        curState = next;
        if (curState === 2 && i < s.length - 1) { steps.push('Trapped in q_err — remaining input rejected'); break; }
      }
      const accept = curState === 0;
      const n = accept ? s.length / 2 : null;
      steps.push(`Final state: ${stNames[curState]} → ${accept ? 'ACCEPT' : 'REJECT'}`);
      return {
        accept, steps,
        stats: {
          ...statBase, n, dfaPath: statePath,
          whyText: accept
            ? `"${s}" = (ab)^${n}, exactly ${n} repetition(s) of "ab". DFA ends in accept state q₀.`
            : `"${s}" is not a repetition of "ab". DFA ${curState === 2 ? 'trapped in q_err' : ('ended in non-accept state ' + stNames[curState])}.`,
          formalWhy: accept
            ? `w = (ab)^${n}  ∈  (ab)*\n|w| = ${s.length}, even. Every pair w[2k]w[2k+1] = 'ab' ✓`
            : `w = "${s}"  ∉  (ab)*\n${s.length % 2 !== 0 ? '|w| is odd — can\'t match (ab)*' : `Pair at position ${(() => { for (let i = 0; i < s.length; i += 2) if (s[i] !== 'a' || s[i + 1] !== 'b') return i; })()}: '${s[(() => { for (let i = 0; i < s.length; i += 2) if (s[i] !== 'a' || s[i + 1] !== 'b') return i; })()]}${s[(() => { for (let i = 0; i < s.length; i += 2) if (s[i] !== 'a' || s[i + 1] !== 'b') return i; })() + 1]}' ≠ 'ab'`}`
        }
      };
    }
  },

  /* ── TYPE-3: Even # of a's ─────────────────────────────── */
  '3b': {
    name: 'Even #a\'s', type: 3,
    ex: ['', 'aa', 'bbaa', 'abba', 'aabb', 'aaaa', 'a', 'bab', 'ab', 'aab'],
    machine: 'DFA', alphabet: '{a, b}',
    desc: '2-state parity DFA. Myhill-Nerode index = 2. Closed under all Boolean ops.',
    test(s) {
      const freq = charFreq(s);
      const steps = [`DFA: parity of 'a' count in "${s === '' ? 'ε' : s}"`];
      let cnt = 0;
      const path = [{ state: 0, sym: null }];
      for (let i = 0; i < s.length; i++) {
        if (s[i] === 'a') { cnt++; steps.push(`Pos ${i}: 'a' → count=${cnt} (${cnt % 2 === 0 ? 'EVEN' : 'ODD'})`); }
        else steps.push(`Pos ${i}: '${s[i]}' → count unchanged (${cnt % 2 === 0 ? 'EVEN' : 'ODD'})`);
        path.push({ state: cnt % 2, sym: s[i] });
      }
      const accept = cnt % 2 === 0;
      steps.push(`Final: ${cnt} a's — ${accept ? 'EVEN → ACCEPT' : 'ODD → REJECT'}`);
      return {
        accept, steps, stats: {
          length: s.length, alpha: [...new Set(s.split(''))].filter(Boolean).sort(),
          charFreq: freq, n: cnt, dfaPath: path,
          timeComplexity: 'O(n)', spaceComplexity: 'O(1)', decidable: true,
          machineType: 'DFA', pumpingLength: 2, myhillNerode: 2,
          whyText: `String contains ${cnt} 'a'(s). ${accept ? cnt + ' is even → ACCEPT' : cnt + ' is odd → REJECT'}. b's are ignored.`,
          formalWhy: `#a("${s === '' ? 'ε' : s}") = ${cnt}\n${cnt} mod 2 = ${cnt % 2} → ${accept ? '0 = EVEN → ∈ L' : '1 = ODD → ∉ L'}`
        }
      };
    }
  },

  /* ── TYPE-3: Ends with "ab" ────────────────────────────── */
  '3c': {
    name: 'Ends with "ab"', type: 3,
    ex: ['ab', 'aab', 'bab', 'abab', 'b', 'a', 'aba', 'ba', 'aabb', 'babab'],
    machine: 'DFA', alphabet: '{a, b}',
    desc: '3-state DFA recognizing (a|b)*ab. Suffix-detection pattern.',
    test(s) {
      const freq = charFreq(s);
      const accept = s.length >= 2 && s.endsWith('ab');
      const steps = [`DFA: checking if "${s === '' ? 'ε' : s}" ends with "ab"`];
      // 3-state DFA: q0=start, q1=saw 'a', q2=saw 'ab' (accept)
      let st = 0;
      const stNames = ['q₀', 'q₁(saw a)', 'q₂(saw ab)'];
      const path = [{ state: 0, sym: null }];
      const trans = { '0,a': 1, '0,b': 0, '1,a': 1, '1,b': 2, '2,a': 1, '2,b': 0 };
      for (let i = 0; i < s.length; i++) {
        const sym = s[i];
        const next = trans[`${st},${sym}`] ?? 0;
        steps.push(`Pos ${i}: '${sym}' in ${stNames[st]} → ${stNames[next]}`);
        st = next; path.push({ state: st, sym });
      }
      steps.push(`Final: ${stNames[st]} → ${st === 2 ? 'ACCEPT' : 'REJECT'}`);
      return {
        accept: st === 2, steps, stats: {
          length: s.length, alpha: [...new Set(s.split(''))].filter(Boolean).sort(),
          charFreq: freq, dfaPath: path,
          timeComplexity: 'O(n)', spaceComplexity: 'O(1)', decidable: true,
          machineType: 'DFA', pumpingLength: 3, myhillNerode: 3,
          whyText: accept
            ? `"${s}" ends with "ab". DFA reaches accept state q₂ after reading last two chars.`
            : `"${s === '' ? 'ε' : s}" does not end with "ab". Last two chars: "${s.length >= 2 ? s.slice(-2) : '(too short)'}"`,
          formalWhy: `Pattern: (a|b)*ab\nSuffix: "${s.slice(-2) || s}"\n${st === 2 ? 'Match ✓ → ∈ L' : 'No match → ∉ L'}`
        }
      };
    }
  },

  /* ── TYPE-2: aⁿbⁿ ─────────────────────────────────────── */
  2: {
    name: 'L=aⁿbⁿ', type: 2,
    ex: ['', 'ab', 'aabb', 'aaabbb', 'aaaabbbb', 'a', 'aab', 'aaabb', 'ba', 'aaabbc'],
    machine: 'NPDA', alphabet: '{a, b}',
    desc: 'CFL proven non-regular by pumping lemma. NPDA uses stack to count a\'s.',
    test(s) {
      const freq = charFreq(s);
      if (s === '') return {
        accept: true, steps: ['ε ∈ aⁿbⁿ (n=0) → ACCEPT'],
        stats: {
          length: 0, alpha: [], charFreq: {}, n: 0, maxStack: 0,
          timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2,
          whyText: 'Empty string ε = a⁰b⁰ ∈ aⁿbⁿ.',
          formalWhy: 'w = ε, n=0: aⁿbⁿ includes n=0 by convention → ∈ L'
        }
      };
      const steps = [`NPDA: testing "${s}"`];
      let i = 0, stack = [], maxSt = 0;
      while (i < s.length && s[i] === 'a') {
        stack.push('A'); maxSt = Math.max(maxSt, stack.length);
        steps.push(`Read 'a' → push A | stack depth: ${stack.length}`); i++;
      }
      const na = i;
      if (s[i] !== 'b' && i < s.length) {
        steps.push(`Expected 'b' but got '${s[i]}' at pos ${i} → REJECT`);
        return { accept: false, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: null, maxStack: maxSt, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: `Invalid symbol '${s[i]}' at position ${i} — expected 'a' or 'b' in correct order.`, formalWhy: `w="${s}" — character '${s[i]}' breaks aⁿbⁿ ordering at pos ${i}` } };
      }
      while (i < s.length && s[i] === 'b') {
        if (!stack.length) { steps.push(`Read 'b' — stack empty → extra b → REJECT`); return { accept: false, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: null, maxStack: maxSt, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: `More b's than a's. Stack emptied at position ${i} with ${s.length - i} b's remaining.`, formalWhy: `#b > #a → ∉ aⁿbⁿ` } }; }
        stack.pop(); steps.push(`Read 'b' → pop A | stack depth: ${stack.length}`); i++;
      }
      if (i < s.length) { steps.push(`Unread chars: "${s.slice(i)}" → REJECT`); return { accept: false, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: null, maxStack: maxSt, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: `String contains chars after all b's: "${s.slice(i)}". Not in form aⁿbⁿ.`, formalWhy: `Invalid trailing chars: "${s.slice(i)}" → ∉ aⁿbⁿ` } }; }
      if (stack.length) { steps.push(`Stack has ${stack.length} A(s) left → more a's than b's → REJECT`); return { accept: false, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: null, maxStack: maxSt, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: `More a's (${na}) than b's (${s.length - na}).`, formalWhy: `#a (${na}) > #b (${s.length - na}) → ∉ aⁿbⁿ` } }; }
      const n = na;
      steps.push(`Stack empty, all input consumed. n=${n} → ACCEPT`);
      return { accept: true, steps, stats: { length: s.length, alpha: ['a', 'b'], charFreq: freq, n, maxStack: maxSt, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: n, whyText: `"${s}" = a^${n}b^${n}. NPDA pushed ${n} A's for the a's, then popped one per b — stack empty at end.`, formalWhy: `w = a^${n} b^${n}, n=${n}\nStack profile: depth grew to ${maxSt}, returned to 0\nCYK complexity: O(n³) = O(${Math.pow(n * 2, 3)})` } };
    }
  },

  /* ── TYPE-2: Balanced parens ──────────────────────────── */
  '2b': {
    name: 'Balanced ()', type: 2,
    ex: ['()', '(())', '()()', '((()))', '(()())', '(', '())', '(()', '(()', ')('],
    machine: 'NPDA', alphabet: '{ (, ) }',
    desc: 'Classic CFL. NPDA tracks nesting depth via stack.',
    test(s) {
      const freq = charFreq(s);
      const steps = [`NPDA: balanced parens in "${s}"`];
      let depth = 0, maxDepth = 0;
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '(') { depth++; maxDepth = Math.max(maxDepth, depth); steps.push(`Pos ${i}: '(' → push | depth=${depth}`); }
        else if (s[i] === ')') {
          if (!depth) { steps.push(`Pos ${i}: ')' on empty stack → REJECT`); return { accept: false, steps, stats: { length: s.length, alpha: ['(', ')',], charFreq: freq, n: null, maxStack: maxDepth, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: `Closing ')' at position ${i} has no matching '(' — stack was already empty.`, formalWhy: `Unmatched ')' at pos ${i} → ∉ balanced parens` } }; }
          depth--; steps.push(`Pos ${i}: ')' → pop | depth=${depth}`);
        }
      }
      const accept = depth === 0;
      if (!accept) steps.push(`${depth} unclosed '(' → REJECT`);
      else steps.push('depth=0, all matched → ACCEPT');
      const pairs = s.split('').filter(c => c === '(').length;
      return { accept, steps, stats: { length: s.length, alpha: ['(', ')',].filter(c => s.includes(c)), charFreq: freq, n: pairs, maxStack: maxDepth, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 2, whyText: accept ? `${pairs} matched pair(s), max nesting depth ${maxDepth}.` : `${depth} unclosed '(' remaining.`, formalWhy: accept ? `${pairs} pairs, max depth=${maxDepth}\nAll brackets balanced → ∈ L` : `${depth} open bracket(s) unmatched → ∉ L` } };
    }
  },

  /* ── TYPE-2: Palindromes ──────────────────────────────── */
  '2c': {
    name: 'Palindromes', type: 2,
    ex: ['', 'a', 'b', 'aa', 'bb', 'aba', 'bab', 'abba', 'aabaa', 'ab', 'ba', 'abb'],
    machine: 'NPDA', alphabet: '{a, b}',
    desc: 'Non-deterministic CFL — DPDA cannot decide. Classic pumping lemma target.',
    test(s) {
      const freq = charFreq(s);
      const isPalin = s === s.split('').reverse().join('');
      const steps = [`NPDA (non-det): palindrome check for "${s === '' ? 'ε' : s}"`];
      if (s === '') { steps.push('ε is a palindrome (length 0) → ACCEPT'); return { accept: true, steps, stats: { length: 0, alpha: [], charFreq: {}, n: 0, maxStack: 0, timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 1, whyText: 'ε is trivially a palindrome.', formalWhy: '|w|=0 → w = wᴿ → ∈ L' } }; }
      if (s.length === 1) { steps.push(`Single char '${s}' is a palindrome → ACCEPT`); return { accept: true, steps, stats: { length: 1, alpha: [s], charFreq: freq, n: 1, maxStack: 1, timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: 1, whyText: 'Single character is trivially a palindrome.', formalWhy: '|w|=1 → w = wᴿ → ∈ L' } }; }
      steps.push(`Reverse: "${s.split('').reverse().join('')}"`);
      steps.push(`Comparing char-by-char from both ends:`);
      let ok = true;
      for (let i = 0; i < Math.floor(s.length / 2); i++) {
        const j = s.length - 1 - i;
        if (s[i] !== s[j]) { steps.push(`  Pos ${i} ('${s[i]}') ≠ Pos ${j} ('${s[j]}') → not a palindrome`); ok = false; break; }
        steps.push(`  Pos ${i} ('${s[i]}') = Pos ${j} ('${s[j]}') ✓`);
      }
      steps.push(ok ? `All pairs match → ACCEPT` : `Mismatch found → REJECT`);
      return { accept: ok, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: s.length, maxStack: Math.ceil(s.length / 2), timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'NPDA', pumpingLength: Math.ceil(s.length / 2) + 1, whyText: ok ? `"${s}" reads the same forwards and backwards.` : `"${s}" ≠ "${s.split('').reverse().join('')}" — not a palindrome.`, formalWhy: ok ? `w = "${s}", wᴿ = "${s.split('').reverse().join('')}"\nw = wᴿ → ∈ L` : `` } };
    }
  },

  /* ── TYPE-1: aⁿbⁿcⁿ ───────────────────────────────────── */
  1: {
    name: 'L=aⁿbⁿcⁿ', type: 1,
    ex: ['abc', 'aabbcc', 'aaabbbccc', 'aaaabbbbcccc', 'ab', 'aabbc', 'aabbbc', 'abbc', 'aabbcccc'],
    machine: 'LBA', alphabet: '{a, b, c}',
    desc: 'Canonical CSL. Not CFL (pumping lemma proof). LBA marks triples in O(n) passes.',
    test(s) {
      const freq = charFreq(s);
      const na = (s.match(/a/g) || []).length, nb = (s.match(/b/g) || []).length, nc = (s.match(/c/g) || []).length;
      const steps = [`LBA: checking aⁿbⁿcⁿ for "${s}"`];
      steps.push(`Symbol counts: #a=${na}, #b=${nb}, #c=${nc}`);
      let failReason = '';
      if (!/^a*b*c*$/.test(s)) { failReason = `Order violated — string not in a*b*c* form`; steps.push(failReason + ' → REJECT'); }
      else if (na !== nb) { failReason = `#a(${na}) ≠ #b(${nb})`; steps.push(failReason + ' → REJECT'); }
      else if (nb !== nc) { failReason = `#b(${nb}) ≠ #c(${nc})`; steps.push(failReason + ' → REJECT'); }
      else if (na === 0) { failReason = 'n=0 not in language (need n≥1)'; steps.push(failReason + ' → REJECT'); }
      else {
        steps.push(`LBA pass 1: scan & count — all equal at n=${na}`);
        steps.push(`LBA pass 2: mark first a,b,c triple`);
        steps.push(`LBA makes ${na} passes to mark all triples → ACCEPT`);
      }
      const accept = !failReason;
      return { accept, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].filter(Boolean).sort(), charFreq: freq, n: na, passes: na, timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'LBA', pumpingLength: na, whyText: accept ? `"${s}" = a^${na}b^${nb}c^${nc} with n=${na}. LBA marks ${na} (a,b,c) triples.` : failReason, formalWhy: accept ? `n=${na}: #a=#b=#c=${na}\nOrder a*b*c* ✓\nLBA tape = O(|w|) ✓` : failReason } };
    }
  },

  /* ── TYPE-1: Copy language ww ─────────────────────────── */
  '1b': {
    name: 'Copy ww', type: 1,
    ex: ['aabb', 'abab', 'aaabbb', 'abcabc', 'aa', 'bb', 'abba', 'ababab', 'a', 'ab'],
    machine: 'LBA', alphabet: '{a, b}',
    desc: 'L = {ww | w ∈ {a,b}*}. Not CFL. LBA bisects tape, compares halves.',
    test(s) {
      const freq = charFreq(s);
      const steps = [`LBA: checking copy language ww for "${s}"`];
      if (s.length % 2 !== 0) { steps.push(`|s| = ${s.length} is odd → cannot be ww → REJECT`); return { accept: false, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: null, passes: 0, timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'LBA', pumpingLength: null, whyText: `Odd length ${s.length} — ww always has even length.`, formalWhy: `|ww| = 2|w| — must be even. ${s.length} is odd → ∉ L` } }; }
      const half = s.length / 2;
      const w1 = s.slice(0, half), w2 = s.slice(half);
      steps.push(`Split: first half = "${w1}", second half = "${w2}"`);
      const accept = w1 === w2;
      if (accept) { steps.push(`"${w1}" = "${w2}" ✓ → ACCEPT`); }
      else {
        for (let i = 0; i < half; i++) {
          if (w1[i] !== w2[i]) { steps.push(`Mismatch at pos ${i}: '${w1[i]}' ≠ '${w2[i]}' → REJECT`); break; }
          steps.push(`Pos ${i}: '${w1[i]}' = '${w2[i]}' ✓`);
        }
      }
      return { accept, steps, stats: { length: s.length, alpha: [...new Set(s.split(''))].sort(), charFreq: freq, n: half, passes: half, timeComplexity: 'O(n²)', spaceComplexity: 'O(n)', decidable: true, machineType: 'LBA', pumpingLength: half, whyText: accept ? `"${s}" = "${w1}" + "${w1}" — both halves identical. w="${w1}", n=${half}.` : `"${s}": halves "${w1}" ≠ "${w2}"`, formalWhy: accept ? `w = "${w1}", ww = "${s}"\n|w| = ${half} → ∈ L` : `"${w1}" ≠ "${w2}" → ∉ L` } };
    }
  },

  /* ── TYPE-0: RE/TM ────────────────────────────────────── */
  0: {
    name: 'TM/RE', type: 0,
    ex: ['⟨M,w⟩', 'halt', 'loop', '∅', 'accept'],
    machine: 'TM', alphabet: '{0,1,...}',
    desc: 'Semi-decidable only. Rice\'s theorem: no non-trivial semantic property decidable.',
    test(s) {
      return {
        accept: null, steps: [
          `Type-0 (RE): Turing Machine simulation on "${s}"`,
          `TM can: ACCEPT, REJECT, or LOOP FOREVER`,
          `For L_halt = {⟨M,w⟩ | TM M halts on w}:`,
          `  Simulate M on w. If M accepts → accept.`,
          `  If M loops → our TM loops → never know`,
          `Rice's theorem: ∀ non-trivial semantic property P,`,
          `  {⟨M⟩ | L(M) has P} is undecidable`,
          `∴ Membership: SEMI-DECIDABLE ONLY — outcome UNKNOWN`
        ], stats: { length: s.length, alpha: [], charFreq: {}, timeComplexity: 'Undecidable', spaceComplexity: 'Unbounded', decidable: false, machineType: 'TM', pumpingLength: null, whyText: 'Type-0 languages are only semi-decidable. A TM may accept but can never definitively reject — it might just loop.', formalWhy: 'L_halt ∈ RE (Type-0)\nComplement L̄_halt ∉ RE\nRice\'s theorem → no non-trivial semantic TM property decidable' }
      };
    }
  }
};

/* ── Helpers ───────────────────────────────────────────────── */
function charFreq(s) {
  const f = {};
  for (const c of s) f[c] = (f[c] || 0) + 1;
  return f;
}

/* ── Input Mode ────────────────────────────────────────────── */
function setInputMode(mode) {
  currentInputMode = mode;
  ['single', 'batch', 'gen'].forEach(m => {
    document.getElementById('inputMode' + m[0].toUpperCase() + m.slice(1)).style.display = m === mode ? '' : 'none';
    document.getElementById('imode-' + m).classList.toggle('active', m === mode);
  });
  document.getElementById('testerResults').style.display = 'none';
  document.getElementById('batchResults').style.display = 'none';
}

/* ── Symbol shortcuts ──────────────────────────────────────── */
function insertSym(c) {
  const inp = document.getElementById('testInput');
  if (c === '') { inp.value = ''; }
  else if (c === '(') { inp.value += '()'; }
  else { inp.value += c; }
  inp.focus();
  onInputChange();
}
function clearInput() {
  document.getElementById('testInput').value = '';
  onInputChange();
}
function repeatLast(times) {
  const inp = document.getElementById('testInput');
  if (!inp.value) return;
  inp.value = inp.value.repeat(times);
  onInputChange();
}

/* ── Live preview ──────────────────────────────────────────── */
function onInputChange() {
  const s = document.getElementById('testInput').value;
  document.getElementById('liveLen').textContent = `|s| = ${s.length}`;
  const alpha = [...new Set(s.split(''))].sort();
  document.getElementById('liveAlpha').textContent = `Σ = {${alpha.join(',') || ''}}`;

  // char preview chips
  const preview = document.getElementById('charPreview');
  if (s.length === 0 || s.length > 40) { preview.innerHTML = s.length > 40 ? `<span style="font-family:var(--font-mono);font-size:10px;color:var(--cream-mute)">${s.length} chars — preview hidden</span>` : ''; return; }
  const colorMap = { a: 'c-a', b: 'c-b', c: 'c-c', '(': 'c-p', ')': 'c-p' };
  preview.innerHTML = s.split('').map((ch, i) => `<span class="char-chip ${colorMap[ch] || ''}" title="pos ${i}">${ch}</span>`).join('');
}

/* ── History ───────────────────────────────────────────────── */
function addToHistory(s, accept) {
  testHistory = testHistory.filter(h => h.s !== s || h.langId !== activeLang);
  testHistory.unshift({ s, accept, langId: activeLang });
  if (testHistory.length > 8) testHistory.pop();
  renderHistory();
}
function renderHistory() {
  const pills = document.getElementById('historyPills');
  const clr = document.getElementById('clearHistBtn');
  if (!testHistory.length) { pills.innerHTML = ''; if (clr) clr.style.display = 'none'; return; }
  if (clr) clr.style.display = '';
  pills.innerHTML = testHistory
    .filter(h => h.langId === activeLang)
    .slice(0, 6)
    .map(h => {
      const cls = h.accept === null ? 'hp-unk' : h.accept ? 'hp-ok' : 'hp-fail';
      const label = h.s === '' ? 'ε' : h.s.length > 10 ? h.s.slice(0, 8) + '…' : h.s;
      return `<span class="h-pill ${cls}" onclick="document.getElementById('testInput').value='${h.s}';onInputChange();runTest()">${label}</span>`;
    }).join('');
}
function clearHistory() {
  testHistory = testHistory.filter(h => h.langId !== activeLang);
  renderHistory();
}

/* ── Tab switching ─────────────────────────────────────────── */
function showRTab(name, btn) {
  ['trace', 'analysis', 'pumping', 'similar'].forEach(t => {
    const panel = document.getElementById('rtab-' + t);
    const b = document.getElementById('rtab-btn-' + t);
    if (panel) panel.style.display = t === name ? '' : 'none';
    if (b) b.classList.toggle('active', t === name);
  });
  document.getElementById('rtab-trace').classList.toggle('active', name === 'trace');
}

/* ── Select language ───────────────────────────────────────── */
function selectTestLang(id) {
  activeLang = id;
  document.querySelectorAll('.lang-card').forEach(c => c.className = 'lang-card');
  const el = document.getElementById('lc' + id);
  if (el) el.className = `lang-card active-${langDefs[id].type}`;
  updateExPills();
  document.getElementById('traceLog').innerHTML = '';
  document.getElementById('traceResult').innerHTML = '';
  document.getElementById('tapeDisplay').innerHTML = '';
  document.getElementById('testerResults').style.display = 'none';
  document.getElementById('batchResults').style.display = 'none';
  renderHistory();
  onInputChange();
}

function updateExPills() {
  const lang = langDefs[activeLang];
  if (!lang) return;
  document.getElementById('examplePills').innerHTML = lang.ex
    .map(e => `<span class="pill" onclick="document.getElementById('testInput').value='${e}';onInputChange();runTest()">${e === '' ? 'ε (empty)' : e}</span>`)
    .join('');
}

function loadBatchExamples() {
  const lang = langDefs[activeLang];
  if (!lang) return;
  document.getElementById('batchInput').value = lang.ex.join('\n');
}

/* ══════════════════════════════════════════════════════════════
   RUN TEST  (single mode)
   ════════════════════════════════════════════════════════════ */
function runTest() {
  const s = document.getElementById('testInput').value;
  const lang = langDefs[activeLang];
  if (!lang) return;
  const result = lang.test(s);
  addToHistory(s, result.accept);

  document.getElementById('testerResults').style.display = '';
  document.getElementById('batchResults').style.display = 'none';
  showRTab('trace', document.getElementById('rtab-btn-trace'));

  // ── Verdict banner ───────────────────────────────────────
  const banner = document.getElementById('verdictBanner');
  const icon = document.getElementById('verdictIcon');
  const label = document.getElementById('verdictLabel');
  const sub = document.getElementById('verdictSub');
  const badges = document.getElementById('verdictBadges');
  const st = result.stats || {};
  banner.className = 'verdict-banner ' + (result.accept === null ? 'v-unknown' : result.accept ? 'v-accept' : 'v-reject');
  icon.textContent = result.accept === null ? '⚠' : result.accept ? '✓' : '✗';
  label.textContent = result.accept === null ? 'UNDECIDABLE' : result.accept ? 'ACCEPTED' : 'REJECTED';
  sub.textContent = `"${s === '' ? 'ε' : s}"  ${result.accept === null ? '—' : result.accept ? '∈' : '∉'}  ${lang.name}`;
  badges.innerHTML = [
    st.machineType ? `<span class="v-badge vb-type">${st.machineType}</span>` : '',
    st.timeComplexity ? `<span class="v-badge vb-time">Time: ${st.timeComplexity}</span>` : '',
    st.spaceComplexity ? `<span class="v-badge vb-space">Space: ${st.spaceComplexity}</span>` : '',
    st.decidable !== undefined ? `<span class="v-badge vb-dec">${st.decidable ? 'Decidable' : 'Semi-decidable'}</span>` : ''
  ].join('');

  // ── Stat strip ───────────────────────────────────────────
  const statRow = document.getElementById('resultStatRow');
  const stats = [];
  stats.push({ val: s.length || 'ε', key: 'Length' });
  stats.push({ val: (st.alpha && st.alpha.length) ? '{' + st.alpha.join(',') + '}' : '∅', key: 'Alphabet' });
  if (st.n != null) stats.push({ val: st.n, key: lang.type <= 1 ? 'n (count)' : 'n' });
  if (st.maxStack != null) stats.push({ val: st.maxStack, key: 'Max Stack' });
  if (st.passes != null) stats.push({ val: st.passes, key: 'LBA Passes' });
  if (st.myhillNerode) stats.push({ val: st.myhillNerode, key: 'M-N Index' });
  statRow.innerHTML = stats.map(s => `<div class="res-stat"><div class="res-stat-val">${s.val}</div><div class="res-stat-key">${s.key}</div></div>`).join('');

  // ── Trace tab ────────────────────────────────────────────
  const resEl = document.getElementById('traceResult');
  if (result.accept === null) {
    resEl.innerHTML = `<span style="color:var(--amber-bright)">⚠ UNDECIDABLE — TM may loop forever</span>`;
  } else {
    const col = result.accept ? 'var(--green-bright)' : 'var(--red-bright)';
    resEl.innerHTML = `<span style="color:${col}">${result.accept ? '✓ ACCEPTED' : '✗ REJECTED'}</span>  <span style="color:var(--cream-dim);font-family:var(--font-mono);font-size:12px">"${s === '' ? 'ε' : s}" ${result.accept ? '∈' : '∉'} ${lang.name}</span>`;
  }
  const tape = document.getElementById('tapeDisplay');
  tape.innerHTML = '';
  const chars = (s || 'ε').split('').concat(['⊔']);
  chars.forEach((c, i) => {
    const cell = document.createElement('div');
    cell.className = 'tape-cell' + (result.accept === true ? ' accepted' : result.accept === false ? ' rejected' : '');
    cell.textContent = c;
    const idx = document.createElement('span'); idx.className = 'cell-idx'; idx.textContent = i < chars.length - 1 ? i : '⊔';
    cell.appendChild(idx); tape.appendChild(cell);
  });
  const log = document.getElementById('traceLog');
  log.innerHTML = '';
  result.steps.forEach((step, i) => {
    const div = document.createElement('div'); div.className = 'trace-step'; div.style.animationDelay = (i * 0.06) + 's';
    const ic = document.createElement('span'); ic.className = 'step-icon';
    if (step.includes('REJECT')) { ic.className += ' icon-fail'; ic.textContent = '✗'; }
    else if (step.includes('ACCEPT') || step.includes('✓')) { ic.className += ' icon-ok'; ic.textContent = '✓'; }
    else { ic.className += ' icon-info'; ic.textContent = '›'; }
    div.appendChild(ic); div.appendChild(document.createTextNode(step)); log.appendChild(div);
  });

  // ── Deep Analysis tab ────────────────────────────────────
  buildDeepAnalysis(s, result, lang);

  // ── Pumping Lemma tab ────────────────────────────────────
  buildPumpingLemma(s, result, lang);

  // ── Similar Strings tab ─────────────────────────────────
  buildSimilarStrings(s, result, lang);
}

/* ──────────────────────────────────────────────────────────────
   DEEP ANALYSIS BUILDER
   ────────────────────────────────────────────────────────────── */
function buildDeepAnalysis(s, result, lang) {
  const el = document.getElementById('deepAnalysis');
  const st = result.stats || {};
  const freq = st.charFreq || {};
  const type = lang.type;
  const typeColors = ['var(--amber-bright)', 'var(--teal-bright)', 'var(--purple-bright)', 'var(--green-bright)'];
  const col = typeColors[type] || 'var(--cream)';
  let html = '';

  // 1. String Properties
  html += `<div class="da-section"><div class="da-section-title">String Properties</div>
  <div class="da-stat-grid">
    <div class="da-stat"><div class="da-stat-val">${s.length || 'ε'}</div><div class="da-stat-key">Length</div></div>
    <div class="da-stat"><div class="da-stat-val">${Object.keys(freq).length || 0}</div><div class="da-stat-key">Unique Chars</div></div>
    <div class="da-stat"><div class="da-stat-val">${s === '' ? 'Yes' : 'No'}</div><div class="da-stat-key">Empty (ε)</div></div>
    ${st.n != null ? `<div class="da-stat"><div class="da-stat-val">${st.n}</div><div class="da-stat-key">n value</div></div>` : ''}
    ${st.maxStack != null ? `<div class="da-stat"><div class="da-stat-val">${st.maxStack}</div><div class="da-stat-key">Max Stack</div></div>` : ''}
    ${st.passes != null ? `<div class="da-stat"><div class="da-stat-val">${st.passes}</div><div class="da-stat-key">LBA Passes</div></div>` : ''}
  </div></div>`;

  // 2. Character frequency
  if (Object.keys(freq).length > 0) {
    const maxF = Math.max(...Object.values(freq));
    const barColors = { a: 'var(--green-bright)', b: 'var(--purple-bright)', c: 'var(--teal-bright)', '(': 'var(--amber-bright)', ')': 'var(--amber-dim)' };
    html += `<div class="da-section"><div class="da-section-title">Character Frequency</div>
    <div class="da-bar-wrap">`;
    for (const [ch, cnt] of Object.entries(freq)) {
      const pct = maxF > 0 ? Math.round(cnt / s.length * 100) : 0;
      html += `<div class="da-bar-row">
        <div class="da-bar-label">'${ch}'</div>
        <div class="da-bar"><div class="da-bar-fill" style="width:${pct}%;background:${barColors[ch] || col}"></div></div>
        <div class="da-bar-val">${cnt} (${pct}%)</div>
      </div>`;
    }
    html += `</div></div>`;
  }

  // 3. Language-specific panel
  if (type === 3 && st.dfaPath) {
    // DFA state path
    html += `<div class="da-section"><div class="da-section-title">DFA State Path</div>
    <div class="da-path">`;
    const stNames3 = { 0: ['q₀', 'accept'], 1: ['q₁', ''], 2: ['q_err', 'reject'] };
    const stNamesEven = { 0: ['EVEN', 'accept'], 1: ['ODD', ''] };
    const stNamesEnd = { 0: ['q₀', ''], 1: ['q₁(a)', ''], 2: ['q₂(ab)', 'accept'] };
    st.dfaPath.slice(0, 20).forEach((step, i) => {
      const cls = step.state === 0 ? 'ds-accept' : step.state === 2 ? 'ds-reject' : 'ds-active';
      const name = activeLang === '3b' ? (stNamesEven[step.state] || ['?', ''])[0] : activeLang === '3c' ? (stNamesEnd[step.state] || ['?', ''])[0] : (stNames3[step.state] || ['?', ''])[0];
      if (i > 0) html += `<span class="da-arrow">─<span class="da-edge-label">${step.sym}</span>→</span>`;
      html += `<span class="da-state ${cls}">${name}</span>`;
    });
    if (st.dfaPath.length > 20) html += `<span class="da-arrow">… (+${st.dfaPath.length - 20})</span>`;
    html += `</div></div>`;
    if (st.myhillNerode) {
      html += `<div class="da-section"><div class="da-section-title">Myhill-Nerode Theorem</div>
      <div class="da-formal-box">Equivalence classes: ${st.myhillNerode}
Minimal DFA has exactly ${st.myhillNerode} states (= index of ~_L)
L is regular iff index(~_L) is finite ✓
Current class of "${s === '' ? 'ε' : s}": ${activeLang === 3 ? (result.accept ? '[ε] — accept, even reps' : '[a] or [ab-err]') : activeLang === '3b' ? (result.accept ? '[ε] — even a\'s' : '[a] — odd a\'s') : '(see DFA state)'}</div></div>`;
    }
  }

  if (type === 2 && st.n != null) {
    const n = st.n;
    html += `<div class="da-section"><div class="da-section-title">PDA / Stack Analysis</div>
    <div class="da-stat-grid">
      <div class="da-stat"><div class="da-stat-val">${n}</div><div class="da-stat-key">n (matched)</div></div>
      <div class="da-stat"><div class="da-stat-val">${st.maxStack || 0}</div><div class="da-stat-key">Peak depth</div></div>
      <div class="da-stat"><div class="da-stat-val">O(n³)</div><div class="da-stat-key">CYK time</div></div>
    </div>
    <div class="da-formal-box fb-purple" style="margin-top:10px">CNF grammar for L=aⁿbⁿ:
  S → AB | SS
  A → a
  B → b
  (Simplified — actual CNF needs auxiliary NTs)
CYK table: ${n * 2}×${n * 2} = ${(n * 2) * (n * 2)} cells × O(n) splits = O(n³)</div></div>`;
  }

  if (type === 1) {
    const na = st.charFreq['a'] || 0, nb = st.charFreq['b'] || 0, nc = st.charFreq['c'] || 0;
    if (activeLang === 1) {
      const matchAll = na === nb && nb === nc && na > 0;
      html += `<div class="da-section"><div class="da-section-title">Count Comparison Table</div>
      <div class="da-cbox">
        <div class="da-count-block ${na === nb && na > 0 ? 'match' : 'mismatch'}"><div class="da-count-num">${na}</div><div class="da-count-lbl">#a</div></div>
        <div style="display:flex;align-items:center;color:var(--cream-mute);font-size:18px;">${na === nb ? '=' : '≠'}</div>
        <div class="da-count-block ${na === nb && na > 0 ? 'match' : 'mismatch'}"><div class="da-count-num">${nb}</div><div class="da-count-lbl">#b</div></div>
        <div style="display:flex;align-items:center;color:var(--cream-mute);font-size:18px;">${nb === nc ? '=' : '≠'}</div>
        <div class="da-count-block ${nb === nc && nc > 0 ? 'match' : 'mismatch'}"><div class="da-count-num">${nc}</div><div class="da-count-lbl">#c</div></div>
      </div>
      <div class="da-formal-box fb-teal" style="margin-top:10px">LBA tape length: ${s.length} ≤ c·|w| where c=1
LBA passes: ${st.passes || na} (one per triple)
Space: O(n) = O(${s.length})
aⁿbⁿcⁿ ∉ CFL — proof by CFL pumping lemma</div></div>`;
    }
    if (activeLang === '1b') {
      const half = s.length / 2;
      html += `<div class="da-section"><div class="da-section-title">Copy Language Analysis</div>
      <div class="da-stat-grid">
        <div class="da-stat"><div class="da-stat-val">${s.length}</div><div class="da-stat-key">|ww|</div></div>
        <div class="da-stat"><div class="da-stat-val">${half || '?'}</div><div class="da-stat-key">|w|</div></div>
        <div class="da-stat"><div class="da-stat-val">${s.length % 2 === 0 ? (s.slice(0, half) === s.slice(half) ? 'Equal' : 'Differ') : 'Odd'}</div><div class="da-stat-key">Halves</div></div>
      </div>
      <div class="da-formal-box fb-teal" style="margin-top:10px">w  = "${s.slice(0, half)}"
ww = "${s}"
{ww} ∉ CFL (pumping lemma), ∈ CSL (LBA bisects &amp; compares)</div></div>`;
    }
  }

  if (type === 0) {
    html += `<div class="da-section"><div class="da-section-title">Computability Analysis</div>
    <div class="da-formal-box fb-red">Rice's Theorem:
  ∀ non-trivial semantic property P of TM-computable functions:
  { ⟨M⟩ | L(M) has P } is UNDECIDABLE

Halting Problem L_halt:
  L_halt ∈ RE (Type-0) — semi-decidable
  L̄_halt ∉ RE           — complement not semi-decidable
  L_halt is RE-complete

Implication:
  No algorithm can decide membership for all RE languages
  TM may loop forever — we can never confirm rejection</div></div>`;
  }

  // 4. Why accepted/rejected box
  if (st.whyText) {
    const boxClass = result.accept === null ? '' : 'result.accept?\'fb-green\':\'fb-red\'';
    html += `<div class="da-section"><div class="da-section-title">Formal Justification</div>
    <div class="da-formal-box ${result.accept ? 'fb-green' : result.accept === false ? 'fb-red' : ''}">${st.whyText}
${st.formalWhy ? '\n' + st.formalWhy : ''}</div></div>`;
  }

  // 5. Complexity
  html += `<div class="da-section"><div class="da-section-title">Complexity Profile</div>
  <div class="da-complexity-row">
    <div class="da-cmplx dac-time"><div class="da-cmplx-label">Time</div><div class="da-cmplx-val">${st.timeComplexity || '?'}</div></div>
    <div class="da-cmplx dac-space"><div class="da-cmplx-label">Space</div><div class="da-cmplx-val">${st.spaceComplexity || '?'}</div></div>
    <div class="da-cmplx dac-dec"><div class="da-cmplx-label">Decidability</div><div class="da-cmplx-val">${st.decidable ? 'Decidable' : 'Semi-dec.'}</div></div>
    ${st.pumpingLength ? `<div class="da-cmplx" style="border-color:var(--border)"><div class="da-cmplx-label">Pump. length p</div><div class="da-cmplx-val" style="color:var(--cream)">${st.pumpingLength}</div></div>` : ''}
  </div></div>`;

  el.innerHTML = html;
}

/* ──────────────────────────────────────────────────────────────
   PUMPING LEMMA BUILDER
   ────────────────────────────────────────────────────────────── */
function buildPumpingLemma(s, result, lang) {
  const el = document.getElementById('pumpingPanel');
  const type = lang.type;
  let html = '';

  if (type === 0) {
    el.innerHTML = `<div class="pump-intro">Type-0 (RE) languages have <b>no pumping lemma</b>. Pumping lemmas exist only for regular (Type-3) and context-free (Type-2) languages.<br><br>For RE languages, the relevant tool is <b>Rice's Theorem</b>, which states that all non-trivial semantic properties of Turing Machine languages are undecidable.</div>`;
    return;
  }

  if (type === 1) {
    el.innerHTML = `<div class="pump-intro">Context-Sensitive Languages (Type-1) do not have a standard pumping lemma analogous to the one for regular or context-free languages.<br><br>To prove a language is not a CSL, techniques like <b>Myhill's theorem for LBAs</b> or direct diagonalization arguments are used. The key property of CSLs is that derivations are <em>monotone</em> (strings never shrink).</div>`;
    return;
  }

  if (type === 3 && s.length > 0) {
    const p = (result.stats && result.stats.pumpingLength) || 2;
    html += `<div class="pump-intro"><b>Pumping Lemma (Regular):</b> For every regular language L, ∃ pumping length p such that every string w ∈ L with |w| ≥ p can be written as <b>w = xyz</b> where:<br>• |xy| ≤ p<br>• |y| ≥ 1<br>• ∀i ≥ 0: xy<sup>i</sup>z ∈ L</div>`;

    if (result.accept && s.length >= 1) {
      const p2 = Math.min(p, s.length);
      // For (ab)* : xyz where y = first 'ab' block
      const x = '', y = s.slice(0, 2), z = s.slice(2);
      html += `<div class="da-section-title" style="margin-top:12px">Decomposition w = xyz (p=${p})</div>
      <div class="pump-decomp">
        ${x.length ? `<span class="pump-part pp-x">x="${x}"<span class="pp-label">x</span></span><span style="color:var(--cream-mute)">·</span>` : '<span style="font-family:var(--font-mono);font-size:11px;color:var(--cream-mute)">x=ε ·</span>'}
        <span class="pump-part pp-y">"${y || 'ε'}"<span class="pp-label">y (|y|=${y.length})</span></span>
        <span style="color:var(--cream-mute)">·</span>
        <span class="pump-part pp-z">"${z || 'ε'}"<span class="pp-label">z</span></span>
        <span style="margin-left:12px;font-family:var(--font-mono);font-size:11px;color:var(--cream-mute)">|xy|=${x.length + y.length} ≤ p=${p} ✓</span>
      </div>
      <div class="da-section-title">Pumping results xy<sup>i</sup>z</div>
      <div class="pump-table">`;
      for (let i = 0; i <= 3; i++) {
        const pumped = x + y.repeat(i) + z;
        const pumpedResult = lang.test(pumped);
        html += `<div class="pump-row ${pumpedResult.accept ? 'pr-ok' : 'pr-bad'}">
          <span class="pr-i">i = ${i}:</span>
          <span class="pr-str">"${pumped === '' ? 'ε' : pumped.length > 20 ? pumped.slice(0, 18) + '…' : pumped}"  (len ${pumped.length})</span>
          <span class="pr-res">${pumpedResult.accept ? '✓ ∈ L' : '✗ ∉ L'}</span>
        </div>`;
      }
      html += `</div>`;
      html += `<div class="da-formal-box" style="margin-top:12px">Conclusion: pumping lemma ${result.steps.every(st => !st.includes('REJECT')) ? 'satisfied ✓ — consistent with L being regular' : 'violated — would prove L is not regular (but only if ALL decompositions fail)'}</div>`;
    } else if (!result.accept) {
      html += `<div class="da-formal-box">String "${s === '' ? 'ε' : s}" ∉ ${lang.name}, so the pumping lemma does not apply to it directly.\nThe pumping lemma is used to prove a language is NOT regular by finding a string in L that cannot be pumped.</div>`;
    }
  }

  if (type === 2 && s.length > 0) {
    const p = (result.stats && result.stats.pumpingLength) || Math.ceil(s.length / 2) + 1;
    html += `<div class="pump-intro"><b>Pumping Lemma (CFL):</b> For every CFL L, ∃ pumping length p such that every w ∈ L with |w| ≥ p can be written as <b>w = uvxyz</b> where:<br>• |vy| ≥ 1<br>• |vxy| ≤ p<br>• ∀i ≥ 0: uv<sup>i</sup>xy<sup>i</sup>z ∈ L</div>`;

    if (result.accept && s.length >= 2) {
      const st = result.stats || {};
      let u, v, x, y, z;
      if (activeLang === 2 && st.n > 0) {
        // uvxyz for aⁿbⁿ: u=a^(n-1), v=a, x=ε, y=b, z=b^(n-1)
        const n = st.n;
        u = 'a'.repeat(Math.max(0, n - 1)); v = 'a'; x = ''; y = 'b'; z = 'b'.repeat(Math.max(0, n - 1));
      } else if (activeLang === '2b' && s.length >= 4) {
        u = s[0]; v = s[1]; x = ''; y = s[s.length - 2]; z = s[s.length - 1];
      } else if (activeLang === '2c') {
        const m = Math.floor(s.length / 4);
        u = s.slice(0, m); v = s[m] || ''; x = s.slice(m + 1, s.length - m - 1); y = s[s.length - m - 1] || ''; z = s.slice(s.length - m);
      } else {
        u = s.slice(0, 1); v = s[1] || ''; x = s.slice(2, s.length - 2); y = s[s.length - 2] || ''; z = s.slice(s.length - 1);
      }
      html += `<div class="da-section-title" style="margin-top:12px">Decomposition w = uvxyz</div>
      <div class="pump-decomp">
        <span class="pump-part pp-u">"${u || 'ε'}"<span class="pp-label">u</span></span><span style="color:var(--cream-mute)">·</span>
        <span class="pump-part pp-v">"${v || 'ε'}"<span class="pp-label">v</span></span><span style="color:var(--cream-mute)">·</span>
        <span class="pump-part pp-w">"${x || 'ε'}"<span class="pp-label">x</span></span><span style="color:var(--cream-mute)">·</span>
        <span class="pump-part pp-y">"${y || 'ε'}"<span class="pp-label">y</span></span><span style="color:var(--cream-mute)">·</span>
        <span class="pump-part pp-z">"${z || 'ε'}"<span class="pp-label">z</span></span>
      </div>
      <div class="pump-table">`;
      for (let i = 0; i <= 3; i++) {
        const pumped = u + v.repeat(i) + x + y.repeat(i) + z;
        const pumpedResult = lang.test(pumped);
        html += `<div class="pump-row ${pumpedResult.accept ? 'pr-ok' : 'pr-bad'}">
          <span class="pr-i">i = ${i}:</span>
          <span class="pr-str">"${pumped === '' ? 'ε' : pumped.length > 22 ? pumped.slice(0, 20) + '…' : pumped}"</span>
          <span class="pr-res">${pumpedResult.accept ? '✓ ∈ L' : '✗ ∉ L'}</span>
        </div>`;
      }
      html += `</div>`;
      html += `<div class="da-formal-box fb-purple" style="margin-top:12px">Note: if pumping ANY decomposition produces a string ∉ L for some i,
that proves this particular split violates the lemma — but for the
pumping lemma proof, ALL valid splits must fail to prove non-CFL-ness.</div>`;
    } else {
      html += `<div class="da-formal-box fb-purple">String "${s === '' ? 'ε' : s}" ∉ ${lang.name}. The pumping lemma applies to strings IN the language.\nFor non-membership proofs of L itself, choose a string in L and show no valid uvxyz decomposition can be pumped.</div>`;
    }
  }

  el.innerHTML = html || `<div class="pump-intro">Run a test first to see pumping lemma analysis.</div>`;
}

/* ──────────────────────────────────────────────────────────────
   SIMILAR STRINGS BUILDER
   ────────────────────────────────────────────────────────────── */
function buildSimilarStrings(s, result, lang) {
  const el = document.getElementById('similarPanel');
  const type = lang.type;
  let html = '';

  // Generate candidate strings
  const candidates = generateCandidates(s, lang);

  // Split into accept / reject
  const accepted = candidates.filter(c => c.accept === true).slice(0, 12);
  const rejected = candidates.filter(c => c.accept === false).slice(0, 12);

  const makeGrid = (items, label, sectionLabel) => {
    if (!items.length) return '';
    return `<div class="da-section"><div class="da-section-title">${sectionLabel}</div>
    <div class="similar-grid">` +
      items.map(item => {
        const displayStr = item.s === '' ? 'ε' : item.s.length > 16 ? item.s.slice(0, 14) + '…' : item.s;
        return `<div class="sim-card ${item.accept ? 'sc-ok' : 'sc-fail'}" onclick="document.getElementById('testInput').value='${item.s}';onInputChange();runTest()">
        <span class="sim-str">${displayStr}</span>
        <span class="sim-len">|${item.s.length}|</span>
        <span class="sim-res">${item.accept ? '∈ L' : '∉ L'}</span>
      </div>`;
      }).join('') + `</div></div>`;
  };

  html += makeGrid(accepted, 'Accepted', '✓ Accepted Strings (click to test)');
  html += makeGrid(rejected, 'Rejected', '✗ Rejected Strings (click to test)');

  el.innerHTML = html || `<div class="pump-intro">Could not generate similar strings for this language.</div>`;
}

function generateCandidates(s, lang) {
  const results = [];
  const seen = new Set([s]);
  const type = lang.type;
  const langId = activeLang;

  const testAndAdd = (str) => {
    if (seen.has(str) || str.length > 20) return;
    seen.add(str);
    try {
      const r = lang.test(str);
      if (r.accept !== null) results.push({ s: str, accept: r.accept });
    } catch (e) { }
  };

  // Strategy per language
  if (langId === 3) { // (ab)*
    for (let n = 0; n <= 6; n++) { testAndAdd('ab'.repeat(n)); }
    ['a', 'b', 'aba', 'bab', 'aab', 'abb', 'ba', 'aabb'].forEach(testAndAdd);
  } else if (langId === '3b') { // even #a
    ['', 'aa', 'bb', 'aabb', 'aaaa', 'abba', 'bbbb', 'aaab', 'abab', 'bba'].forEach(testAndAdd);
    for (let i = 0; i <= 4; i++) testAndAdd('a'.repeat(i * 2));
    for (let i = 0; i <= 4; i++) testAndAdd('a'.repeat(i * 2 + 1));
  } else if (langId === '3c') { // ends with ab
    ['ab', 'aab', 'bab', 'abab', 'ababab', 'b', 'a', 'ba', 'aba', 'bba'].forEach(testAndAdd);
    ['aab', 'bab', 'aabab', 'babab', 'abab'].forEach(testAndAdd);
  } else if (langId === 2) { // aⁿbⁿ
    for (let n = 0; n <= 6; n++) { testAndAdd('a'.repeat(n) + 'b'.repeat(n)); }
    for (let n = 1; n <= 4; n++) { testAndAdd('a'.repeat(n + 1) + 'b'.repeat(n)); testAndAdd('a'.repeat(n) + 'b'.repeat(n + 1)); }
    ['ab', 'aab', 'aaabb', 'ba', 'aaabbb', 'aabb'].forEach(testAndAdd);
  } else if (langId === '2b') { // balanced parens
    ['', '()', '(())', '()()', '((()))', '(()())', '(', '())', '(()', '()(', '((()', '())()'].forEach(testAndAdd);
  } else if (langId === '2c') { // palindromes
    ['', 'a', 'b', 'aa', 'bb', 'aba', 'bab', 'abba', 'baab', 'aabaa', 'ab', 'ba', 'aab'].forEach(testAndAdd);
    for (let n = 1; n <= 5; n++) { testAndAdd('a'.repeat(n)); testAndAdd('b'.repeat(n)); }
  } else if (langId === 1) { // aⁿbⁿcⁿ
    for (let n = 1; n <= 5; n++) testAndAdd('a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n));
    for (let n = 1; n <= 3; n++) {
      testAndAdd('a'.repeat(n) + 'b'.repeat(n + 1) + 'c'.repeat(n));
      testAndAdd('a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n + 1));
      testAndAdd('a'.repeat(n + 1) + 'b'.repeat(n) + 'c'.repeat(n));
    }
  } else if (langId === '1b') { // ww copy
    ['aabb', 'abab', 'aa', 'bb', 'aaabbb', 'ababab', 'ba', 'abba', 'aaaa', 'abcabc'].forEach(testAndAdd);
    for (let n = 1; n <= 4; n++) { const w = 'a'.repeat(n); testAndAdd(w + w); testAndAdd(w + 'b'.repeat(n)); }
  } else if (langId === 0) {
    return [];
  }

  return results;
}

/* ══════════════════════════════════════════════════════════════
   BATCH TEST
   ════════════════════════════════════════════════════════════ */
function runBatch() {
  const raw = document.getElementById('batchInput').value;
  const lines = raw.split('\n').slice(0, 50);
  const lang = langDefs[activeLang];
  if (!lang || !lines.length) return;

  document.getElementById('testerResults').style.display = 'none';
  document.getElementById('batchResults').style.display = '';

  const rows = [];
  lines.forEach((line, idx) => {
    const s = line; // allow empty string (ε)
    const r = lang.test(s);
    rows.push({ idx: idx + 1, s, len: s.length, accept: r.accept, reason: r.steps[r.steps.length - 1] || '' });
  });

  const accepted = rows.filter(r => r.accept === true).length;
  const rejected = rows.filter(r => r.accept === false).length;
  const unknown = rows.filter(r => r.accept === null).length;

  document.getElementById('batchSummary').innerHTML = `
    <span class="bs-item">Strings tested: <b>${rows.length}</b></span>
    <span class="bs-item" style="color:var(--green-bright)">✓ Accepted: <b>${accepted}</b></span>
    <span class="bs-item" style="color:var(--red-bright)">✗ Rejected: <b>${rejected}</b></span>
    ${unknown ? `<span class="bs-item" style="color:var(--amber-bright)">⚠ Unknown: <b>${unknown}</b></span>` : ''}
    <span class="bs-item">Language: <b>${lang.name}</b></span>`;

  document.getElementById('batchTableBody').innerHTML = rows.map(row => {
    const resClass = row.accept === null ? 'bt-unk' : row.accept ? 'bt-ok' : 'bt-fail';
    const resLabel = row.accept === null ? '⚠ UNKNOWN' : row.accept ? '✓ ACCEPTED' : '✗ REJECTED';
    return `<tr>
      <td style="color:var(--cream-mute)">${row.idx}</td>
      <td style="font-family:var(--font-mono);font-weight:600">${row.s === '' ? 'ε (empty)' : row.s}</td>
      <td style="color:var(--cream-mute)">${row.len}</td>
      <td class="${resClass}">${resLabel}</td>
      <td class="bt-reason">${row.reason}</td>
    </tr>`;
  }).join('');
}

/* ══════════════════════════════════════════════════════════════
   GENERATE AND TEST
   ════════════════════════════════════════════════════════════ */
function generateAndTest() {
  const count = Math.min(50, parseInt(document.getElementById('genCount').value) || 12);
  const maxLen = Math.min(30, parseInt(document.getElementById('genMaxLen').value) || 12);
  const filter = document.getElementById('genFilter').value;
  const lang = langDefs[activeLang];
  if (!lang) return;

  const alphabet = ['a', 'b', 'c', '(', ')'].filter(c => lang.alphabet.includes(c) || (lang.alphabet.includes('{a') && 'abc'.includes(c)));
  const usable = lang.type === 2 && activeLang === '2b' ? ['(', ')'] : ['a', 'b', 'c'].slice(0, lang.alphabet.includes('c') ? 3 : 2);

  const generated = new Set();
  const rows = [];
  let attempts = 0;
  while (rows.length < count && attempts < 2000) {
    attempts++;
    const len = Math.floor(Math.random() * (maxLen + 1));
    const s = Array.from({ length: len }, () => usable[Math.floor(Math.random() * usable.length)]).join('');
    if (generated.has(s)) continue;
    generated.add(s);
    const r = lang.test(s);
    if (filter === 'accept' && r.accept !== true) continue;
    if (filter === 'reject' && r.accept !== false) continue;
    rows.push({ idx: rows.length + 1, s, len: s.length, accept: r.accept, reason: r.steps[r.steps.length - 1] || '' });
  }

  document.getElementById('testerResults').style.display = 'none';
  document.getElementById('batchResults').style.display = '';

  const accepted = rows.filter(r => r.accept === true).length;
  const rejected = rows.filter(r => r.accept === false).length;
  document.getElementById('batchSummary').innerHTML = `
    <span class="bs-item">Generated: <b>${rows.length}</b></span>
    <span class="bs-item" style="color:var(--green-bright)">✓ Accepted: <b>${accepted}</b></span>
    <span class="bs-item" style="color:var(--red-bright)">✗ Rejected: <b>${rejected}</b></span>
    <span class="bs-item">Language: <b>${lang.name}</b></span>
    <span class="bs-item" style="color:var(--cream-mute)">Max length: ${maxLen}</span>`;

  document.getElementById('batchTableBody').innerHTML = rows.map(row => {
    const resClass = row.accept === null ? 'bt-unk' : row.accept ? 'bt-ok' : 'bt-fail';
    const resLabel = row.accept === null ? '⚠ UNKNOWN' : row.accept ? '✓ ACCEPTED' : '✗ REJECTED';
    return `<tr>
      <td style="color:var(--cream-mute)">${row.idx}</td>
      <td style="font-family:var(--font-mono);font-weight:600">${row.s === '' ? 'ε (empty)' : row.s}</td>
      <td style="color:var(--cream-mute)">${row.len}</td>
      <td class="${resClass}">${resLabel}</td>
      <td class="bt-reason">${row.reason}</td>
    </tr>`;
  }).join('');
}


/* ================================================================
   AUTOMATA VISUALIZER
   ================================================================ */
let machineType = 'dfa';
let machinePos = 0;
let machineState = 0;
let machineStack = [];
let machineDone = false;
let playInterval = null;
let machineResult = null;

const machines = {
  dfa: {
    desc: 'DFA M=(Q,Σ,δ,q₀,F). Reads input left-to-right. One transition per symbol. Finite memory (fixed states only). Simulates L=(ab)*.',
    states: ['q₀', 'q₁', 'q_err'],
    accepts: [0],
    sx: [100, 320, 540],
    sy: [115, 115, 115],
    trans: { '0,a': 1, '1,b': 0, '0,b': 2, '1,a': 2, '2,a': 2, '2,b': 2 },
    step: (pos, state, stack, s) => {
      if (pos >= s.length) return { pos, state, stack, done: true, accept: [0].includes(state), msg: `End of input — state ${['q₀', 'q₁', 'q_err'][state]} → ${[0].includes(state) ? 'ACCEPT' : 'REJECT'}` };
      const sym = s[pos];
      const key = state + ',' + sym;
      const next = machines.dfa.trans[key];
      if (next === undefined) return { pos: pos + 1, state: 2, stack, done: false, msg: `Read '${sym}' — no transition → q_err` };
      return { pos: pos + 1, state: next, stack, done: false, msg: `Read '${sym}' → ${machines.dfa.states[next]}` };
    }
  },
  pda: {
    desc: 'NPDA M=(Q,Σ,Γ,δ,q₀,Z₀,F). Stack provides unbounded auxiliary memory. Non-deterministic. Simulates L=aⁿbⁿ.',
    states: ['q₀', 'q₁', 'q_acc'],
    accepts: [2],
    sx: [100, 320, 540],
    sy: [115, 115, 115],
    step: (pos, state, stack, s) => {
      if (pos >= s.length) {
        const ok = stack.length === 0 && state >= 0;
        return { pos, state: ok ? 2 : state, stack, done: true, accept: ok, msg: ok ? 'Stack empty → ACCEPT' : `Stack: [${stack.join(',')}] not empty → REJECT` };
      }
      const sym = s[pos];
      if (state === 0 && sym === 'a') return { pos: pos + 1, state: 0, stack: [...stack, 'A'], done: false, msg: `Read 'a' → push A | stack:[${[...stack, 'A'].join(',')}]` };
      if (sym === 'b') {
        if (!stack.length) return { pos: pos + 1, state: 1, stack: [], done: false, msg: `Read 'b' — stack empty → REJECT path` };
        const ns = stack.slice(0, -1);
        return { pos: pos + 1, state: 1, stack: ns, done: false, msg: `Read 'b' → pop A | stack:[${ns.join(',')}]` };
      }
      return { pos: pos + 1, state: 1, stack, done: false, msg: `Unexpected '${sym}'` };
    }
  },
  lba: {
    desc: 'LBA: TM with tape bounded by c·|w|. Always halts. Decidable. PSPACE-complete membership. Simulates L=aⁿbⁿcⁿ by marking triples.',
    states: ['q_scan', 'q_markA', 'q_markB', 'q_markC', 'q_check'],
    accepts: [4],
    sx: [60, 175, 295, 415, 535],
    sy: [115, 115, 115, 115, 115],
    step: (pos, state, stack, s) => {
      const na = s.split('').filter(c => c === 'a').length, nb = s.split('').filter(c => c === 'b').length, nc = s.split('').filter(c => c === 'c').length;
      if (pos === 0) return { pos: 1, state: 1, stack, done: false, msg: `LBA: scanning — #a=${na}, #b=${nb}, #c=${nc}` };
      if (pos === 1) return { pos: 2, state: 2, stack, done: false, msg: `Marking a's: ${na} found` };
      if (pos === 2) return { pos: 3, state: 3, stack, done: false, msg: `Marking b's: ${nb} found` };
      if (pos === 3) return { pos: 4, state: 4, stack, done: false, msg: `Marking c's: ${nc} found` };
      const ok = na === nb && nb === nc && na > 0 && /^a+b+c+$/.test(s);
      return { pos: 5, state: 4, stack, done: true, accept: ok, msg: ok ? `n=${na}: all equal → ACCEPT` : `Counts unequal or wrong order → REJECT` };
    }
  },
  tm: {
    desc: 'TM M=(Q,Σ,Γ,δ,q₀,q_acc,q_rej). Infinite read/write tape. Most powerful model. May loop. Recognizes all RE languages.',
    states: ['q₀', 'q₁', 'q_acc', 'q_rej'],
    accepts: [2],
    sx: [80, 240, 400, 560],
    sy: [115, 115, 115, 115],
    step: (pos, state, stack, s) => {
      if (pos >= s.length) return { pos, state: 2, stack, done: true, accept: true, msg: `TM halted: accept state (for input "${s}")` };
      const sym = s[pos];
      return { pos: pos + 1, state: pos % 2 === 0 ? 0 : 1, stack, done: false, msg: `Read '${sym}', write '${sym}', move R → ${['q₀', 'q₁'][pos % 2 === 0 ? 0 : 1]}` };
    }
  }
};

function selectMachine(type) {
  machineType = type;
  document.querySelectorAll('.auto-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('abtn-' + type).classList.add('active');
  resetMachine();
}

function initMachine() {
  document.getElementById('autoDesc').textContent = machines[machineType].desc;
  resetMachine();
}

function resetMachine() {
  if (playInterval) { clearInterval(playInterval); playInterval = null; document.getElementById('playBtn').textContent = '▶ Play'; }
  machinePos = 0; machineState = 0; machineStack = []; machineDone = false; machineResult = null;
  document.getElementById('autoStatus').textContent = 'Ready — press Step or Play';
  document.getElementById('autoDesc').textContent = machines[machineType].desc;
  renderAutoTape();
  drawMachineGraph();
}

function renderAutoTape() {
  const s = document.getElementById('autoInput').value || '';
  const tape = document.getElementById('autoTape');
  tape.innerHTML = '';
  const chars = s.split('').concat(['⊔']);
  chars.forEach((c, i) => {
    const cell = document.createElement('div');
    cell.className = 'tape-cell';
    if (i === machinePos && !machineDone) cell.classList.add('active');
    else if (machineDone) {
      if (machineResult === true) cell.classList.add('accepted');
      else if (machineResult === false) cell.classList.add('rejected');
    }
    cell.textContent = c;
    tape.appendChild(cell);
  });
}

function drawMachineGraph() {
  const canvas = document.getElementById('autoCanvas');
  canvas.width = canvas.offsetWidth;
  const W = canvas.width, H = 230;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const m = machines[machineType];

  // Scale positions to canvas width
  const scaleX = W / 640;
  const scaledSx = m.sx.map(x => x * scaleX);
  const sy = m.sy;

  // Draw arrows between states
  for (let i = 0; i < m.states.length - 1; i++) {
    const x1 = scaledSx[i], y1 = sy[i];
    const x2 = scaledSx[i + 1], y2 = sy[i + 1];
    ctx.beginPath();
    ctx.moveTo(x1 + 30, y1);
    ctx.lineTo(x2 - 30, y2);
    ctx.strokeStyle = '#3d2e1a';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Arrow
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.translate(x2 - 30, y2); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(0, 0); ctx.lineTo(-10, 5);
    ctx.strokeStyle = '#564030'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  // Draw states
  m.states.forEach((name, i) => {
    const x = scaledSx[i], y = sy[i];
    const isActive = i === machineState && !machineDone;
    const isAccept = m.accepts.includes(i);
    const R = 26;

    ctx.beginPath();
    ctx.arc(x, y, R, 0, 2 * Math.PI);
    ctx.fillStyle = isActive ? 'rgba(200,131,10,0.2)' : 'rgba(14,11,8,0.5)';
    ctx.fill();
    ctx.strokeStyle = isActive ? '#c8830a' : (isAccept ? '#3a7a28' : '#3d2e1a');
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.stroke();

    if (isAccept) {
      ctx.beginPath(); ctx.arc(x, y, R - 5, 0, 2 * Math.PI);
      ctx.strokeStyle = '#1a4010'; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.fillStyle = isActive ? '#e8a020' : '#564030';
    ctx.font = `${Math.max(9, 11 * scaleX)}px "Fira Code", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, x, y);
  });

  // Stack display for PDA
  if (machineType === 'pda' && machineStack.length) {
    ctx.fillStyle = '#564030';
    ctx.font = '10px "Fira Code", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Stack: [${machineStack.join(',')}]`, 10, 20);
  }
}

function stepMachine() {
  if (machineDone) return;
  const s = document.getElementById('autoInput').value || '';
  const m = machines[machineType];
  const r = m.step(machinePos, machineState, machineStack, s);
  machinePos = r.pos; machineState = r.state; machineStack = r.stack;
  if (r.done) { machineDone = true; machineResult = r.accept; }
  document.getElementById('autoStatus').textContent = r.msg;
  renderAutoTape(); drawMachineGraph();
}

function togglePlay() {
  if (playInterval) { clearInterval(playInterval); playInterval = null; document.getElementById('playBtn').textContent = '▶ Play'; }
  else { document.getElementById('playBtn').textContent = '⏸ Pause'; playInterval = setInterval(() => { if (machineDone) { clearInterval(playInterval); playInterval = null; document.getElementById('playBtn').textContent = '▶ Play'; } else stepMachine(); }, 650); }
}

window.addEventListener('resize', () => {
  if (document.getElementById('page-automata').classList.contains('active')) drawMachineGraph();
});

/* ================================================================
   QUIZ
   ================================================================ */
let qIdx = 0, qScore = 0, qAnswered = false;

const questions = [
  {
    q: "Classify the following grammar into the correct Chomsky type:",
    grammar: "S → aS | bS | a | b",
    task: "Which Chomsky type is this grammar? Identify the production form.",
    hint: "Look at each RHS: does it have at most one non-terminal? Is that non-terminal at the right end?",
    opts: ["Type-0 Unrestricted", "Type-1 Context-Sensitive", "Type-2 Context-Free", "Type-3 Regular"],
    ans: 3,
    exp: "Right-linear grammar: every production has form A→aB or A→a (single NT on LHS, at most one NT at right end of RHS). This is Type-3. Recognized by DFA. Generates all non-empty strings over {a,b}."
  },
  {
    q: "To which class does L = { aⁿbⁿcⁿ | n ≥ 1 } belong?",
    grammar: "S → aSBC | aBC\nCB → BC\naB → ab\nbB → bb\nbC → bc\ncC → cc",
    task: "Classify the language L = { aⁿbⁿcⁿ } and explain why it isn't context-free.",
    hint: "Can a PDA count three separate quantities simultaneously? Apply the CFL pumping lemma to a string like aⁿbⁿcⁿ.",
    opts: ["Type-3 Regular", "Type-2 Context-Free", "Type-1 Context-Sensitive", "Not recursively enumerable"],
    ans: 2,
    exp: "L=aⁿbⁿcⁿ is the canonical CSL example. The PL for CFLs shows: any split of aⁿbⁿcⁿ cannot pump both b's and c's simultaneously — pumping one breaks equality. The grammar shown has productions like αAβ→αγβ (CSG form). Recognized by LBA."
  },
  {
    q: "Apply the Myhill-Nerode theorem to determine:",
    grammar: "L = { w ∈ {a,b}* | #a(w) mod 3 = 0 }",
    task: "How many Myhill-Nerode equivalence classes does L have?",
    hint: "Two strings x,y are equivalent if for ALL z: xz∈L ⟺ yz∈L. What determines future acceptance? Count of a's mod 3.",
    opts: ["1 class (L is trivial)", "2 classes", "3 classes", "Infinite classes (non-regular)"],
    ans: 2,
    exp: "The equivalence classes are: [ε] (0 a's mod 3), [a] (1 a mod 3), [aa] (2 a's mod 3). Three classes → minimal DFA has 3 states. Index(~_L) = 3 is finite → L is regular. Myhill-Nerode gives both regularity and minimal DFA size."
  },
  {
    q: "Which language class contains the Halting Problem?",
    grammar: "L_halt = { ⟨M,w⟩ | TM M halts on input w }",
    task: "Classify L_halt and its complement in the Chomsky hierarchy:",
    hint: "Can we always detect non-halting? A TM simulating M on w accepts if M accepts — but what if M loops?",
    opts: ["Type-3 Regular", "Type-1 CSL (decidable)", "Type-0 RE (semi-decidable)", "Outside RE (not even semi-decidable)"],
    ans: 2,
    exp: "L_halt ∈ RE (Type-0): simulate M on w; if M halts in accept state, accept. BUT if M loops, we loop — never reject. Complement L̄_halt ∉ RE (by diagonalization). So L_halt is RE-complete. Rice's theorem: any non-trivial semantic TM property is undecidable."
  },
  {
    q: "Context-free languages and closure properties:",
    grammar: "L₁ = { aⁿbⁿ | n≥0 }  (CFL)\nL₂ = { bⁿcⁿ | n≥0 }  (CFL)",
    task: "What is the class of L₁ ∩ L₂? Is it still a CFL?",
    hint: "CFLs are NOT closed under intersection in general. What strings are in both L₁ and L₂?",
    opts: ["CFL — CFLs are closed under ∩", "Regular — the intersection simplifies", "The intersection is CSL but not CFL", "Undecidable — intersection is not computable"],
    ans: 2,
    exp: "L₁ ∩ L₂ = {ε} here (trivially regular). But the key insight: {aⁿbⁿc*}∩{a*bⁿcⁿ} = {aⁿbⁿcⁿ} — intersection of two CFLs is CSL. CFLs are NOT closed under ∩. However, CFL ∩ REG = CFL (intersection with regular is closed). Decidability of CFL emptiness: YES (polynomial)."
  },
  {
    q: "CYK Algorithm and Chomsky Normal Form:",
    grammar: "CNF rules:\nA → BC | a\nwhere A,B,C ∈ V (non-terminals), a ∈ Σ",
    task: "What is the time complexity of CYK, and which class does it apply to?",
    hint: "CYK uses dynamic programming on substrings of increasing length. Each cell requires checking all split points.",
    opts: ["O(n) — same as DFA — applies to Regular", "O(n²) — applies to CFLs via stack simulation", "O(n³) — applies to CFLs in CNF via DP", "O(2ⁿ) — exponential for unrestricted grammars"],
    ans: 2,
    exp: "CYK (Cocke-Younger-Kasami) decides CFL membership in O(n³) using DP. Requires CNF: A→BC|a. Every CFG converts to CNF. Table[i][j] = set of NTs generating substring s[i..j]. Fill length-1 substrings, build up to length n. O(n²) cells × O(n) splits = O(n³) total."
  },
  {
    q: "Regular Grammar production form — identify the type:",
    grammar: "S → aAb | bBa\nA → cS | ε\nB → dS | ε",
    task: "Is this grammar regular, context-free, or another type?",
    hint: "Check each production's LHS. For regular: LHS must be single NT, RHS must be right-linear (aB) or left-linear (Ba). What about 'aAb'?",
    opts: ["Type-3 Regular (right-linear)", "Type-2 Context-Free", "Type-1 Context-Sensitive", "Type-0 Unrestricted"],
    ans: 1,
    exp: "S→aAb is NOT right-linear (there's a terminal 'b' after NT 'A'). Also not left-linear. But LHS is always a single non-terminal → satisfies CFG definition (A→γ form). So this is Type-2 CFG. Not regular because RHS has NT in middle position."
  },
  {
    q: "Rice's Theorem application:",
    grammar: "For any non-trivial semantic property P of TM-computed functions:\n{ ⟨M⟩ | L(M) has property P } is undecidable",
    task: "Which of the following IS decidable (not covered by Rice's theorem)?",
    hint: "Rice's theorem covers SEMANTIC properties (about what the TM computes). STRUCTURAL properties of the TM description are not covered.",
    opts: ["Does TM M accept the empty string?", "Does TM M accept a finite language?", "Does TM M have an even number of states?", "Does TM M halt on all inputs?"],
    ans: 2,
    exp: "'Has even number of states' is a STRUCTURAL property of the TM description — we just count states. Rice's theorem only applies to semantic/language properties (what the TM computes, which strings it accepts). Options A, B, D are all semantic → undecidable. Counting states is decidable in linear time."
  },
  {
    q: "Pumping Lemma for Regular Languages — apply it:",
    grammar: "L = { aⁿbⁿ | n ≥ 1 }\nProof attempt: assume L is regular, pumping length p\nChoose w = aᵖbᵖ ∈ L",
    task: "Which conclusion follows from the pumping lemma?",
    hint: "w=xyz where |xy|≤p, |y|≥1. Since |xy|≤p, xy is entirely in the 'a' prefix. What happens when you pump y (repeat it)?",
    opts: ["L is regular — the pumping lemma is satisfied", "L is not regular — pumping breaks the aⁿbⁿ structure", "L is context-sensitive — between CFL and RE", "The pumping lemma is inconclusive here"],
    ans: 1,
    exp: "With w=aᵖbᵖ and |xy|≤p, we have y=aᵏ (k≥1, purely a's). Pumping: xy²z = aᵖ⁺ᵏbᵖ ∉ L (unequal counts). Contradiction! L is NOT regular. (Note: aⁿbⁿ IS a CFL — pumping lemma for CFLs uses uvxyz form and is harder to apply.) Conclusion: aⁿbⁿ is Type-2 minimum."
  },
  {
    q: "Context-Sensitive Grammar — verify the production:",
    grammar: "aB → ab\nbB → bb\naC → ac\nbC → bc",
    task: "Are these productions valid CSG rules? What constraint do they satisfy?",
    hint: "CSG requires |LHS| ≤ |RHS|. Also the form αAβ→αγβ: the context (α,β) is preserved — only the non-terminal A is rewritten to γ.",
    opts: ["No — LHS has a terminal 'a' or 'b', invalid for CSG", "Yes — monotone: |LHS|=|RHS|=2, context preserved", "Yes — but this looks like CFG, not CSG", "No — CSG requires LHS to be a single non-terminal"],
    ans: 1,
    exp: "Valid CSG: 'aB→ab' has α='a', A='B', β=ε, γ='b'. Context α='a' is preserved on both sides. |LHS|=2=|RHS|=2 — monotone (non-contracting). These rules appear in the classic aⁿbⁿcⁿ CSG, allowing B to become b in context of a preceding 'a'. LBA can simulate this."
  }
];

function loadQ() {
  if (qIdx >= questions.length) { showQuizEnd(); return; }
  qAnswered = false;
  const q = questions[qIdx];
  document.getElementById('qNum').textContent = qIdx + 1;
  document.getElementById('qTotal').textContent = questions.length;
  document.getElementById('progressFill').style.width = ((qIdx / questions.length) * 100) + '%';
  document.getElementById('quizQ').textContent = q.q;
  document.getElementById('quizGrammar').textContent = q.grammar;
  document.getElementById('quizTask').textContent = '→ ' + q.task;
  document.getElementById('hintText').textContent = q.hint;
  document.getElementById('hintText').style.display = 'none';
  document.getElementById('quizFeedback').className = 'quiz-feedback';
  document.getElementById('nextBtn').style.display = 'none';

  const opts = document.getElementById('quizOpts');
  opts.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.textContent = opt;
    btn.onclick = () => answerQ(i);
    opts.appendChild(btn);
  });
}

function answerQ(chosen) {
  if (qAnswered) return;
  qAnswered = true;
  const q = questions[qIdx];
  document.querySelectorAll('.quiz-opt').forEach((b, i) => {
    b.disabled = true;
    if (i === q.ans) b.classList.add('correct');
    else if (i === chosen && chosen !== q.ans) b.classList.add('wrong');
  });
  const ok = chosen === q.ans;
  if (ok) qScore += 10;
  document.getElementById('qScore').textContent = qScore;
  const fb = document.getElementById('quizFeedback');
  fb.textContent = (ok ? '✓ Correct! ' : '✗ Not quite. ') + q.exp;
  fb.className = 'quiz-feedback ' + (ok ? 'ok' : 'bad');
  document.getElementById('nextBtn').style.display = 'inline-flex';
}

function toggleHint() {
  const h = document.getElementById('hintText');
  h.style.display = h.style.display === 'none' ? 'block' : 'none';
}

function nextQ() {
  qIdx++;
  if (qIdx >= questions.length) { showQuizEnd(); return; }
  loadQ();
}

function showQuizEnd() {
  document.querySelector('.quiz-wrap').innerHTML = `
    <div class="glass quiz-card" style="text-align:center;padding:40px;">
      <div style="font-family:var(--font-display);font-size:32px;color:var(--amber-bright);margin-bottom:10px;">Quiz Complete</div>
      <div style="font-family:var(--font-mono);font-size:16px;color:var(--cream);margin-bottom:6px;">Final Score: ${qScore} / ${questions.length * 10}</div>
      <div style="font-size:13px;color:var(--cream-dim);margin-bottom:28px;line-height:1.7;">
        ${qScore >= 80 ? '★ Excellent mastery of formal language theory.' : qScore >= 50 ? 'Good foundation — revisit pumping lemmas and closure properties.' : 'Keep studying! Review the Hierarchy, Compare, and Sandbox tabs.'}
      </div>
      <button class="btn btn-primary" onclick="qIdx=0;qScore=0;qAnswered=false;location.reload()">Restart Quiz</button>
    </div>`;
}

/* ================================================================
   LANGUAGE IDENTIFIER — PAGE 8
   ================================================================ */

/* ── Knowledge base: each entry is: patterns (regex/keyword arrays),
      type (0-3 or 'edge'), and rich output data ───────────────── */
const ID_KB = [

  // ── EDGE / SPECIAL CASES (checked first) ─────────────────────
  {
    id: 'empty_lang', label: '∅ (Empty Language)',
    type: 3, confidence: 'Definite',
    patterns: [/^∅$/, /^empty\s*lang/i, /^empty\s*set$/i, /^\{\s*\}$/],
    data: {
      why: 'The empty language ∅ contains <b>no strings at all</b>. Every Chomsky class contains ∅ — it is trivially regular: the DFA with no accepting states recognizes ∅. It is the "zero" of formal languages.',
      formal: 'L = ∅. Grammar: any grammar with unreachable start symbol. DFA: M = (Q, Σ, δ, q₀, ∅). No accepting states — all strings rejected.',
      machine: 'DFA with a single non-accepting dead state. All transitions go to the dead state. Equivalently, a regular expression with no match at all. Size: 1 state.',
      edge: [
        '∅ is a subset of every language, so it belongs to Type-3, Type-2, Type-1, and Type-0 simultaneously.',
        'Do not confuse ∅ (empty language) with {ε} (language containing only the empty string) — {ε} is also regular but non-empty.',
        'The complement of ∅ is Σ* (all strings) — also regular.',
        'Emptiness is decidable for all Chomsky types except undecidable for general Type-0 (TM emptiness).'
      ],
      related: ['Σ* (all strings)', '{ε} (only empty string)', 'Regular languages']
    }
  },

  {
    id: 'sigma_star', label: 'Σ* (All Strings)',
    type: 3, confidence: 'Definite',
    patterns: [/^Σ\s*\*$/, /^sigma\s*star$/i, /^all\s+strings?$/i, /^every\s+string$/i],
    data: {
      why: 'Σ* denotes the set of <b>all possible strings</b> over the alphabet Σ, including the empty string ε. It is the simplest possible infinite regular language — the DFA with a single accepting state for all inputs recognizes it.',
      formal: 'L = Σ* = {w | w ∈ {a,b,...}*}. Regular expression: Σ* or (a|b|...)*. DFA: one accept state, all transitions self-loop. Also written as .* in common regex syntax.',
      machine: 'DFA with 1 state (accept). δ(q₀, x) = q₀ for all x ∈ Σ. Myhill-Nerode index = 1 (all strings are equivalent).',
      edge: [
        'Σ* is the complement of ∅. Both are regular.',
        'Every language L satisfies L ⊆ Σ*.',
        'The Kleene star of any non-empty language contains Σ* iff the language generates all individual symbols.',
        'Do not confuse Σ* with Σ⁺ (all non-empty strings — still regular, excludes ε).'
      ],
      related: ['∅ (empty language)', 'Regular (Type-3)', 'Kleene closure']
    }
  },

  {
    id: 'epsilon_lang', label: '{ε} — Only Empty String',
    type: 3, confidence: 'Definite',
    patterns: [/^\{?\s*ε\s*\}?$/, /^only\s+empty/i, /^epsilon\s+only/i, /^language\s+of\s+ε/i],
    data: {
      why: 'The language {ε} contains <b>exactly one string</b>: the empty string. It is finite and therefore trivially regular — all finite languages are regular.',
      formal: 'L = {ε}. Regular expression: ε. DFA: start state is accept; all other transitions go to dead state.',
      machine: 'DFA with 2 states: q₀ (accept, start) and q_dead. δ(q₀, x) = q_dead for all x ∈ Σ. δ(q_dead, x) = q_dead. Only ε accepted.',
      edge: [
        'Every finite language is regular — can be expressed as a finite union of strings, each of which is a concatenation of characters (all regular).',
        'The Kleene closure of {ε} is also {ε} since ε* = {ε}.',
        'Many grammar productions allow S→ε so the grammar generates the empty string — be careful whether ε is intended to be in the language.',
        'Production S→ε in a CSL is allowed only if S doesn\'t appear on any RHS.'
      ],
      related: ['∅ (empty language)', 'Finite languages', 'Regular (Type-3)']
    }
  },

  {
    id: 'halting', label: 'Halting Problem',
    type: 0, confidence: 'Definite',
    patterns: [/halt/i, /halting\s+problem/i, /L_halt/i, /\⟨M,w\⟩/],
    data: {
      why: 'The Halting Problem — L_halt = {⟨M,w⟩ | TM M halts on input w} — is the canonical <b>Type-0 / RE</b> language. It is <b>semi-decidable</b>: a Universal TM accepts if M halts, but loops forever if M doesn\'t halt. Its complement is NOT even semi-decidable.',
      formal: 'L_halt = {⟨M,w⟩ | TM M halts on w}. Proven undecidable by Turing (1936) via diagonalization. Membership is semi-decidable; emptiness, equivalence, and universality of TMs are all undecidable.',
      machine: 'Universal Turing Machine. Simulates TM M on input w. If M accepts → accept. If M loops → UTM loops forever (no rejection guarantee). Requires infinite tape and unbounded computation.',
      edge: [
        'The complement of L_halt (strings where TM does NOT halt) is NOT in RE — it is co-RE, meaning no TM can even recognize it.',
        'Rice\'s Theorem: any non-trivial semantic property of TMs is undecidable — generalizes the halting problem.',
        'The halting problem IS in RE (Type-0): a TM can recognize it. But it is NOT decidable (not in the recursive languages).',
        'Variations: does TM halt on all inputs? (Π₂⁰ — not even RE). Does TM accept at least one string? (RE-complete). TM equivalence? (Π₂⁰ — harder than halting).',
        'Reductions: aⁿbⁿcⁿ emptiness ≤ halting; TM equivalence ≤ halting; PCP ≤ halting.'
      ],
      related: ['Post Correspondence Problem (PCP)', 'Rice\'s Theorem', 'TM equivalence', 'co-RE']
    }
  },

  {
    id: 'pcp', label: 'Post Correspondence Problem',
    type: 0, confidence: 'Definite',
    patterns: [/\bPCP\b/i, /post\s+corr/i, /post\s+correspondence/i],
    data: {
      why: 'PCP is <b>Type-0 (RE)</b> — undecidable. Given tiles (uᵢ,vᵢ), does a sequence exist where the concatenation of top strings equals the concatenation of bottom strings? It is in RE (enumerate all sequences) but the problem of determining no solution exists is not even semi-decidable.',
      formal: 'PCP = {⟨(u₁,v₁),...,(uₖ,vₖ)⟩ | ∃ i₁,...,iₘ: uᵢ₁...uᵢₘ = vᵢ₁...vᵢₘ}. Proven undecidable by reduction from the halting problem.',
      machine: 'Turing Machine: enumerate all finite sequences of tile indices, check if top concatenation = bottom concatenation. Semi-decidable — accepts on a match, loops forever otherwise.',
      edge: [
        'PCP is often used as the "go-to" undecidable problem for reductions because it is simpler to reduce from than the halting problem directly.',
        'PCP over unary alphabet {a} is decidable (special case).',
        'Modified PCP (fixed start tile) is also undecidable.',
        'PCP implies the undecidability of context-free grammar intersection non-emptiness, ambiguity, and many other CFL problems.'
      ],
      related: ['Halting Problem', 'CFG ambiguity (undecidable)', 'Rice\'s Theorem', 'Type-0 (RE)']
    }
  },

  {
    id: 'an_prime', label: 'L = {aⁿ | n is prime}',
    type: 1, confidence: 'High',
    patterns: [/prime/i, /aⁿ.*prime/i, /prime.*aⁿ/i, /n\s+is\s+prime/i, /n\s+prime/i],
    data: {
      why: '<b>Context-Sensitive (Type-1)</b>. Primality requires computing divisibility, which an LBA can perform in O(n) space using trial division. This language is NOT context-free: the CFL pumping lemma fails for it (pumping any segment changes the length to a non-prime).',
      formal: 'L = {aⁿ | n is a prime number} = {aa, aaa, aaaaa, aaaaaaa, ...}. Not CFL (pumping lemma: for any p, take a^q where q>p is prime; any pump of aⁿ ↦ aⁿ⁺ᵏʸ may not be prime). LBA: compute trial division on the tape in O(|w|) space.',
      machine: 'Linear Bounded Automaton. Uses repeated subtraction to test divisibility: mark pairs of cells to subtract divisors from 2 up to √n. Fits in O(n) tape (linear in input length).',
      edge: [
        'aⁿ (n prime) is CSL but NOT CFL — important pumping lemma proof target.',
        'Similarly, aⁿ² (perfect squares) and aⁿ³ are all CSL — any polynomial set of unary strings is CSL.',
        'The set of prime-length strings over a larger alphabet {a,b} is however Regular if the pattern can be described without counting (e.g., all strings — that\'s Σ*).',
        'Primality over unary encoding is PSPACE-complete in general — but membership in {aⁿ | n prime} is CSL (decidable by LBA).'
      ],
      related: ['aⁿbⁿcⁿ (CSL)', 'LBA', 'Context-Sensitive (Type-1)', 'Pumping Lemma failure for CFL']
    }
  },

  // ── TYPE-1 CSL ────────────────────────────────────────────────
  {
    id: 'anbncn', label: 'L = aⁿbⁿcⁿ',
    type: 1, confidence: 'Definite',
    patterns: [/aⁿb[ⁿn]c[ⁿn]/i, /an\s*bn\s*cn/i, /a\^n\s*b\^n\s*c\^n/i, /anbncn/i, /a\s*n\s*b\s*n\s*c\s*n/i],
    data: {
      why: '<b>Context-Sensitive (Type-1) — not CFL</b>. This is the canonical CSL example. Three equal groups require coordinating three symbols simultaneously, which exceeds what a pushdown automaton (stack) can do — a stack can only count two things at once. The LBA marks triples (a,b,c) in O(n) passes.',
      formal: 'L = {aⁿbⁿcⁿ | n≥1}. CSG: uses context-sensitive rules like CB→BC to reorder, plus terminal rules. CFL pumping lemma fails: for a^p b^p c^p, any decomposition uvxyz with |vxy|≤p can only pump within one or two of the three groups, destroying equality.',
      machine: 'Linear Bounded Automaton (LBA). Makes n passes: in each pass, marks the first unmarked a, b, c. Requires O(n) tape. After n passes all symbols marked → accept.',
      edge: [
        'aⁿbⁿcⁿ strictly separates Type-1 from Type-2: it is in CSL but NOT CFL.',
        'Proof it\'s not CFL: CFL pumping lemma — choose w = aᵖbᵖcᵖ. Any split uvxyz with |vxy|≤p means v and y together span at most 2 symbol groups. Pumping disturbs the count in only those groups → not in L.',
        'The language {aⁿbⁿcⁿ | n≥0} includes ε (n=0) — whether ε is included depends on convention. This does NOT change the Chomsky type.',
        'Variants like aⁿbⁿcⁿdⁿ are also CSL for any finite number of equal groups.',
        'Intersection: aⁿbⁿcⁿ = {aⁿbⁿcᵐ} ∩ {aⁿbᵐcᵐ} — intersection of two CFLs can be CSL (CFLs are not closed under intersection).'
      ],
      related: ['aⁿbⁿ (CFL)', 'Copy language ww (CSL)', 'LBA', 'CFL Pumping Lemma']
    }
  },

  {
    id: 'ww', label: 'Copy Language ww',
    type: 1, confidence: 'Definite',
    patterns: [/\bww\b/, /copy\s+lang/i, /w\s*w\s*(language)?/i, /double\s+string/i, /string\s+copy/i],
    data: {
      why: '<b>Context-Sensitive (Type-1) — not CFL</b>. L = {ww | w∈{a,b}*} requires comparing two equal halves, which needs the LBA to bisect the tape. A pushdown automaton can detect palindromes but cannot copy a string (the midpoint is unknown and checking both halves simultaneously requires linear space).',
      formal: 'L = {ww | w∈{a,b}*}. Not CFL: pumping lemma — for any p, take ww where |w|=p; any pump with |vxy|≤p stays within one half or crosses the midpoint but cannot maintain ww. CSG: context-sensitive rules allow reordering and marking.',
      machine: 'LBA: mark the midpoint (even length forced), then compare position i in first half with position i in second half for each i. O(|w|) space.',
      edge: [
        'ww is NOT the same as palindromes! Palindromes (w = wᴿ) are CFL; copy (w = w, i.e., w repeated) is CSL.',
        'The language {wwᴿ | w∈{a,b}*} (even palindromes) IS CFL — NPDA guesses midpoint non-deterministically.',
        'Odd-length ww doesn\'t exist since |ww| = 2|w| is always even.',
        'ww with a separator: {w#w | w∈{a,b}*} is also CSL (and actually context-free decidable if separator known — wait, no, {w#w} is NOT CFL either).',
        'Real-world: detecting exact code duplication. Compilers cannot check ww-type constraints at parse time.'
      ],
      related: ['Palindromes (CFL)', 'aⁿbⁿcⁿ (CSL)', 'LBA', 'CFL vs CSL distinction']
    }
  },

  // ── TYPE-2 CFL ────────────────────────────────────────────────
  {
    id: 'anbn', label: 'L = aⁿbⁿ',
    type: 2, confidence: 'Definite',
    patterns: [/aⁿb[ⁿn](?!\s*c)/i, /a\^n\s*b\^n(?!\s*c)/i, /\ban\s*bn\b(?!\s*cn)/i, /equal.*a.*b(?!\s*c)/i, /aⁿbⁿ/],
    data: {
      why: '<b>Context-Free (Type-2) — not Regular</b>. aⁿbⁿ requires counting equal numbers of a\'s and b\'s. A DFA has finite memory (O(1) states) so it cannot count arbitrarily large n. A pushdown automaton pushes one symbol per a, pops one per b, then checks the stack is empty.',
      formal: 'L = {aⁿbⁿ | n≥0}. CFG: S → aSb | ε. NPDA: push A for each a, pop A for each b, accept when stack empty and input consumed. Not regular: pumping lemma — take aᵖbᵖ, any pump of the xy portion in the a-block gives aᵖ⁺ᵏᵐbᵖ ∉ L.',
      machine: 'NPDA M = (Q,Σ,Γ,δ,q₀,Z₀,F). Key transitions: δ(q₀,a,Z₀)=(q₀,AZ₀); δ(q₀,a,A)=(q₀,AA); δ(q₀,b,A)=(q₁,ε); δ(q₁,b,A)=(q₁,ε); δ(q₁,ε,Z₀)=(q_acc,Z₀). Deterministic PDA also works here (aⁿbⁿ is DCFL).',
      edge: [
        'aⁿbⁿ IS a DCFL (deterministic CFL) — a deterministic PDA suffices. Not all CFLs are DCFL.',
        'Proof it\'s not regular: pumping lemma. For any DFA with p states, testing aᵖbᵖ requires at least p+1 states to remember exactly how many a\'s were seen — contradiction.',
        'The language {aⁿbᵐ | n≠m} is also CFL: its complement {aⁿbⁿ} is CFL, and CFLs are closed under complement? No! CFLs are NOT closed under complement. Use: {n>m} ∪ {n<m}, each CFL, union is CFL.',
        'aⁿbⁿ with n≥1 vs n≥0 differ only in whether ε is included — same Chomsky class.',
        'Adding a⁰b⁰ = ε is fine: S → aSb | ε generates all.',
        'CYK algorithm decides membership in O(n³). For deterministic DPDA: O(n) decision.'
      ],
      related: ['aⁿbⁿcⁿ (CSL)', 'Balanced parens (CFL)', 'Palindromes (CFL)', 'NPDA vs DPDA']
    }
  },

  {
    id: 'balanced_parens', label: 'Balanced Parentheses',
    type: 2, confidence: 'Definite',
    patterns: [/balanced\s+paren/i, /matched\s+paren/i, /nested\s+paren/i, /\(\s*\)\s*paren/i, /dyck/i, /matching\s+bracket/i, /balanced\s+bracket/i],
    data: {
      why: '<b>Context-Free (Type-2)</b>. Balanced parentheses require tracking nesting depth — exactly what a stack provides. The NPDA pushes for \'(\' and pops for \')\'. The grammar S → (S)S | ε captures all balanced structures.',
      formal: 'L = {w ∈ {(,)}* | every prefix has #(≥#), total #(=#)}. Dyck language. CFG: S → (S) | SS | ε. Is DCFL: deterministic PDA tracks depth counter. The Dyck language D₁ over one pair of brackets is the prototype CFL.',
      machine: 'DPDA: state tracks depth on stack. δ(q,( ,top)=(q, top·(push)); δ(q,),() =(q,ε pop). Accept when empty stack and input done. O(n) time, O(n) space worst case (fully nested).',
      edge: [
        'Balanced parens are the basis of all syntactic parsing in compilers and interpreters.',
        'Two-bracket types {(,),[,]} — also CFL, just a bigger grammar.',
        'Is {ww | w balanced parentheses} CFL? No — that\'s a CSL (it\'s a copy language).',
        'Emptiness of a balanced-parens language intersection with another CFL is decidable.',
        'The generalized Dyck language over k bracket types (matching close must correspond to right open) is still CFL for any fixed k.',
        'The complement of balanced parens is also CFL (CFLs are not closed under complement but balance specifically is DCFL, and DCFLs ARE closed under complement).'
      ],
      related: ['aⁿbⁿ (CFL)', 'Arithmetic expressions (CFL)', 'DCFL vs NPDA', 'Parser theory']
    }
  },

  {
    id: 'palindrome', label: 'Palindromes over {a,b}',
    type: 2, confidence: 'Definite',
    patterns: [/palindrome/i, /reads?\s+same.*backwards?/i, /wᴿ/i, /w\s*=\s*wR/i, /reverse/i],
    data: {
      why: '<b>Context-Free (Type-2) — but NOT Deterministic CFL</b>. Palindromes require matching the first character to the last, second to second-to-last, etc. An NPDA non-deterministically guesses the midpoint. A DPDA cannot recognize palindromes over {a,b} without an explicit separator.',
      formal: 'L_pal = {w ∈ {a,b}* | w = wᴿ}. CFG: S → aSa | bSb | a | b | ε. Not regular: pumping lemma on aᵖbaᵖ. Not DCFL: DPDA cannot detect the midpoint without end-marker. With end-marker $ it becomes DCFL.',
      machine: 'NPDA: non-deterministically guess mid, push first half, then pop comparing with second half. Or: read whole string onto stack, then compare character by character.',
      edge: [
        'Palindromes over ONE symbol {a} are regular: a* (all unary strings are palindromes since aⁿ = (aⁿ)ᴿ).',
        'Even-length palindromes wwᴿ and odd-length w·x·wᴿ are both CFL.',
        'Palindromes are NOT DCFL (a classic result): any DPDA for palindromes over {a,b} must mark the midpoint somehow.',
        'The complement of L_pal is also CFL? No — complement of a CFL is not necessarily CFL. But complement of a DCFL IS DCFL. Since palindromes are not DCFL, we can\'t use DCFL closure.',
        'Palindromes ∩ (a*b*) = {aⁿ | n≥0} ∪ {aᵃbᵃ : wait, only ε} — this intersection is regular. Intersection of CFL with regular is CFL (closure property).'
      ],
      related: ['Copy language ww (CSL)', 'aⁿbⁿ (CFL)', 'DCFL closure properties', 'Non-determinism in PDAs']
    }
  },

  {
    id: 'cfg_production', label: 'Context-Free Grammar S → ...',
    type: 2, confidence: 'High',
    patterns: [/^S\s*→/, /^\w\s*→\s*\w/, /→\s*ε/, /S\s*->/],
    data: {
      why: '<b>Context-Free (Type-2)</b>. A grammar with a single non-terminal on the left-hand side of every production (A → γ) defines a CFG. The input matches the standard CFG production syntax.',
      formal: 'A Context-Free Grammar G = (V, Σ, R, S) where all productions have the form A → γ with A∈V (single non-terminal) and γ∈(V∪Σ)*. The language L(G) is the set of all terminal strings derivable from S.',
      machine: 'Non-deterministic Pushdown Automaton (NPDA). For deterministic grammars (LR(k), LL(k)): Deterministic PDA (DPDA) — used in all practical compilers. Membership checking: CYK algorithm O(n³) for general CFG in CNF.',
      edge: [
        'Check if any production has |LHS| > 1 (multiple symbols in LHS) — that would make it CSL instead of CFG.',
        'S → ε is allowed in CFG. A grammar generating ε is called an ε-production or λ-production.',
        'A grammar that is unambiguous might still be inherently ambiguous: some CFLs have NO unambiguous grammar.',
        'If the grammar has productions like AB → BA (context-sensitive reordering), it\'s NOT a CFG.',
        'Ambiguity is undecidable for CFGs — you cannot algorithmically determine if a CFG is ambiguous.',
        'A regular grammar is a special case of CFG (right-linear: A→aB|a). The CFG class strictly contains the regular grammar class.'
      ],
      related: ['Regular grammar (special CFG)', 'CSL (superset of CFL)', 'CYK algorithm', 'LR/LL parsers']
    }
  },

  // ── TYPE-3 REGULAR ────────────────────────────────────────────
  {
    id: 'a_star_b_star', label: 'L = a*b*',
    type: 3, confidence: 'Definite',
    patterns: [/^a\s*\*\s*b\s*\*$/, /^a\+b\+$/, /^a\*\s*b\+$/, /^a\+\s*b\*$/],
    data: {
      why: '<b>Regular (Type-3)</b>. a*b* means "zero or more a\'s followed by zero or more b\'s". This is a regular expression — it describes exactly the set of strings where all a\'s precede all b\'s. Recognized by a 3-state DFA (q₀→a→q₀, q₀→b→q₁, q₁→b→q₁, q₁→a→q_dead).',
      formal: 'L = a*b* = {ε, a, b, ab, aa, bb, aab, abb, aaab, ...}. DFA: q₀(a*-mode), q₁(b*-mode), q_dead. Both q₀ and q₁ are accepting. Regular expression: a*b*. Right-linear grammar: S→aS|bB|ε, B→bB|ε.',
      machine: 'DFA with 3 states. δ(q₀,a)=q₀, δ(q₀,b)=q₁, δ(q₁,b)=q₁, δ(q₁,a)=q_dead, δ(q_dead,a)=δ(q_dead,b)=q_dead. F={q₀,q₁}. Myhill-Nerode index=3.',
      edge: [
        'a*b* is NOT the same as (a|b)* — (a|b)* includes all strings, a*b* only those with a\'s before b\'s.',
        'a*b* = a* · b* (concatenation of two regular languages) — regular under concatenation closure.',
        'a⁺b⁺ (at least one a and one b) is also regular, just excludes ε, pure a*, pure b*.',
        'The Myhill-Nerode index is 3: equivalence classes are {strings ending in a-zone}, {strings ending in b-zone}, {strings that already saw a→b→a switch (dead)}.',
        'Complement of a*b* is also regular (REG is closed under complement).'
      ],
      related: ['(ab)* (Regular)', 'Right-linear grammar', 'Myhill-Nerode theorem', 'DFA minimization']
    }
  },

  {
    id: 'regex_general', label: 'Regular Expression',
    type: 3, confidence: 'High',
    patterns: [
      /^\(*[a-zA-Z][|+*?]\S/,        // starts like a regex
      /\*\s*[+*?|]/,                  // regex ops used together
      /\[.*\]/,                        // character class [a-z]
      /\(\?.*\)/,                      // lookahead
      /d\+\b/,                         // digits+ (common regex)
      /a\*b\+/i, /\(a\|b\)\*/,
      /[a-z]\*/i
    ],
    data: {
      why: '<b>Regular (Type-3)</b>. The input contains standard regular expression syntax (character classes, Kleene star/plus, alternation, grouping). By Kleene\'s theorem, every language described by a regular expression is regular — and vice versa.',
      formal: 'Regular expressions (RE) are defined inductively: ∅, ε, and individual symbols are RE; if r,s are RE then r|s, rs, r* are RE. The language described is the set of matching strings.',
      machine: 'DFA or NFA. Convert regex → NFA (Thompson\'s construction, O(|R|) states) → minimize to DFA (subset construction, potentially 2^|NFA| states). Simpler regex often yield very compact DFAs.',
      edge: [
        'Standard regex features like backreferences (\\1) make the language non-regular. e.g., (\\w+)\\1 matches repeated words — this is CSL.',
        'Lookahead (?=...) and lookbehind are regular in theory (can be computed by DFA after transformation) but complex in practice.',
        'Quantifiers like {n,m} with fixed bounds are regular (finite repetition = concatenation). But {n} where n is a variable counted at runtime is NOT regular.',
        'POSIX extended regex (ERE) without backreferences is regular. Perl-compatible regex (PCRE) with backreferences may not be.',
        'Some regex engines use exponential backtracking (NFA simulation with backtracking) — these recognize regular languages but run slowly. True DFA simulation is O(n).'
      ],
      related: ['DFA / NFA', 'Kleene\'s theorem', 'Right-linear grammar', 'Pumping Lemma (regular)']
    }
  },

  {
    id: 'identifiers', label: 'Identifiers / Lexical Tokens',
    type: 3, confidence: 'High',
    patterns: [/\[a-z\].*\[a-z0-9\]/i, /identifier/i, /lexical\s+token/i, /lexer/i, /token\s+pattern/i],
    data: {
      why: '<b>Regular (Type-3)</b>. Programming language identifiers follow patterns like [a-z][a-z0-9]* — a letter followed by zero or more letters or digits. This is a regular expression and describes a regular language. All lexical tokens in compilers are defined by regular expressions.',
      formal: 'L = [a-z][a-z0-9]* (simplified identifier). Regular expression. DFA: q₀→[a-z]→q₁(accept)→[a-z0-9]→q₁. Lexical analysis (tokenization) in compilers uses DFA-based engines (lex, flex).',
      machine: 'DFA with 3 states: start, accepting, and dead. The lexer DFA runs in O(n) time.',
      edge: [
        'Keywords (reserved words like "if", "while") are finite sets — all finite languages are regular.',
        'Case-insensitive identifiers: just expand the character class or use the OR of upper/lowercase.',
        'Unicode identifiers add complexity (large alphabet) but are still regular.',
        'The set of valid identifiers that are ALSO not reserved words is still regular (intersection of two regular languages is regular).',
        'Identifiers of exactly length n are finite and regular. Identifiers with some property defined by counting (e.g., equal number of a\'s and b\'s in the name) might not be regular.'
      ],
      related: ['Regular expressions', 'DFA-based lexers', 'Lexical analysis (compiler front-end)']
    }
  },

  {
    id: 'finite_lang', label: 'Finite Language',
    type: 3, confidence: 'Definite',
    patterns: [/finite\s+lang/i, /finitely\s+many/i, /\{[^}]{1,30}\}\s*$/, /only\s+\d+\s+strings?/i],
    data: {
      why: '<b>Regular (Type-3)</b>. Every finite language is regular. A finite language can be written as a finite union of individual strings, each of which is a concatenation of characters — all regular operations. The DFA has at most |L|·max-length + 1 states.',
      formal: 'If L = {w₁, w₂, ..., wₖ} is finite, then L is describable as the regex w₁|w₂|...|wₖ, which is regular. Equivalently, a trie automaton recognizes any finite language.',
      machine: 'DFA: essentially a trie (prefix tree) over the strings. Minimal DFA can be much smaller due to shared prefixes/suffixes.',
      edge: [
        'A finite language over ANY alphabet is regular — no matter how large.',
        'The complement of a finite language is a co-finite language, which is also regular (REG closed under complement).',
        'Infinite languages may or may not be regular — finiteness is a sufficient but not necessary condition for regularity.',
        'A language is regular if and only if its Myhill-Nerode index (number of equivalence classes) is finite.'
      ],
      related: ['Regular (Type-3)', 'Myhill-Nerode theorem', 'Trie automata', 'Co-finite languages']
    }
  }
];

/* ── Default fallback for unrecognized inputs ─────────────────── */
const ID_FALLBACK = {
  type: 'unknown', confidence: 'Low',
  data: {
    why: 'The input could not be confidently matched to a known pattern. Try using formal notation: regex like <code>a*b+</code>, math notation like <code>aⁿbⁿ</code>, production rules like <code>S → aSb | ε</code>, or English phrases like <code>balanced parentheses</code> or <code>halting problem</code>.',
    formal: 'Please describe the language more precisely using one of: regular expressions, context-free grammar productions (A → γ), mathematical set notation ({aⁿbⁿ | n≥0}), or a well-known name.',
    machine: 'Cannot determine the recognizer without a precise language definition.',
    edge: ['Try loading one of the quick examples to see the expected input format.'],
    related: ['Regular expressions', 'Context-free grammars', 'Chomsky Hierarchy']
  }
};

/* ── DOM helpers ──────────────────────────────────────────────── */
function idGetTextarea() { return document.getElementById('idInput'); }

function idInsert(ch) {
  const ta = idGetTextarea();
  const s = ta.selectionStart, e = ta.selectionEnd;
  // special case: '(' inserts '()' and parks cursor between
  if (ch === '(') {
    ta.value = ta.value.slice(0, s) + '()' + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + 1;
  } else if (ch === '[') {
    ta.value = ta.value.slice(0, s) + '[]' + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + 1;
  } else {
    ta.value = ta.value.slice(0, s) + ch + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + ch.length;
  }
  ta.focus();
  idOnInput();
}

function idBackspace() {
  const ta = idGetTextarea();
  const s = ta.selectionStart, e = ta.selectionEnd;
  if (s === e && s > 0) {
    ta.value = ta.value.slice(0, s - 1) + ta.value.slice(s);
    ta.selectionStart = ta.selectionEnd = s - 1;
  } else if (s !== e) {
    ta.value = ta.value.slice(0, s) + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s;
  }
  ta.focus();
  idOnInput();
}

function idClearInput() {
  const ta = idGetTextarea();
  ta.value = '';
  ta.focus();
  idOnInput();
  document.getElementById('idResultCard').style.display = 'none';
}

function idOnInput() {
  const ta = idGetTextarea();
  const v = ta.value;
  document.getElementById('idCharCount').textContent = `${v.length} chars`;
  // live cursor indicator
  const preview = document.getElementById('idCursorPreview');
  if (v.length > 0 && v.length <= 60) {
    preview.innerHTML = v.split('').map((c, i) =>
      `<span class="id-prev-char">${c == ' ' ? '⎵' : c}</span>`
    ).join('');
  } else {
    preview.innerHTML = '';
  }
}

function idLoadEx(ex) {
  const ta = idGetTextarea();
  ta.value = ex;
  idOnInput();
  identifyLanguage();
}

/* ── Type metadata ─────────────────────────────────────────────── */
const ID_TYPE_META = {
  3: { label: 'TYPE-3 · REGULAR', short: 'REG', color: 'var(--green-bright)', bgcls: 'id-type-3', machine: 'DFA / NFA · O(n) · Finite States' },
  2: { label: 'TYPE-2 · CONTEXT-FREE', short: 'CFL', color: 'var(--purple-bright)', bgcls: 'id-type-2', machine: 'NPDA · Stack · CYK O(n³)' },
  1: { label: 'TYPE-1 · CONTEXT-SENSITIVE', short: 'CSL', color: 'var(--teal-bright)', bgcls: 'id-type-1', machine: 'LBA · O(n) tape · PSPACE-complete' },
  0: { label: 'TYPE-0 · RECURSIVELY ENUM.', short: 'RE', color: 'var(--amber-bright)', bgcls: 'id-type-0', machine: 'Turing Machine · Semi-decidable · Infinite tape' },
  'edge': { label: 'EDGE CASE / SPECIAL', short: '?', color: 'var(--cream-dim)', bgcls: 'id-type-edge', machine: 'Depends on exact variant' },
  'unknown': { label: 'UNRECOGNIZED', short: '?', color: 'var(--cream-mute)', bgcls: 'id-type-unknown', machine: 'Cannot determine' }
};

/* ── Fast local classifier (KB exact matches only, no broken heuristics) ── */
function classifyIdInputFast(raw) {
  const s = raw.trim();
  if (!s) return null;
  for (const entry of ID_KB) {
    for (const pat of entry.patterns) {
      if (pat instanceof RegExp ? pat.test(s) : s.toLowerCase().includes(pat)) {
        return entry;
      }
    }
  }
  return null;
}

/* ── AI-powered dynamic classifier ────────────────────────────── */
/* ================================================================
   DYNAMIC LOCAL CLASSIFIER
   Parses any language description and applies formal language
   theory rules directly — no API, no hardcoded pattern matching.
   ================================================================ */

// Superscript char → variable name
const SUPS = { 'ⁿ':'n','ᵐ':'m','ᵏ':'k','ᵖ':'p','ᵢ':'i','ʲ':'j','ˡ':'l','ʳ':'r','ˢ':'s','ᵗ':'t' };
const SUP_K = Object.keys(SUPS).join('');

// Parse aⁿbᵐcⁿ etc. into [{base,exp,pos}, ...]
function parseExpGroups(s) {
  const groups = [];
  const re = new RegExp(`([a-zA-Z])([${SUP_K}]+)`, 'g');
  let m;
  while ((m = re.exec(s)) !== null) {
    const exp = [...m[2]].map(c => SUPS[c] || c).join('');
    groups.push({ base: m[1], exp, pos: m.index, raw: m[0] });
  }
  return groups;
}

// Superscript display for an exp variable name
function supOf(e) { return e==='n'?'ⁿ':e==='m'?'ᵐ':e==='k'?'ᵏ':e==='p'?'ᵖ':'^'+e; }

// Pretty print groups: aⁿbᵐcⁿ
function prettyLang(groups) { return groups.map(g => g.base + supOf(g.exp)).join(''); }

// Result builder
function mkR(type, label, confidence, data) {
  return { id:'dynamic', label, type, confidence, aiGenerated:false, data };
}

/* ── Main dynamic classifier ──────────────────────────────────── */
function classifyDynamic(raw) {
  const s = raw.trim();
  if (!s) return null;

  // ── TYPE-0: undecidable / RE problems ──────────────────────────
  if (/halt(ing)?\s*(problem)?/i.test(s))
    return mkR(0, 'Halting Problem', 'Definite', {
      why: '<b>Recursively Enumerable (Type-0) — undecidable.</b> The Halting Problem L_halt = {⟨M,w⟩ | TM M halts on w} is in RE but not decidable. Turing proved via diagonalization (1936) that no TM can decide for all (M,w) pairs. A TM can semi-decide it (simulate M, accept if it halts) but cannot confirm non-halting.',
      formal: 'L_halt = {⟨M,w⟩ | TM M halts on input w}. In RE \\ REC. Rice\'s Theorem: all non-trivial semantic properties of TM programs are undecidable.',
      machine: 'Turing Machine semi-decides: Universal TM U simulates M on w, accepts if M halts. If M loops, U loops — no finite rejection procedure.',
      edge: ['complement L̄_halt (TMs that do NOT halt) is not even RE — it is co-RE, outside RE entirely.',
             'Rice\'s Theorem generalizes this: emptiness, universality, equivalence of TMs — all undecidable.',
             'A language is decidable (recursive) iff both it AND its complement are in RE.'],
      related: ['Post Correspondence Problem (RE)', "Rice's Theorem", 'Recursively Enumerable (Type-0)', 'Turing Machine']
    });

  if (/\bPCP\b|post\s+correspond/i.test(s))
    return mkR(0, 'Post Correspondence Problem', 'Definite', {
      why: '<b>Recursively Enumerable (Type-0) — undecidable.</b> PCP: given tile pairs (uᵢ,vᵢ), does a sequence exist where concatenated tops = concatenated bottoms? Undecidable by reduction from the halting problem. Frequently used as a tool to prove other problems undecidable.',
      formal: 'PCP: given (u₁,v₁),...,(uₖ,vₖ) ∈ Σ*×Σ*, does i₁,...,iₙ exist with u_{i₁}·...·u_{iₙ} = v_{i₁}·...·v_{iₙ}?\nIn RE (TM enumerates all sequences). Not decidable.',
      machine: 'TM semi-decides: enumerate all finite sequences of tile indices, check each. No bound on solution length, so cannot confirm non-existence.',
      edge: ['Over a unary alphabet {a}, PCP becomes decidable.',
             '2-tile PCP is decidable; undecidability kicks in at 5+ tiles.',
             'Often used to prove CFG ambiguity undecidability, TM intersection undecidability, etc.'],
      related: ['Halting Problem (RE)', 'Turing Machine', 'Undecidability by reduction']
    });

  if (/turing\s*(machine)?\s*(equiv|equal)|tm\s*equiv/i.test(s))
    return mkR(0, 'TM Equivalence', 'Definite', {
      why: '<b>Recursively Enumerable (Type-0) — undecidable, not even RE.</b> L_eq = {⟨M₁,M₂⟩ | L(M₁)=L(M₂)} is Π₂⁰-complete — two levels above RE in the arithmetic hierarchy. Neither it nor its complement is in RE.',
      formal: 'L_eq = {⟨M₁,M₂⟩ | L(M₁) = L(M₂)}. Not RE: Rice\'s Theorem applies to this non-trivial semantic property.',
      machine: 'No TM can semi-decide TM equivalence. Requires oracle access beyond RE.',
      edge: ['Much harder than the halting problem — sits higher in the arithmetic hierarchy.'],
      related: ['Halting Problem (RE)', "Rice's Theorem", 'Arithmetic Hierarchy']
    });

  if (/undecidable|semi.?decid|rice'?s?\s*theorem/i.test(s))
    return mkR(0, 'Undecidable Language (Type-0)', 'High', {
      why: '<b>Recursively Enumerable (Type-0).</b> The description suggests an undecidable or semi-decidable language. RE languages are recognized by Turing machines that accept members but may loop on non-members. Decidable (recursive) languages are the strict subset where the TM always halts.',
      formal: 'L ∈ RE: ∃ TM M that accepts exactly L (may loop on rejection).\nL decidable: ∃ TM M that always halts and accepts exactly L.\nRE ⊋ REC.',
      machine: 'Turing Machine (semi-decides). No total decision procedure for genuinely undecidable cases.',
      edge: ['RE is not closed under complement: if L is RE and undecidable, L̄ is not RE.',
             'RE is closed under ∪ and ∩.'],
      related: ['Halting Problem', "Rice's Theorem", 'Recursive (decidable) languages']
    });

  // ── TYPE-3: empty, ε, Σ* ─────────────────────────────────────
  if (/^∅$|^(empty\s*(language|lang)?|null\s*lang)$/i.test(s))
    return mkR(3, 'Empty Language ∅', 'Definite', {
      why: '<b>Regular (Type-3).</b> ∅ accepts no strings. The 1-state DFA with no accept states recognizes it. Every finite language — including the empty one — is regular.',
      formal: '∅ = {}. DFA: single non-accepting state, all transitions self-loop. Regex: ∅.',
      machine: '1-state DFA. Rejects every input.',
      edge: ['∅ is identity for union: L ∪ ∅ = L.', '∅ is zero for concatenation: L·∅ = ∅.', '∅* = {ε}.'],
      related: ['{ε} (singleton)', 'Regular (Type-3)', 'Finite languages']
    });

  if (/^[{(]?\s*ε\s*[})]?$|^epsilon$|^empty\s*string$/i.test(s))
    return mkR(3, '{ε} — Singleton Epsilon Language', 'Definite', {
      why: '<b>Regular (Type-3).</b> {ε} contains only the empty string. DFA: start = accept state, all symbol transitions lead to a dead-reject state.',
      formal: 'L = {ε}. Regex: ε. DFA: q₀(accept) → any symbol → q_dead(reject). Myhill-Nerode index = 2.',
      machine: '2-state DFA. Accepts only ε (length 0), rejects all others.',
      edge: ['Distinct from ∅: {ε} has one string (ε), ∅ has none.', '{ε}* = {ε}.', 'L·{ε} = L for any L.'],
      related: ['∅', 'Regular (Type-3)', 'Kleene star']
    });

  if (/^Σ\*$|^sigma\s*\*$|^all\s+strings?$/i.test(s))
    return mkR(3, 'Σ* — All Strings', 'Definite', {
      why: '<b>Regular (Type-3).</b> Σ* contains every possible string. A 1-state DFA (accept state, all self-loops) recognizes it. Regex: .*',
      formal: 'L = Σ* = {w | w ∈ Σ*}. DFA: 1 accept state, all symbol transitions self-loop.',
      machine: '1-state DFA. Accepts every input in O(n).',
      edge: ['Complement of Σ* is ∅ — both regular.', 'Σ* is identity for intersection: L ∩ Σ* = L.'],
      related: ['∅ (complement)', 'Regular (Type-3)', 'Kleene star']
    });

  // ── Named languages ───────────────────────────────────────────
  if (/balanced\s*(paren|bracket|brace)|dyck|matched\s*(paren|bracket)/i.test(s))
    return mkR(2, 'Balanced Parentheses (Dyck Language)', 'Definite', {
      why: '<b>Context-Free (Type-2) — DCFL.</b> Balanced parentheses require tracking nesting depth, which a stack provides perfectly. DPDA pushes for \'(\' and pops for \')\', accepting when the stack empties. A DFA cannot do this (finite memory cannot track unbounded depth).',
      formal: 'L = {w ∈ {(,)}* | every prefix has #(≥#), total #(=#)}. Dyck language D₁. CFG: S → (S)S | ε.',
      machine: 'DPDA: δ(q,(,top)=(q,top·push); δ(q,),()=(q,pop). Accept on empty stack + end of input. O(n) time, O(n) space.',
      edge: ['Generalized Dyck over k bracket types is still CFL for any fixed k.',
             'Is DCFL — deterministic PDA suffices (unlike palindromes).',
             '{ww | w balanced} is CSL, not CFL.'],
      related: ['aⁿbⁿ (CFL)', 'DCFL ⊊ CFL', 'Arithmetic expressions (CFL)']
    });

  if (/palindrome/i.test(s))
    return mkR(2, 'Palindromes', 'Definite', {
      why: '<b>Context-Free (Type-2) — but NOT DCFL.</b> Palindromes require matching the first symbol to the last, second to second-to-last, etc. An NPDA non-deterministically guesses the midpoint. A DPDA cannot recognize palindromes over {a,b} without an explicit separator.',
      formal: 'L_pal = {w ∈ {a,b}* | w = wᴿ}. CFG: S → aSa | bSb | a | b | ε. Not regular (pumping: aᵖbaᵖ). Not DCFL.',
      machine: 'NPDA: guess midpoint nondeterministically; push first half, compare with second half by popping.',
      edge: ['Over unary {a}, all strings are palindromes → regular.',
             'With end-marker $: {w$wᴿ} becomes DCFL.',
             'Palindromes are the canonical non-DCFL CFL.'],
      related: ['Copy language ww (CSL)', 'aⁿbⁿ (CFL)', 'NPDA vs DPDA']
    });

  if (/\bww\b|copy\s*(language|lang)|\{ww\}/i.test(s))
    return mkR(1, 'Copy Language {ww}', 'Definite', {
      why: '<b>Context-Sensitive (Type-1) — not CFL.</b> L={ww | w∈Σ*} requires comparing two identical halves. LBA bisects the tape and verifies position-by-position. CFL pumping fails: for any p, take ww (|w|=p) — any pump with |vxy|≤p stays within one half, destroying equality.',
      formal: 'L = {ww | w ∈ {a,b}*}. Not CFL by pumping. CSG uses context-sensitive reordering rules.',
      machine: 'LBA: mark midpoint (|ww| always even), compare symbol i in first half vs. symbol i in second half for each i. O(|w|) tape.',
      edge: ['ww ≠ palindromes (wwᴿ). Palindromes are CFL; ww is CSL.',
             '{w#w | w ∈ Σ*} (with separator) is also CSL.',
             'Even-length palindromes {wwᴿ} ARE CFL — NPDA guesses the midpoint.'],
      related: ['Palindromes (CFL)', 'aⁿbⁿcⁿ (CSL)', 'LBA']
    });

  if (/prime/i.test(s))
    return mkR(1, 'aⁿ where n is prime', 'High', {
      why: '<b>Context-Sensitive (Type-1).</b> Primality requires trial division — LBA performs this in O(n) tape space. Not CFL: pumping fails (pumping a prime gives non-primes). Not regular: primes are infinite with irregular gaps (Myhill-Nerode gives infinite index).',
      formal: 'L = {aⁿ | n is prime} = {aa, aaa, aaaaa, aaaaaaa, ...}. LBA: for each d from 2 to √n, verify n is not divisible by d.',
      machine: 'LBA: trial division in O(n) space. For each divisor candidate d, mark off d-length blocks.',
      edge: ['Not CFL: pumping — if p is prime, aᵖ⁺ᵏ for k>0 can be non-prime.',
             'Not regular: primes have no periodic pattern (Myhill-Nerode index is infinite).',
             'IS decidable (LBA always terminates).'],
      related: ['CSL (Type-1)', 'LBA', 'aⁿ² (CSL)', 'Decidability']
    });

  // ── CFG productions ───────────────────────────────────────────
  if (/[→]|->/.test(s) && /[A-Z]/.test(s)) {
    const isRL = isRightLinear(s);
    if (isRL)
      return mkR(3, 'Right-Linear Grammar → Regular', 'High', {
        why: '<b>Regular (Type-3).</b> A right-linear grammar has productions A→aB or A→a — single terminal followed by at most one non-terminal, always at the right end. By Kleene\'s theorem, right-linear grammars generate exactly the regular languages.',
        formal: `Grammar: ${s}\nRight-linear: all productions A → aB | a | ε (A,B ∈ V, a ∈ Σ). Equivalent to DFA by direct construction.`,
        machine: 'DFA / NFA: states correspond to non-terminals, transitions correspond to productions. Convert in O(|G|).',
        edge: ['Right-linear ≡ left-linear ≡ DFA/NFA — all describe exactly REG.',
               'Adding ε-productions or multiple non-terminals on one RHS = still CFG if LHS is single NT.',
               'Productions with two non-terminals on RHS (A→BC) make it a proper CFG.'],
        related: ['Regular (Type-3)', 'DFA', "Kleene's Theorem"]
      });
    return mkR(2, 'Context-Free Grammar', 'High', {
      why: `<b>Context-Free (Type-2).</b> Every production has a single non-terminal on the left-hand side (A → γ). This is the standard CFG form. The language L(G) is the set of all terminal strings derivable from the start symbol.`,
      formal: `G = (V, Σ, R, S). Productions: ${s}\nAll rules A → γ with A ∈ V, γ ∈ (V∪Σ)*.`,
      machine: 'NPDA for general CFG. Membership via CYK algorithm: O(n³|G|). For deterministic grammars (LR/LL): O(n) DPDA.',
      edge: ['If any production has |LHS| > 1 symbols, it is CSL not CFG.',
             'Ambiguity of a CFG is undecidable.',
             'A right-linear CFG generates only regular languages — subcase of CFG.'],
      related: ['Regular grammar (REG ⊊ CFL)', 'CSL (superset)', 'CYK algorithm', 'NPDA']
    });
  }

  // ── Regex notation ────────────────────────────────────────────
  if (/[*+?|]/.test(s) && !/[ⁿᵐᵏᵖ]/.test(s) && !/[→]/.test(s)) {
    return mkR(3, `Regular Expression: ${s}`, 'High', {
      why: `<b>Regular (Type-3).</b> The expression uses only regular operators (*, +, ?, |, concatenation, character classes [...]). Every regular expression defines a regular language recognizable by a DFA. The three operations ∪, ·, * are sufficient to generate all regular languages (Kleene's theorem).`,
      formal: `L = L(${s}). Regular expression over its alphabet.\nNFA via Thompson's construction in O(|r|) states; DFA via subset construction.`,
      machine: `DFA (after NFA→DFA conversion). O(n) membership testing. Minimal DFA unique up to isomorphism (Myhill-Nerode).`,
      edge: [`No unbounded counting is possible with regex operators alone.`,
             'The Myhill-Nerode theorem gives the unique minimal DFA and an iff test for regularity.',
             'Use the pumping lemma to prove a language is NOT regular.'],
      related: ['DFA / NFA', "Kleene's Theorem", 'Myhill-Nerode Theorem', 'Pumping Lemma (REG)']
    });
  }

  // ── Mathematical superscript notation: the heart of the classifier ──
  const groups = parseExpGroups(s);
  if (groups.length >= 1) return classifyExpLang(s, groups);

  // ── Plain-English keyword fallback ────────────────────────────
  return classifyByKeywords(s);
}

/* ── Exponent-language classifier ────────────────────────────────
   This is where the real theory lives. Given parsed groups like
   [{base:'a',exp:'n'},{base:'b',exp:'m'},{base:'c',exp:'m'}]
   it computes the Chomsky type by analyzing exponent sharing.
   ─────────────────────────────────────────────────────────────── */
function classifyExpLang(s, groups) {
  // Build coverage map: exp-var → list of groups using it
  const byExp = {};
  for (const g of groups) {
    if (!byExp[g.exp]) byExp[g.exp] = [];
    byExp[g.exp].push(g);
  }

  const covCounts = Object.values(byExp).map(v => v.length);
  const maxCov = Math.max(...covCounts);           // max groups sharing one exp var
  const expVars = Object.keys(byExp);
  const label = prettyLang(groups);

  // ── All exponents independent (each used exactly once) ───────
  if (maxCov === 1) {
    const bases = groups.map(g => g.base).join('');
    const starForm = groups.map(g => g.base + '*').join('');
    return mkR(3, `L = ${label} (independent exponents → Regular)`, 'Definite', {
      why: `<b>Regular (Type-3).</b> In ${label} each exponent variable appears exactly once with no shared constraint between symbol groups. Since there is no equality relationship between any exponents, this is equivalent to ${starForm} — each symbol just appears zero or more times independently. A DFA scans each section sequentially with no memory needed.`,
      formal: `L = {${label} | ${expVars.map(e=>`${e} ≥ 0`).join(', ')}} = L(${starForm}).\nDFA: states track which section (${bases.split('').join('→')}) is currently being read. No stack needed.`,
      machine: `DFA with ${groups.length + 2} states (one per symbol section + start + dead). O(n) membership.`,
      edge: [`If any two exponents were constrained equal (e.g. ${groups[0].exp}=${groups[1]?.exp||'m'}), the language would jump to CFL.`,
             `No pumping-lemma argument is needed — the DFA construction is direct.`,
             `Myhill-Nerode index = ${groups.length + 1}.`],
      related: ['Regular (Type-3)', `${starForm} (equivalent regular language)`, 'DFA', 'Myhill-Nerode Theorem']
    });
  }

  // ── 3 or more groups share the same exponent variable → CSL ──
  if (maxCov >= 3) {
    // Find the dominant exponent (most shared)
    const [domExp, domList] = Object.entries(byExp).sort((a,b)=>b[1].length-a[1].length)[0];
    const domBases = domList.map(g=>g.base).join(', ');
    const domCount = domList.length;
    const countWord = ['three','four','five','six','seven','eight','nine'][domCount-3] || domCount+'';
    const freeList = groups.filter(g=>byExp[g.exp].length===1);
    const pumpStr = groups.map(g=>g.base+(g.exp===domExp?'ᵖ':supOf(g.exp))).join('');
    const intersectPairs = [];
    for (let i=0;i<domList.length-1;i++)
      intersectPairs.push(`{${domList[i].base}ⁿ${domList[i+1].base}ⁿ...}`);

    return mkR(1, `L = ${label} (${domCount}-way equal count → CSL)`, 'Definite', {
      why: `<b>Context-Sensitive (Type-1) — not CFL.</b> ${label} requires coordinating ${countWord} symbol groups (${domBases}) that must all have the same count (exponent ${domExp}). A pushdown automaton has a single stack and can only match <em>one pair</em> of groups at a time — it cannot simultaneously enforce equality across ${domCount} independent groups. An LBA sweeps the tape ${domCount > 3 ? 'repeatedly' : 'in passes'}, marking one symbol from each group per sweep.`,
      formal: `L = {${label} | ${domExp} ≥ 1${freeList.length?', '+freeList.map(g=>`${g.exp} ≥ 0`).join(', '):''}}\nNot CFL: CFL pumping — take ${pumpStr} (p from pumping lemma). Any split uvxyz with |vxy|≤p spans at most 2 of the ${domCount} groups. Pumping i≠1 disturbs only those groups → count inequality → not in L.`,
      machine: `Linear Bounded Automaton (LBA): scan tape in passes, marking one unread (${domBases}) tuple per pass. After all passes, all marked → accept. O(n) tape, O(n²) time.`,
      edge: [
        `${label} is the ${domCount}-group generalization of aⁿbⁿcⁿ, a canonical CSL.`,
        `CFL pumping proof: for w = ${pumpStr}, any |vxy|≤p split touches at most 2 of the ${domCount} symbol groups. Pumping changes count in ≤2 groups → unequal → w ∉ L.`,
        `Intersection view: L = ${groups.map((g,i)=>`L${i+1}`).join(' ∩ ')} where each Lᵢ is CFL. Intersection of ${domCount} CFLs can be CSL (CFLs are NOT closed under intersection).`,
        ...(freeList.length ? [`The free symbol${freeList.length>1?'s':''} ${freeList.map(g=>g.base+'*').join(', ')} do not affect the Chomsky type.`] : [])
      ],
      related: [
        'aⁿbⁿ (CFL — 2 groups)',
        `aⁿbⁿcⁿ (CSL — 3 groups)`,
        'Linear Bounded Automaton (LBA)',
        'CFL Pumping Lemma'
      ]
    });
  }

  // ── Exactly 2 groups share same exponent → CFL (or CSL if interleaved) ──
  if (maxCov === 2) {
    const [domExp, domList] = Object.entries(byExp).sort((a,b)=>b[1].length-a[1].length)[0];
    const paired = domList;
    const free = groups.filter(g => byExp[g.exp].length === 1);
    const [p1, p2] = paired;
    const freeDesc = free.length
      ? ` The ${free.length>1?'other symbols':'other symbol'} (${free.map(g=>g.base+'*').join(', ')}) ha${free.length>1?'ve':'s'} an independent exponent — appearing freely, like ${free.map(g=>g.base+'*').join('')}.`
      : '';

    // Check if the paired groups are interleaved by groups with different exponents
    const firstIdx = groups.indexOf(p1), lastIdx = groups.indexOf(p2);
    const between = groups.slice(Math.min(firstIdx,lastIdx)+1, Math.max(firstIdx,lastIdx));
    const isInterleaved = between.some(g => g.exp !== domExp);

    if (isInterleaved)
      return mkR(1, `L = ${label} (interleaved equal counts → CSL)`, 'High', {
        why: `<b>Context-Sensitive (Type-1).</b> Although only two groups (${p1.base} and ${p2.base}) share exponent ${domExp}, they are <em>interleaved</em> — other symbols appear between them. A stack works for adjacent matching (like ${p1.base}ⁿ${p2.base}ⁿ) but cannot reach across interleaved symbols to match both sides. The LBA sweeps across the full tape to match ${p1.base}/${p2.base} pairs by position.`,
        formal: `L = {${label} | ${domExp} ≥ 1}. The groups ${p1.base} and ${p2.base} for exponent ${domExp} are non-adjacent.\nNot CFL: NPDA cannot simultaneously track ${p1.base}-count and ${p2.base}-count with an interleaved alphabet between them.`,
        machine: `LBA: sweep tape repeatedly, marking matching ${p1.base}/${p2.base} pairs across the interleaved structure. O(n) tape.`,
        edge: [
          `If ${p1.base} and ${p2.base} were adjacent (${p1.base}ⁿ${p2.base}ⁿ), this would be CFL.`,
          'Interleaving two counting constraints is a hallmark of CSL vs CFL.',
          `Compare: aⁿbⁿ (CFL, adjacent) vs. aⁿbaⁿ (CSL, separated).`
        ],
        related: ['aⁿbⁿ (CFL)', 'Copy language ww (CSL)', 'aⁿbⁿcⁿ (CSL)', 'LBA']
      });

    // Adjacent paired match → CFL
    const isDCFL = firstIdx < lastIdx; // p1 comes before p2 in string order
    return mkR(2, `L = ${label}`, 'Definite', {
      why: `<b>Context-Free (Type-2) — not Regular.</b> ${label} requires counting equal numbers of ${p1.base}\'s and ${p2.base}\'s (both carry exponent ${domExp}).${freeDesc} A DFA has no memory for unbounded counts. An NPDA pushes one marker per ${p1.base}, then pops one per ${p2.base}, accepting when the stack is empty after consuming all input.`,
      formal: `L = {${label} | ${domExp} ≥ 0${free.map(v=>', '+v.exp+' ≥ 0').join('')}}\nCFG: S → ${p1.base}S${p2.base} | ε${free.length?' with free '+free.map(g=>g.base+'*').join(', ')+' around S':''}\nNot regular: pumping lemma — take ${p1.base}ᵖ${p2.base}ᵖ, pump the ${p1.base}-block → ${p1.base}^(p+k)${p2.base}^p ∉ L.`,
      machine: `${isDCFL?'DPDA':'NPDA'}: push ${p1.base.toUpperCase()} for each \'${p1.base}\', pop on each \'${p2.base}\', accept on empty stack.${free.length?' Free symbols ('+free.map(g=>g.base).join(', ')+') pass through without stack interaction.':''}`,
      edge: [
        `${label} is ${isDCFL?'a DCFL (deterministic PDA suffices)':'a non-deterministic CFL'}.`,
        `Proof not regular: pumping lemma on ${p1.base}ᵖ${p2.base}ᵖ — any pump of the prefix gives unequal counts.`,
        `Adding a third group with the same exponent ${domExp} (e.g. cⁿ) would make it CSL.`,
        ...(free.length ? [`Free exponents (${free.map(g=>g.base+'*').join(', ')}) do not affect Chomsky type — the equal-count pair dominates.`] : [])
      ],
      related: [
        `aⁿbⁿ (canonical CFL)`,
        `aⁿbⁿcⁿ (one more group → CSL)`,
        'NPDA (Pushdown Automaton)',
        'CFL Pumping Lemma'
      ]
    });
  }

  // Unreachable, but safe fallback
  return classifyByKeywords(s);
}

/* ── Right-linear check for CFG productions ─────────────────────  */
function isRightLinear(s) {
  const lines = s.split(/[\n,;]/).map(l=>l.trim()).filter(Boolean);
  for (const line of lines) {
    const m = line.match(/[A-Z]\s*(?:→|->)\s*(.*)/);
    if (!m) continue;
    const rhs = m[1].trim();
    // Right-linear: optionally one terminal followed by optionally one non-terminal
    if (!/^([a-z0-9ε]\s*[A-Z]?|[A-Z]|ε)$/.test(rhs)) return false;
  }
  return true;
}

/* ── English keyword fallback ────────────────────────────────────  */
function classifyByKeywords(s) {
  if (/\b(dfa|nfa|regex|finite\s*auto|regular)/i.test(s))
    return mkR(3, 'Regular Language (inferred)', 'Medium', {
      why: '<b>Regular (Type-3) — inferred from keywords.</b> The description refers to DFA/NFA/regex concepts. Provide a formal expression or mathematical notation for a definite classification.',
      formal: 'Exact definition unclear. Regular languages: L = L(r) for some regular expression r.',
      machine: 'DFA or NFA. O(n) membership.',
      edge: ['Provide a formal description for precise classification.'],
      related: ['Regular (Type-3)', 'DFA', 'NFA', "Kleene's Theorem"]
    });

  if (/\b(pda|pushdown|stack|cfg|context.?free|cfl)/i.test(s))
    return mkR(2, 'Context-Free Language (inferred)', 'Medium', {
      why: '<b>Context-Free (Type-2) — inferred from keywords.</b> The description refers to PDA/CFG/stack concepts.',
      formal: 'Exact definition unclear. CFLs: generated by grammars with productions A → γ (single LHS non-terminal).',
      machine: 'NPDA. CYK membership in O(n³).',
      edge: ['Intersection of two CFLs may not be CFL.', 'CFL is not closed under complement.'],
      related: ['Context-Free (Type-2)', 'NPDA', 'CYK Algorithm']
    });

  if (/\b(lba|linear.bounded|csl|context.?sensitive)/i.test(s))
    return mkR(1, 'Context-Sensitive Language (inferred)', 'Medium', {
      why: '<b>Context-Sensitive (Type-1) — inferred from keywords.</b> The description refers to LBA or CSL concepts.',
      formal: 'Exact definition unclear. CSLs: monotone grammars αAβ → αγβ, |LHS| ≤ |RHS|.',
      machine: 'Linear Bounded Automaton (LBA). PSPACE-complete membership.',
      edge: ['CSL is closed under complement (PSPACE = coPSPACE).'],
      related: ['Context-Sensitive (Type-1)', 'LBA', 'PSPACE']
    });

  // Generic fallback — describe what the user should try
  return mkR('unknown', 'Could not classify — see suggestions', 'Low', {
    why: `The input <code>${s}</code> did not match any recognized pattern. This classifier handles:<br><br>
      <b>Mathematical notation:</b> <code>aⁿbⁿ</code>, <code>aⁿbᵐcᵐ</code>, <code>aⁿbⁿcⁿdⁿ</code> (use the ⁿ and ᵐ keys)<br>
      <b>Production rules:</b> <code>S → aSb | ε</code><br>
      <b>Regular expressions:</b> <code>a*b+</code>, <code>(ab)*</code>, <code>[a-z][0-9]*</code><br>
      <b>English names:</b> <code>balanced parentheses</code>, <code>palindrome</code>, <code>ww</code>, <code>halting problem</code>, <code>primes</code>`,
    formal: 'Please describe the language using formal notation for an accurate result.',
    machine: 'Cannot determine the recognizer without a precise language definition.',
    edge: ['Use the virtual keyboard to insert superscripts (ⁿ, ᵐ) for mathematical notation.',
           'Load a quick example from the keyboard panel to see the expected format.'],
    related: ['Regular expressions (Type-3)', 'CFG productions (Type-2)', 'Superscript notation (aⁿbⁿ)']
  });
}

/* ── Render result card ────────────────────────────────────────── */
/* ── Why this language is NOT each of the other 3 types ─────────
   Keyed by identified type → each other type → { heading, reason } */
const WHY_NOT = {
  /* identified as TYPE-3 (Regular) */
  3: {
    2: {
      heading: 'Not Context-Free (Type-2)?',
      reason: 'Every regular language <em>is</em> context-free (REG ⊊ CFL), so the containment is trivially satisfied. However Type-2 is the <strong>minimum</strong> class for languages that <em>require</em> a stack. Since a finite automaton (DFA/NFA) with no stack already decides this language, it is strictly simpler than languages that genuinely need Type-2 power.'
    },
    1: {
      heading: 'Not Context-Sensitive (Type-1)?',
      reason: 'CSL (Type-1) is recognized by a Linear Bounded Automaton — an LBA with O(n) tape and multi-symbol coordination. This language needs only a DFA with a fixed number of states and zero auxiliary memory. Invoking an LBA would be enormous overkill; the language sits at the bottom of the hierarchy (Type-3 ⊊ CSL).'
    },
    0: {
      heading: 'Not Recursively Enumerable (Type-0)?',
      reason: 'Type-0 requires an unrestricted Turing Machine and may be undecidable. This language is <strong>fully decidable in O(n) time</strong> by a DFA — no semi-decidability, no infinite tape, no halting-problem-style complexity. It is the simplest possible infinite language class.'
    }
  },
  /* identified as TYPE-2 (Context-Free) */
  2: {
    3: {
      heading: 'Not Regular (Type-3)?',
      reason: 'A DFA has only <strong>finite memory</strong> (a fixed number of states) and cannot count unbounded quantities. This language requires tracking arbitrarily large balanced structure (e.g., matching equal symbol counts), which is impossible with finite states alone. The <strong>Regular Pumping Lemma</strong> fails: for any pumping length <em>p</em>, a sufficiently long string cannot be pumped while staying in the language.'
    },
    1: {
      heading: 'Not Context-Sensitive (Type-1)?',
      reason: 'CSL handles <em>multi-symbol coordination</em> — e.g., enforcing aⁿbⁿcⁿ across three groups simultaneously. This language needs only a single stack (NPDA) to match <strong>one pair of groups</strong>, which is exactly the CFL capability. Classifying it as CSL is correct by containment (CFL ⊊ CSL) but imprecise; Type-2 is the <em>tightest</em> class.'
    },
    0: {
      heading: 'Not Recursively Enumerable (Type-0)?',
      reason: 'Type-0 languages may be <strong>semi-decidable or entirely undecidable</strong>. This language is fully decidable — the CYK algorithm decides membership in O(n³) time. There is no halting-problem-style self-reference; a pushdown automaton always halts with a correct accept/reject answer.'
    }
  },
  /* identified as TYPE-1 (Context-Sensitive) */
  1: {
    3: {
      heading: 'Not Regular (Type-3)?',
      reason: 'A DFA can only remember a <strong>bounded constant</strong> — it cannot count arbitrarily large groups of symbols. This language requires coordinating multiple symbol groups simultaneously (e.g., aⁿbⁿcⁿ) or comparing non-adjacent halves (e.g., ww). The Regular Pumping Lemma breaks down for any choice of pumping length.'
    },
    2: {
      heading: 'Not Context-Free (Type-2)?',
      reason: 'A PDA has <strong>one stack</strong>, which lets it match exactly one pair of unbounded groups (like aⁿbⁿ). This language demands simultaneous coordination of <em>three or more groups</em>, or linear-bounded comparison across the full tape. The <strong>CFL Pumping Lemma</strong> shows any long string can be pumped to violate the multi-group constraint — no CFG can generate this language.'
    },
    0: {
      heading: 'Not Recursively Enumerable (Type-0)?',
      reason: 'Type-0 includes languages that are semi-decidable or undecidable (like the Halting Problem). This language is <strong>fully decidable</strong>: an LBA has polynomially many configurations bounded by input length, so it always terminates. Membership is in PSPACE — no unrestricted Turing Machine is needed.'
    }
  },
  /* identified as TYPE-0 (Recursively Enumerable) */
  0: {
    3: {
      heading: 'Not Regular (Type-3)?',
      reason: 'A DFA has a <strong>fixed finite number of states</strong> — it cannot simulate arbitrary Turing machines or encode self-referential computation. This language involves undecidable properties (e.g., the Halting Problem), which are infinitely beyond what any finite automaton can decide.'
    },
    2: {
      heading: 'Not Context-Free (Type-2)?',
      reason: 'Context-free languages are always <strong>fully decidable</strong> (CYK, O(n³)). This language is <em>not decidable</em> — no algorithm can always give a correct yes/no answer in finite time. A PDA\'s stack provides only linear auxiliary memory and cannot encode arbitrary TM computation or reason about diagonalization.'
    },
    1: {
      heading: 'Not Context-Sensitive (Type-1)?',
      reason: 'An LBA is restricted to <strong>O(n) tape</strong>, making it always-terminating (polynomial configurations). This language requires a <em>full unrestricted Turing Machine</em> with potentially infinite tape. The LBA\'s tape bound is far too limiting — it cannot simulate an arbitrary TM running on arbitrary input.'
    }
  }
};

function renderIdResult(result) {
  const meta = ID_TYPE_META[result.type] || ID_TYPE_META['unknown'];
  const card = document.getElementById('idResultCard');

  document.getElementById('idResultBadge').textContent = meta.short;
  document.getElementById('idResultBadge').className = `id-result-type-badge ${meta.bgcls}`;
  document.getElementById('idResultName').textContent = result.label;
  document.getElementById('idResultName').style.color = meta.color;
  document.getElementById('idResultMachine').textContent = meta.machine;
  document.getElementById('idConfidence').textContent = result.confidence + ' match';
  document.getElementById('idConfidence').className = `id-confidence-pill id-conf-${result.confidence.toLowerCase().split(' ')[0]}`;
  document.getElementById('idResultHeader').style.borderColor = meta.color + '44';
  document.getElementById('idResultHeader').style.background = meta.color + '12';

  const aiBadge = result.aiGenerated
    ? `<div class="id-ai-badge">AI · dynamically analyzed</div>`
    : '';

  /* Build "Why not the other 3 types?" rows */
  const otherMeta = {
    3: { icon: '⚙',  short: 'REG', label: 'TYPE-3 · REGULAR',           color: 'var(--green-bright)'  },
    2: { icon: '📚', short: 'CFL', label: 'TYPE-2 · CONTEXT-FREE',       color: 'var(--purple-bright)' },
    1: { icon: '📼', short: 'CSL', label: 'TYPE-1 · CONTEXT-SENSITIVE',  color: 'var(--teal-bright)'   },
    0: { icon: '♾',  short: 'RE',  label: 'TYPE-0 · RECURSIVELY ENUM.',  color: 'var(--amber-bright)'  }
  };
  const whyNotMap = WHY_NOT[result.type];
  const whyNotHTML = whyNotMap
    ? `<div class="id-whynot-section">
        <div class="id-whynot-heading">↳ Why not the other types?</div>
        <div class="id-whynot-list">
          ${[3, 2, 1, 0].filter(t => t !== result.type).map(t => {
            const om = otherMeta[t];
            const wn = whyNotMap[t];
            if (!wn) return '';
            return `<div class="id-whynot-row">
              <div class="id-whynot-badge" style="color:${om.color};border-color:${om.color}55;background:${om.color}15">
                <span class="id-whynot-icon">${om.icon}</span>
                <span>${om.short}</span>
              </div>
              <div class="id-whynot-content">
                <div class="id-whynot-label" style="color:${om.color}">${wn.heading}</div>
                <div class="id-whynot-reason">${wn.reason}</div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`
    : '';

  document.getElementById('idWhyBody').innerHTML = `
    <div class="id-why-block">
      <div class="id-why-verdict" style="background:${meta.color}1a;border-color:${meta.color}55">
        <span class="id-why-badge" style="color:${meta.color}">${meta.label}</span>
      </div>
      <div class="id-why-text">${result.data.why}</div>
      ${aiBadge}
    </div>
    ${whyNotHTML}`;

  document.getElementById('idFormalBody').innerHTML = `
    <div class="id-formal-block">
      <div class="id-formal-code">${result.data.formal.replace(/\n/g, '<br>')}</div>
      ${aiBadge}
    </div>`;

  document.getElementById('idMachineBody').innerHTML = `
    <div class="id-machine-block">
      <div class="id-machine-header" style="color:${meta.color}">
        <span class="id-machine-icon">${{ 3: '⚙', 2: '📚', 1: '📼', 0: '♾' }[result.type] || '?'}</span>
        ${meta.machine}
      </div>
      <div class="id-machine-desc">${result.data.machine.replace(/\n/g, '<br>')}</div>
    </div>`;

  const edges = result.data.edge;
  document.getElementById('idEdgeBody').innerHTML = `
    <div class="id-edge-list">
      ${Array.isArray(edges) ? edges.map((e, i) => `
        <div class="id-edge-item">
          <div class="id-edge-num" style="color:${meta.color}">${i + 1}</div>
          <div class="id-edge-text">${e}</div>
        </div>`).join('') : `<div class="id-edge-text">${edges}</div>`}
    </div>`;

  const related = result.data.related;
  document.getElementById('idRelatedBody').innerHTML = `
    <div class="id-related-grid">
      ${related.map(r => `<div class="id-related-chip" style="border-color:${meta.color}44;color:${meta.color}">${r}</div>`).join('')}
    </div>
    <div class="id-related-hint">Navigate to other pages in the tool to explore these topics in depth.</div>`;

  card.style.display = 'block';
  card.style.animation = 'none';
  card.offsetHeight;
  card.style.animation = 'idCardIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both';
  idShowTab('why', document.getElementById('idrtab-why'));

  // Animate edge items and related chips after brief delay
  setTimeout(() => {
    document.querySelectorAll('#idEdgeBody .id-edge-item').forEach((el, i) => {
      el.classList.add('id-edge-anim');
      el.style.animationDelay = (0.04 + i * 0.06) + 's';
    });
    document.querySelectorAll('#idRelatedBody .id-related-chip').forEach((el, i) => {
      el.classList.add('id-related-anim');
      el.style.animationDelay = (0.03 + i * 0.04) + 's';
    });
  }, 80);
}

/* ── Main identify function ────────────────────────────────────── */
function identifyLanguage() {
  const raw = idGetTextarea().value;
  if (!raw.trim()) return;

  const btn = document.getElementById('idClassifyBtn');
  const scanBar = document.getElementById('idScanBar');

  // Scan bar animation
  scanBar.classList.remove('scanning');
  void scanBar.offsetWidth;
  scanBar.classList.add('scanning');
  setTimeout(() => scanBar.classList.remove('scanning'), 800);

  // Button shimmer
  btn.classList.remove('btn-scanning');
  void btn.offsetWidth;
  btn.classList.add('btn-scanning');
  setTimeout(() => btn.classList.remove('btn-scanning'), 700);

  // Classify (fully local — no API needed)
  const result = classifyDynamic(raw);
  if (result) renderIdResult(result);
}

/* ── Tab switching ─────────────────────────────────────────────── */
function idShowTab(name, btn) {
  ['why', 'formal', 'machine', 'edge', 'related'].forEach(t => {
    document.getElementById('idtab-' + t).style.display = t === name ? '' : 'none';
    document.getElementById('idrtab-' + t).classList.toggle('active', t === name);
  });
}

/* ================================================================
   INIT — original section follows
   ================================================================ */

initVennInteractive();


/* ================================================================
   LAMP HERO — re-trigger animation on tab return
   ================================================================ */
(function () {
  const lampEls = [
    '.lamp-beam-left',
    '.lamp-beam-right',
    '.lamp-glowline',
    '.lamp-blob',
    '.lamp-content'
  ];
  function replayLamp() {
    lampEls.forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.style.animation = 'none';
      el.offsetHeight;
      el.style.animation = '';
    });
  }
  const _origShowPage = window.showPage;
  window.showPage = function (name, btn) {
    _origShowPage(name, btn);
    if (name === 'hierarchy') replayLamp();
  };
}());

/* ================================================================
   THEME TOGGLE — Dark / Light Mode
   ================================================================ */
(function () {
  /* Restore saved preference */
  const saved = localStorage.getItem('chomsky-theme');
  if (saved === 'light') applyLight();

  function applyLight() {
    document.documentElement.classList.add('light-mode');
    const lbl = document.getElementById('ttLabel');
    if (lbl) lbl.textContent = 'Dark';
  }
  function applyDark() {
    document.documentElement.classList.remove('light-mode');
    const lbl = document.getElementById('ttLabel');
    if (lbl) lbl.textContent = 'Light';
  }

  window.toggleTheme = function () {
    const isLight = document.documentElement.classList.contains('light-mode');
    if (isLight) { applyDark(); localStorage.setItem('chomsky-theme', 'dark'); }
    else          { applyLight(); localStorage.setItem('chomsky-theme', 'light'); }
    /* Brief flash on toggle button */
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.style.transform = 'scale(0.92) translateY(-1px)';
      setTimeout(() => { btn.style.transform = ''; }, 200);
    }
  };
}());

/* ================================================================
   VENN DIAGRAM — ENTRY & SELECTION ANIMATIONS
   ================================================================ */
(function () {
  let vennEntered = false;

  /* Trigger ring entry animation once per page load */
  function triggerVennEntry() {
    if (vennEntered) return;
    vennEntered = true;
    const svg = document.getElementById('vennSvg');
    if (!svg) return;
    svg.classList.add('venn-enter');
    /* Remove class after animation completes so idle pulses take over */
    setTimeout(() => svg.classList.remove('venn-enter'), 1100);
  }

  /* Hook into showPage to trigger animation when Hierarchy tab is opened */
  const _origShowPage2 = window.showPage;
  window.showPage = function (name, btn) {
    _origShowPage2(name, btn);
    if (name === 'hierarchy') {
      /* Small delay so page is visible before animation starts */
      setTimeout(triggerVennEntry, 80);
    }
  };

  /* Also trigger on first load (hierarchy is active by default) */
  setTimeout(triggerVennEntry, 120);

  /* Enhance selectVennType with pop animation */
  const _origSelect = window.selectVennType;
  window.selectVennType = function (i) {
    _origSelect(i);
    /* Pop animation on the selected area */
    const area = document.getElementById('varea-' + i);
    if (area) {
      area.classList.remove('venn-pop');
      /* Force reflow to restart animation */
      void area.offsetWidth;
      area.classList.add('venn-pop');
      setTimeout(() => area.classList.remove('venn-pop'), 500);
    }
    /* Reveal panel animation */
    const panel = document.getElementById('vennDetailPanel');
    if (panel) {
      panel.classList.remove('panel-reveal');
      void panel.offsetWidth;
      panel.classList.add('panel-reveal');
      setTimeout(() => panel.classList.remove('panel-reveal'), 350);
    }
  };
}());

/* ================================================================
   IDENTIFY PAGE — SCAN & REVEAL ANIMATIONS
   ================================================================ */
(function () {
  /* Enhanced tab switching with slide animation */
  const _origShowTab = window.idShowTab;
  window.idShowTab = function (name, btn) {
    _origShowTab(name, btn);
    /* Apply slide animation to visible panel */
    const panel = document.getElementById('idtab-' + name);
    if (panel) {
      panel.classList.remove('tab-slide');
      void panel.offsetWidth;
      panel.classList.add('tab-slide');
      setTimeout(() => panel.classList.remove('tab-slide'), 250);
    }
  };
}());


/* ================================================================
   HIERARCHY EXAMPLES — Tab switching
   ================================================================ */
function showHEx(type, exId, btn) {
  // Find the parent examples section
  const bodyIds = {
    0: ['halt', 'utm', 'pcp'],
    1: ['anbncn', 'ww', 'prime'],
    2: ['anbn', 'parens', 'pal'],
    3: ['abstar', 'evena', 'endab']
  };
  const ids = bodyIds[type] || [];
  ids.forEach(id => {
    const el = document.getElementById(`hex-${type}-${id}`);
    if (el) el.style.display = id === exId ? '' : 'none';
  });
  // Update tab active state
  if (btn) {
    const section = btn.closest('.h-examples-section');
    if (section) {
      section.querySelectorAll('.h-ex-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    }
  }
}

/* ================================================================
   STATE DIAGRAM ANIMATIONS
   ================================================================ */

/* Helper: set status text */
function setStatus(id, msg, cls) {
  const el = document.getElementById('anim-status-' + id);
  if (!el) return;
  el.textContent = msg;
  el.className = 'h-ex-anim-status' + (cls ? ' ' + cls : '');
}

/* Helper: flash a state element */
function flashState(el, duration) {
  if (!el) return;
  el.classList.add('sd-active');
  return new Promise(r => setTimeout(() => { el.classList.remove('sd-active'); r(); }, duration));
}

/* Helper: sleep */
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── TYPE-0: TM animation — step through TM states for halting problem ── */
async function animateTM(svgId) {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  const statusId = 'anim-status-' + svgId;
  const states = [
    { sel: '.sd-s0', label: 'q_init: loading ⟨M,w⟩ onto tape…' },
    { sel: '.sd-s1', label: 'q_sim: simulating M step by step…' },
    { sel: '.sd-s2', label: 'q_acc: M entered accept state → ACCEPT!' },
  ];
  setStatus(statusId, 'Starting simulation…');
  for (const s of states) {
    const el = svg.querySelector(s.sel);
    if (el) {
      el.classList.add('sd-active');
      setStatus(statusId, s.label, s.sel === '.sd-s2' ? 'anim-ok' : '');
      await sleep(900);
      el.classList.remove('sd-active');
      await sleep(150);
    }
  }
  setStatus(statusId, 'If M loops, U loops too — undecidable!', 'anim-fail');
}

/* ── TYPE-0: TM head animation (tape scan) ── */
async function animateTape(headId, cellId) {
  const head = document.getElementById(headId);
  const statusId = 'anim-status-sd-0-utm';
  if (!head) return;
  const xPositions = [120, 80, 160, 200, 240, 280, 200, 120];
  const labels = [
    'Reading separator ","',
    'Reading ⟨M⟩ encoding…',
    'Reading input w…',
    'Reading delimiter #…',
    'Entering simulation region…',
    'Writing simulation state…',
    'Verifying acceptance…',
    'Done — result determined!'
  ];
  setStatus(statusId, 'Scanning tape…');
  for (let i = 0; i < xPositions.length; i++) {
    head.setAttribute('transform', `translate(${xPositions[i] - 120}, 0)`);
    setStatus(statusId, labels[i]);
    await sleep(600);
  }
  head.setAttribute('transform', '');
  setStatus(statusId, 'M accepted w → L_u accepts ⟨M,w⟩', 'anim-ok');
}

/* ── TYPE-0: PCP animation ── */
async function animatePCP() {
  const statusId = 'anim-status-sd-0-pcp';
  const steps = [
    'Try sequence: tile 1 → top:"ab", bot:"a"',
    'Extend: tile 2 → top:"abb", bot:"aab"',
    'Extend: tile 3 → top:"abbca", bot:"aabca"',
    'Check: "abbca" ≠ "aabca" — try another…',
    'Try: tile 1,1,2 → top:"ababab"…',
    'Search continues nondeterministically…',
    'TM may loop if no solution exists — undecidable!'
  ];
  for (const s of steps) {
    setStatus(statusId, s, s.includes('undecidable') ? 'anim-fail' : '');
    await sleep(900);
  }
}

/* ── TYPE-1: LBA animation for aⁿbⁿcⁿ ── */
async function animateLBA(headId, cellId, symId) {
  const head = document.getElementById(headId);
  const statusId = 'anim-status-sd-1-anbncn';
  if (!head) return;
  const passes = [
    { x: 0,   label: 'Pass 1: mark a→A at pos 0', sym: 'A' },
    { x: 76,  label: 'Move right to find b…', sym: 'B' },
    { x: 152, label: 'Mark b→B, find c…', sym: 'C' },
    { x: 38,  label: 'Pass 2: mark a→A at pos 1', sym: 'A' },
    { x: 76,  label: 'Mark remaining b→B…', sym: 'B' },
    { x: 152, label: 'Mark c→C — all done!', sym: '✓' },
  ];
  setStatus(statusId, 'LBA starting — bounded tape: 6 cells');
  for (const p of passes) {
    head.setAttribute('transform', `translate(${p.x}, 0)`);
    const sym = document.getElementById(symId);
    if (sym) sym.textContent = p.sym;
    setStatus(statusId, p.label, p.sym === '✓' ? 'anim-ok' : '');
    await sleep(750);
  }
  head.setAttribute('transform', '');
  setStatus(statusId, 'All symbols marked ABC — ACCEPT!', 'anim-ok');
}

/* ── TYPE-1: WW animation ── */
async function animateWW() {
  const statusId = 'anim-status-sd-1-ww';
  const steps = [
    'Find midpoint: "abab" → mid between pos 1 and 2',
    'Read left[0]="a", jump to right[2]="a" — match ✓',
    'Read left[1]="b", jump to right[3]="b" — match ✓',
    'All positions matched — ACCEPT!'
  ];
  for (let i = 0; i < steps.length; i++) {
    setStatus(statusId, steps[i], i === 3 ? 'anim-ok' : '');
    await sleep(900);
  }
}

/* ── TYPE-1: Prime animation ── */
async function animatePrime() {
  const statusId = 'anim-status-sd-1-prime';
  const steps = [
    'n=5, try divisor d=2…',
    '5 ÷ 2 = 2, remainder 1 ≠ 0 → not divisible',
    'Try d=3… 5÷3 = 1, remainder 2 ≠ 0',
    'd=3 > √5 ≈ 2.24 → stop trial division',
    'No divisor found → 5 is PRIME → ACCEPT!'
  ];
  for (let i = 0; i < steps.length; i++) {
    setStatus(statusId, steps[i], i === 4 ? 'anim-ok' : '');
    await sleep(900);
  }
}

/* ── TYPE-2: PDA aⁿbⁿ stack animation ── */
async function animatePDA(variant) {
  const statusId = 'anim-status-sd-2-' + (variant === 'anbn' ? 'anbn' : variant);
  const stackSyms = ['stk0t-anbn', 'stk1t-anbn', 'stk2t-anbn', 'stk3t-anbn'];
  const stackCells = ['stk0-anbn', 'stk1-anbn', 'stk2-anbn', 'stk3-anbn'];

  const pushPop = [
    { action: 'push', sym: 'A', label: 'Read "a" → push A' },
    { action: 'push', sym: 'A', label: 'Read "a" → push A' },
    { action: 'push', sym: 'A', label: 'Read "a" → push A' },
    { action: 'pop',  sym: '',  label: 'Read "b" → pop A ✓' },
    { action: 'pop',  sym: '',  label: 'Read "b" → pop A ✓' },
    { action: 'pop',  sym: '',  label: 'Read "b" → pop A ✓' },
    { action: 'done', sym: '',  label: 'Stack empty → ACCEPT!' },
  ];

  let depth = 1; // Z0 is at index 0
  // Reset stack
  stackSyms.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.textContent = i === 0 ? 'Z₀' : ' ';
  });
  stackCells.forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove('sd-stack-active'); });

  setStatus(statusId, 'Stack initialized with Z₀');
  await sleep(600);

  for (const step of pushPop) {
    if (step.action === 'push' && depth < stackSyms.length) {
      const el = document.getElementById(stackSyms[depth]);
      const cell = document.getElementById(stackCells[depth]);
      if (el) el.textContent = step.sym;
      if (cell) cell.classList.add('sd-stack-active');
      depth++;
    } else if (step.action === 'pop' && depth > 1) {
      depth--;
      const el = document.getElementById(stackSyms[depth]);
      const cell = document.getElementById(stackCells[depth]);
      if (el) el.textContent = ' ';
      if (cell) cell.classList.remove('sd-stack-active');
    }
    setStatus(statusId, step.label, step.action === 'done' ? 'anim-ok' : '');
    await sleep(750);
  }
}

/* ── TYPE-2: Balanced parens bar chart animation ── */
async function animateParens() {
  const statusId = 'anim-status-sd-2-parens';
  const depths = [1, 2, 3, 2, 1, 0];
  const maxH = 60;
  const baseY = 90;
  const barIds = ['bar0p','bar1p','bar2p','bar3p','bar4p','bar5p'];
  const syms = ['(','(','(',')',')',')']; 
  for (let i = 0; i < depths.length; i++) {
    const h = Math.max(2, depths[i] * 20);
    const el = document.getElementById(barIds[i]);
    if (el) {
      el.setAttribute('height', h);
      el.setAttribute('y', baseY - h);
    }
    setStatus(statusId, `"${syms[i]}" → stack depth: ${depths[i]}${depths[i]===0?' → ACCEPT!':''}`,
      depths[i] === 0 ? 'anim-ok' : '');
    await sleep(650);
  }
}

/* ── TYPE-2: Palindrome NPDA animation ── */
async function animatePalindrome() {
  const statusId = 'anim-status-sd-2-pal';
  const steps = [
    'Read "a" → push A onto stack',
    'Read "b" → push B onto stack',
    'ε-transition: nondeterministically guess midpoint!',
    'Read "b" → pop B — match! ✓',
    'Read "a" → pop A — match! ✓',
    'Stack empty → ACCEPT! "abba" is a palindrome'
  ];
  for (let i = 0; i < steps.length; i++) {
    setStatus(statusId, steps[i], i === 5 ? 'anim-ok' : (i === 2 ? 'anim-fail' : ''));
    await sleep(850);
  }
}

/* ── TYPE-3: DFA trace animation ── */

const DFA_CONFIGS = {
  abstar: {
    states: {
      q0: { el: 'dfa-q0-ab', x: 120, y: 80 },
      q1: { el: 'dfa-q1-ab', x: 280, y: 80 },
      qerr: { el: 'dfa-qerr-ab', x: 200, y: 145 }
    },
    start: 'q0',
    accepts: ['q0'],
    trans: {
      'q0,a': 'q1', 'q0,b': 'qerr',
      'q1,a': 'qerr', 'q1,b': 'q0',
      'qerr,a': 'qerr', 'qerr,b': 'qerr'
    },
    dotId: 'trace-dot-abstar',
    statusId: 'anim-status-sd-3-abstar'
  },
  evena: {
    states: {
      q0: { el: 'dfa-q0-ea', x: 160, y: 80 },
      q1: { el: 'dfa-q1-ea', x: 340, y: 80 }
    },
    start: 'q0',
    accepts: ['q0'],
    trans: {
      'q0,a': 'q1', 'q0,b': 'q0',
      'q1,a': 'q0', 'q1,b': 'q1'
    },
    dotId: 'trace-dot-evena',
    statusId: 'anim-status-sd-3-evena'
  },
  endab: {
    states: {
      q0: { el: 'dfa-q0-eab', x: 100, y: 80 },
      q1: { el: 'dfa-q1-eab', x: 270, y: 80 },
      q2: { el: 'dfa-q2-eab', x: 440, y: 80 }
    },
    start: 'q0',
    accepts: ['q2'],
    trans: {
      'q0,a': 'q1', 'q0,b': 'q0',
      'q1,a': 'q1', 'q1,b': 'q2',
      'q2,a': 'q1', 'q2,b': 'q0'
    },
    dotId: 'trace-dot-endab',
    statusId: 'anim-status-sd-3-endab'
  }
};

let dfaAnimRunning = false;

async function animateDFA(variant, inputStr) {
  if (dfaAnimRunning) return;
  dfaAnimRunning = true;

  const cfg = DFA_CONFIGS[variant];
  if (!cfg) { dfaAnimRunning = false; return; }

  const dot = document.getElementById(cfg.dotId);
  const str = (inputStr || '').replace(/[^ab]/g,'').slice(0, 12);

  // Reset all states
  Object.values(cfg.states).forEach(s => {
    const el = document.getElementById(s.el);
    if (el) el.classList.remove('sd-active');
  });

  let cur = cfg.start;
  const curState = cfg.states[cur];
  if (dot) {
    dot.setAttribute('cx', curState.x);
    dot.setAttribute('cy', curState.y);
    dot.style.opacity = '1';
    dot.classList.add('anim-active');
  }
  const startEl = document.getElementById(curState.el);
  if (startEl) startEl.classList.add('sd-active');

  setStatus(cfg.statusId, `Start in ${cur} | input: "${str || 'ε'}"`);
  await sleep(600);

  for (let i = 0; i < str.length; i++) {
    const sym = str[i];
    const key = `${cur},${sym}`;
    const next = cfg.trans[key] || cur;
    const nextState = cfg.states[next];

    // Move dot
    if (dot && nextState) {
      dot.setAttribute('cx', nextState.x);
      dot.setAttribute('cy', nextState.y);
    }
    // Update active states
    Object.entries(cfg.states).forEach(([name, s]) => {
      const el = document.getElementById(s.el);
      if (el) { name === next ? el.classList.add('sd-active') : el.classList.remove('sd-active'); }
    });

    cur = next;
    const accepted = cfg.accepts.includes(cur);
    setStatus(cfg.statusId,
      `Read '${sym}' → ${cur}${i === str.length - 1 ? (accepted ? ' → ACCEPT ✓' : ' → REJECT ✗') : ''}`,
      i === str.length - 1 ? (accepted ? 'anim-ok' : 'anim-fail') : ''
    );
    await sleep(650);
  }

  // Pulse final state
  await sleep(300);
  if (dot) { dot.classList.remove('anim-active'); dot.style.opacity = '0'; }
  dfaAnimRunning = false;
}

