"""Shared pronunciations for Arabic/Islamic and medical words (Alma's versions; hers decide, newest wins).
Reel voice setup (2026-12-17): ibadah ee-BAA-duh, Ramadan Ramadaan, iftar iftaar, Athar A-thar.
Never change the script or on-screen spelling: only the text sent to the voice engine changes.
Rules for this voice (Kokoro): no plain `a` (reads "ay") -> use ɑ; no ʔ (reads "t");
stress mark before doubled consonants; split doubled w with a space; stress right before the vowel in clusters."""
import re

# Phonetic SPELLINGS sent as plain text (the reel voice setup, 2026-12-17). Used by reels whose script is voiced
# as one continuous generation. Two differ from the setup as written, because Kokoro misreads them:
#  "ee-BAA-duh" in capitals is spelled out letter by letter (B-A-A), so it goes lowercase;
#  "A-thar" is read "AY-thar", so it is "Aa-thar" (the open "ah" of Alma's A-thaar).
# "Qur-aan" is read "kwer-aan" (check before using it; "Koor-aan" is closer).
SPELL = {
    'ibadah': 'ee-baa-duh',
    'ramadan': 'Ramadaan',
    'iftar': 'iftaar',
    'athar': 'Aa-thar',
    'suhoor': 'su-hoor',
    'qada': 'qa-daa',
    'dua': 'du-aa',
    'quran': 'Qur-aan',
}
_SPELL_RE = re.compile(r"\b(" + "|".join(SPELL) + r")\b", re.I)


def respell(text: str) -> str:
    """Swap each Arabic word for its phonetic spelling; the on-screen text keeps the normal spelling."""
    return _SPELL_RE.sub(lambda m: SPELL[m.group(1).lower()], text)

IPA = {
    'allah': 'ɑˈllɑːh',
    'athar': 'ˈɑθɑr',  # A-thar
    'dhikr': 'ðˈikr',
    "du'a": 'duˈɑːɑ', 'dua': 'duˈɑːɑ',
    'ramadan': 'ɹˌɑmɑdˈɑːn',  # Ramadaan
    'iftar': 'ɪftˈɑːr',  # iftaar
    'shawwal': 'ʃɔː wˈɑːl',
    'ibadah': 'iːbˈɑːdə',  # ee-BAA-duh
    'suhoor': 'sʊˈhuːr',
    'quran': 'kʊrˈɑːn',
    'niyyah': 'nˈijjɑh',
    'deen': 'dˈiːn',
    'kinesiologist': 'kɪnˌiːsiˈɑːləʤɪst',
}
_WORD = re.compile(r"\b(" + "|".join(re.escape(w) for w in sorted(IPA, key=len, reverse=True)) + r")\b", re.I)


def to_phonemes(text: str, phonemize) -> str:
    """Phonemise English with `phonemize(str) -> str`, swapping in IPA for words in the table."""
    out, last = [], 0
    for m in _WORD.finditer(text):
        chunk = text[last:m.start()]
        if chunk.strip() and re.match(r"^\s*[,.!?;:]", chunk) and out:
            out[-1] += chunk.strip()[0]; chunk = chunk.strip()[1:]
        if chunk.strip():
            # a lone article right before a replaced word must be ɐ, not the letter "A"
            if re.search(r"(^|\s)a\s*$", chunk, re.I):
                chunk = re.sub(r"(^|\s)a\s*$", r"\1", chunk, flags=re.I)
                if chunk.strip():
                    out.append(phonemize(chunk).strip())
                out.append('ɐ')
            else:
                out.append(phonemize(chunk).strip())
        out.append(IPA[m.group(1).lower()])
        last = m.end()
    tail = text[last:]
    if tail.strip():
        p = phonemize(tail).strip()
        # keep punctuation attached to the previous word (",", ".")
        if out and re.match(r"^[,.!?;:]", p):
            out[-1] += p[0]; p = p[1:].strip()
        if p:
            out.append(p)
    return ' '.join(out)
