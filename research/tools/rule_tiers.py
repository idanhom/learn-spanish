#!/usr/bin/env python3
"""Rule triage for the learn-spanish research, and generators that use it.

Every design rule in research/notes gets one tier:
  gate      checked by the skill's content validator (a failing unit does not ship)
  engine    implemented and unit-tested in the app engine
  review    checked by the spanish-reviewer or pedagogy-reviewer pass
  later     deferred to a later release (v2 or v3), kept as a requirement
  dropped   not pursued, with the reason in research/00-synthesis.md
Rules not listed below default to "review".

Usage:
  rule_tiers.py index <notes_dir>      Markdown rule index for research/rule-index.md
  rule_tiers.py skill <notes_dir>      Markdown rule digest for the skill's references/pedagogy-rules.md
  rule_tiers.py json <notes_dir>       JSON {id: {tier, grade, text, note}}
  rule_tiers.py check <notes_dir>      exit 1 if a listed id does not exist
"""
import json
import re
import sys
from pathlib import Path

GATE = """
SYL-01 SYL-02 SYL-03 SYL-06 SYL-07 SYL-08 SYL-09 SYL-10 SYL-13 SYL-15 SYL-21 SYL-20
CON-01 CON-02 CON-07 CON-20 VOC-24 SPE-01 SPE-19 SPE-20 SPE-21 SPE-22 SPE-26
GRM-01 GRM-03 GRM-04 GRM-06 GRM-07 GRM-14 GRM-15 GRM-22 VOC-20 VOC-16 VOC-04 GAM-23
VOC-01 VOC-09 VOC-11 VOC-14 VOC-19 MTH-03 MTH-06 MTH-07 MTH-12 MTH-16 MTH-24 MEM-15 MEM-17 MEM-21
SLA-01 SLA-04 SLA-05 SLA-06 SLA-12 SLA-15 SLA-17 SLA-18 SPK-01 SPK-11 SPK-17 SPK-20 SLA-13
GAM-01 GAM-09 GAM-10 GAM-12 GAM-13 GAM-14 APP-05 ASM-09
MOT-04 MOT-05 MOT-13 APP-02 APP-20 MTH-26 GRM-27 ASM-20 ARC-01
VOI-01 VOI-02 VOI-03 VOI-04 VOI-05 VOI-07 VOI-10 VOI-16 VOI-17 VOI-18
DEN-02 DEN-03 DEN-04 DEN-05 DEN-07 DEN-08 DEN-09 DEN-12 DEN-13 DEN-15 DEN-16 DEN-18
""".split()

ENGINE = """
VOI-06 VOI-09 VOI-13 VOI-15 VOI-19 VOI-20 DEN-17 DEN-19
NEE-06
MEM-01 MEM-02 MEM-03 MEM-04 MEM-06 MEM-07 MEM-08 MEM-09 MEM-10 MEM-11 MEM-12 MEM-13 MEM-14 MEM-16
MEM-18 MEM-19 MEM-22 MEM-23 MEM-24 MEM-25 MEM-26 MEM-27 MEM-28 MEM-29
SLA-08 SLA-09 SLA-11 SLA-16 SLA-22 SLA-23 GRM-11 GRM-23 GRM-24 GRM-26 SPK-16 SPK-18 SPK-23 SPK-24
MTH-01 MTH-02 MTH-08 MTH-11 MTH-17 MTH-18 MTH-19 MTH-27
VOC-06 VOC-07 VOC-08 VOC-13 VOC-15 VOC-25
APP-01 APP-03 APP-07 APP-08 APP-09 APP-12 APP-13 APP-14 APP-16 APP-18 APP-19 APP-21
ARC-02 ARC-03 ARC-04 ARC-05 ARC-06 ARC-07 ARC-08 ARC-09 ARC-10 ARC-11 ARC-12 ARC-14 ARC-15 ARC-16
ARC-24 ARC-25 ARC-26 ARC-27 ARC-28 ARC-29 ARC-30
SPE-02 SPE-03 SPE-04 SPE-05 SPE-06 SPE-15 SPE-16 SPE-17 SPE-27 SPE-29
MOT-01 MOT-02 MOT-03 MOT-06 MOT-07 MOT-08 MOT-09 MOT-10 MOT-11 MOT-12 MOT-14 MOT-15 MOT-16 MOT-17
MOT-18 MOT-19 MOT-20 MOT-21 MOT-22 MOT-23 MOT-24 MOT-26 MOT-27 MOT-28
GAM-02 GAM-03 GAM-04 GAM-06 GAM-07 GAM-11 GAM-15 GAM-16 GAM-21 GAM-22
LIS-01 LIS-02 LIS-21 LIS-23 LIS-24 SYL-26
ASM-07 ASM-10 ASM-12 ASM-13 ASM-14 ASM-15 ASM-19 ASM-21 ASM-23 ASM-24 ASM-25 ASM-30
CON-04
""".split()

