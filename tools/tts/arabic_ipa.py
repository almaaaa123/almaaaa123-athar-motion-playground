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
# "Qur-aan" is read "kwer-aan": Quran (and Dhuhr) go as IPA instead, see IPA_OVER_SPELL.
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
    'quran': 'kʊrˈɑːɑn',  # Alma's recording 2026-12-18: qu-RAA-an, a clear short u and a long aa (she picked B)
    'dhuhr': 'ðˈʊhʊɹ',  # Alma's recording 2026-12-18: DHU-hur, dh as in "this", English r (she picked A after hearing the reel)
    'niyyah': 'nˈijjɑh',
    'istighfar': 'ɪstɪɣfˈɑːr',  # Finger01 (2026-12-19): is-tigh-FAAR, Arabic gh (ɣ); check clips A/B/C sent to Alma, A until she picks
    'deen': 'dˈiːn',
    'kinesiologist': 'kɪnˌiːsiˈɑːləʤɪst',
    # researchers' names (Procrast01, 2026-12-18): check clip sent to Alma, version A until she picks
    'sirois': 'sɪɹwˈɑː',  # Fuschia Sirois: see-RWAH
    'pychyl': 'pˈɪtʃəl',  # Timothy Pychyl: PITCH-ul
}
_WORD = re.compile(r"\b(" + "|".join(re.escape(w) for w in sorted(IPA, key=len, reverse=True)) + r")\b", re.I)


def to_phonemes(text: str, phonemize, only=None) -> str:
    """Phonemise English with `phonemize(str) -> str`, swapping in IPA for words in the table
    (or only for the words in `only`)."""
    out, last = [], 0
    rx = _WORD if only is None else re.compile(r"\b(" + "|".join(re.escape(w) for w in only) + r")\b", re.I)
    for m in rx.finditer(text):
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


# Words with no English spelling that the voice says right: these go to the engine as IPA,
# even in reels that otherwise send phonetic spellings ("Dhuhur" reads "dyoo-her"; "Qur-aan" reads "kwer-aan").
IPA_OVER_SPELL = ('quran', 'dhuhr', 'sirois', 'pychyl', 'dhikr', 'istighfar')


def tts_phonemes(text: str, phonemize) -> str:
    """The reel setup: phonetic spellings for SPELL words, IPA for IPA_OVER_SPELL words, all as one phoneme string."""
    spelled = _SPELL_RE.sub(lambda m: m.group(1) if m.group(1).lower() in IPA_OVER_SPELL else SPELL[m.group(1).lower()], text)
    return to_phonemes(spelled, phonemize, only=IPA_OVER_SPELL)