LATER = """
MEM-05 MEM-30 SPE-07 SPE-08 SPE-09 SPE-10 SPE-11 SPE-12 SPE-13 SPE-14 SPE-18 SPE-23 SPE-24 SPE-25 SPE-28
SPK-02 SPK-03 SPK-04 SPK-05 SPK-06 SPK-07 SPK-09 SPK-12 SPK-14 SPK-15 SPK-19 SPK-25 SPK-26 SPK-29 SPK-30
LIS-03 LIS-05 LIS-06 LIS-07 LIS-11 LIS-15 LIS-20 LIS-22 LIS-25 LIS-26
ARC-13 ARC-17 ARC-18 ARC-19 ARC-20 ARC-21 ARC-22 ARC-23
ASM-01 ASM-02 ASM-03 ASM-04 ASM-05 ASM-06 ASM-08 ASM-11 ASM-16 ASM-17 ASM-18 ASM-22 ASM-26 ASM-27 ASM-28 ASM-29
APP-10 APP-11 APP-15 GAM-24 MTH-21 MTH-25 MOT-29 MOT-30 SYL-22 SYL-24 SYL-27 SYL-28 SYL-29
CON-03 CON-18 CON-19 CON-21 CON-22 CON-25 APP-17 VOC-02 VOC-05
NEE-03
""".split()

DROPPED = {
    'GAM-18': 'Songs dropped from the core path: adult effects are short term and one study found no delayed benefit.',
    'GAM-19': 'Songs dropped, see GAM-18.',
    'LIS-04': 'Talker blocking dropped: the 2025 HVPT meta-analysis found no difference; talkers are mixed.',
    'GAM-17': 'Per-mechanic playtests replaced by one within-learner pilot comparison of game-taught and drill-taught items.',
    'CON-28': 'Replaced by decision S5: content is drafted by the agent running the skill; no pipeline step calls a hosted API.',
    'CON-05': 'Replaced by decision S28: CC BY and BY-SA content is credited on the Credits screen (CON-04), a linked page the licence allows; a Source detail under every item was noise for the learner.',
}

OVERRIDES = {
    'SLA-01': 'S18: language-focused learning may reach 40% of in-app minutes.',
    'MEM-22': 'S17: release new items while the 7-day forecast stays at or below 40% of the daily goal (provisional).',
    'MEM-29': 'S14: accent slips are Good with a note, Hard only on form-recall cards of accent_critical items.',
    'VOC-04': 'S16: enforced against what is taught before or in the unit; shown to learners weighted by retrievability.',
    'VOC-23': 'S20: L0 episodes 80 to 200 tokens; A1 at least 250, aiming at 400.',
    'LIS-23': 'S13: captions on in practice, off in scored listening.',
    'CON-07': 'S12: plain outside-input links are allowed; nothing is fetched from another origin.',
    'CON-25': 'S6: native review is tracked and disclosed; it gates calling a release reviewed, not building it.',
    'APP-17': 'S6: as CON-25.',
    'LIS-03': 'S8: v1 uses the synthetic cast only and claims no HVPT effect.',
    'LIS-25': 'S8: as LIS-03; 3 voices per item from the synthetic pool.',
    'SPE-24': 'S8: distinctness audit pending.',
    'MEM-01': 'S15: the UI shows met, learning, known; known means recalled 7 or more days after introduction (ASM-07).',
    'APP-18': 'S15: a place-out pass marks items met, not known.',
    'SYL-22': 'Regional recognition units move to B1.',
    'GRM-06': 'Decision S26: explanations are 40 to 120 words (DEN-02) with 2 to 4 examples and an essence_en line.',
    'SYL-15': 'As GRM-06.',
    'SLA-04': 'Decision S26: the 150-word cap is tightened to 120 by DEN-02.',
    'VOI-04': 'Checked as a warning: hints that do not open with an offer or a question.',
    'VOI-10': 'Checked as a warning for common padding phrases; the reviewer judges the rest.',
    'DEN-05': 'Checked as a warning: Rawson et al. support including an example, not its position.',
    'DEN-18': 'Checked as a warning against a list of specialist words, not a 5,000-word frequency list.',
    'VOI-17': 'Implemented by the DEN-03 sentence checks.',
    'VOI-18': 'Implemented by the DEN-16 essence_en check.',
    'VOI-16': 'Implemented by the DEN-07 term-order check against content/terms.json.',
    'MTH-07': 'Counted over the first 300 words (chunks excluded); question words count as function words.',
    'NEE-04': 'A card word outside the slot of a listed, taught frame is a validator error (VOC-07); the cap of 2 card words per conversation is checked by the reviewer.',
    'NEE-05': 'S44 rests on this rule, which the verifier graded weak: carry-over was found after repeating the same content, so S44 stays to be confirmed.',
    'NEE-06': 'S43: errand conversations start without captions; "Show text" brings them back and the run is recorded as captioned.',
}

RULE_RE = re.compile(r'^\s*(?:\d+\.\s*)?\*\*([A-Z]{3}-\d{2})\*\*\s*(.*)$')
GRADE_RE = re.compile(r'^\((strong|moderate|weak|myth)[^)]*\)')


def tier_of(rule_id):
    if rule_id in DROPPED:
        return 'dropped'
    for name, ids in (('gate', GATE), ('engine', ENGINE), ('later', LATER)):
        if rule_id in ids:
            return name
    return 'review'


def load(notes_dir):
    rules = {}
    for p in sorted(Path(notes_dir).glob('[0-9][0-9]-*.md')):
        if p.name.endswith('.verify.md'):
            continue
        text = p.read_text(encoding='utf-8')
        section = text.split('\n## Design rules', 1)[1].split('\n## ', 1)[0]
        for line in section.splitlines():
            m = RULE_RE.match(line)
            if not m:
                continue
            body = m.group(2).strip()
            g = GRADE_RE.match(body)
            rules[m.group(1)] = {
                'note': p.stem,
                'grade': g.group(1) if g else 'unknown',
                'text': body,
                'tier': tier_of(m.group(1)),
            }
    return rules


def check(rules):
    listed = set(GATE) | set(ENGINE) | set(LATER) | set(DROPPED)
    dupes = [i for i in listed if sum(i in s for s in (set(GATE), set(ENGINE), set(LATER), set(DROPPED))) > 1]
    missing = sorted(listed - set(rules))
    for i in missing:
        print(f'unknown rule id in tiers: {i}')
    for i in sorted(dupes):
        print(f'rule id in more than one tier: {i}')
    return 1 if (missing or dupes) else 0


TIER_TITLES = [
    ('gate', 'Gates (content validator)'),
    ('engine', 'Engine behaviour (app tests)'),
    ('review', 'Reviewer checklist'),
    ('later', 'Later releases'),
    ('dropped', 'Dropped'),
]


def index(rules):
    out = ['# Rule index', '',
           'Generated by `research/tools/rule_tiers.py index`. Do not edit by hand.', '',
           f'Every design rule from the {len({r["note"] for r in rules.values()})} research notes, with its post-verification grade and its tier from [[00-synthesis#Rule triage|the rule triage]]. Rule text links to its note.', '']
    counts = {t: sum(r['tier'] == t for r in rules.values()) for t, _ in TIER_TITLES}
    out.append('| Tier | Rules |')
    out.append('|---|---|')
    for t, title in TIER_TITLES:
        out.append(f'| {title} | {counts[t]} |')
    out.append(f'| Total | {len(rules)} |')
    by_note = {}
    for rid, r in rules.items():
        by_note.setdefault(r['note'], []).append((rid, r))
    for note, items in by_note.items():
        out += ['', f'## {note}', '']
        out.append('| Rule | Tier | Grade | Rule text |')
        out.append('|---|---|---|---|')
        for rid, r in items:
            text = r['text'].replace('|', '\\|')
            out.append(f'| [[{note}#Design rules\\|{rid}]] | {r["tier"]} | {r["grade"]} | {text} |')
    return '\n'.join(out) + '\n'


def skill(rules):
    out = ['# Pedagogy rules', '',
           'Generated from the research notes in `~/code/learn-spanish/research/notes/` by `research/tools/rule_tiers.py skill`. Do not edit by hand: change the note or the triage and regenerate.', '',
           'Each rule has an ID, a grade after adversarial verification (strong, moderate, weak) and a tier:', '',
           '- **gate**: `scripts/validate_course.py` enforces it. A unit that breaks it does not ship.',
           '- **engine**: the app engine implements it and its tests cover it. Content authors rely on it.',
           '- **review**: the reviewer passes in `agents/` check it. It is a judgement call, so the reviewer names the rule ID in each finding.',
           '- **later**: required in a later release (v2 or v3). Do not build it in v1 unless the release plan says so.',
           '- **dropped**: not pursued. The reason is given.', '',
           'Grades matter when rules conflict: a stronger grade wins, and a tie goes to the rule that keeps more real speaking and listening. Thresholds in weak rules are anchors to tune with real learner data, not research values.', '']
    for t, title in TIER_TITLES:
        items = [(rid, r) for rid, r in sorted(rules.items()) if r['tier'] == t]
        out += [f'## {title}', '']
        for rid, r in items:
            reason = f' Dropped because: {DROPPED[rid]}' if rid in DROPPED else ''
            override = f' **Changed by the synthesis:** {OVERRIDES[rid]}' if rid in OVERRIDES else ''
            out.append(f'- **{rid}** {r["text"]}{reason}{override}')
        out.append('')
    return '\n'.join(out)


if __name__ == '__main__':
    argv = sys.argv[1:]
    out_path = None
    if '--out' in argv:
        i = argv.index('--out')
        out_path = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if len(argv) != 2 or argv[0] not in ('index', 'skill', 'json', 'check'):
        print(__doc__)
        sys.exit(3)
    rules = load(argv[1])
    if argv[0] == 'check':
        sys.exit(check(rules))
    text = {'index': index, 'skill': skill}.get(argv[0], lambda r: json.dumps(r, ensure_ascii=False, indent=1) + '\n')(rules)
    if out_path:
        Path(out_path).write_text(text, encoding='utf-8')
    else:
        print(text, end='')
