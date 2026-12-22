import json
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple
from backend.app.core.logging import logger
from backend.app.schemas.gloss import GlossSequence, GlossToken


class ISLGrammarEngine:
    """
    Indian Sign Language (ISL) Linguistic Engine.
    Implements authentic ISL grammatical structures:
    1. Word Order: Time - Subject - Object - Verb (TSOV) / Topic - Comment
    2. Temporal markers fronting: (e.g. TOMORROW, TODAY)
    3. Interrogative postposing: Wh-words appear at sentence final position
    4. Negation markers postposing: Negations appear after verb at final position
    5. Dropping copulas, auxiliaries, and articles (is, am, are, to, the, a...)
    6. Non-manual feature annotation (eyebrows furrowed for WH-questions, raised for Yes/No)
    """

    DEFAULT_TEMPORAL = {
        "tomorrow": "TOMORROW",
        "today": "TODAY",
        "yesterday": "YESTERDAY",
        "now": "NOW",
        "morning": "MORNING",
        "night": "NIGHT",
        "later": "LATER",
        "soon": "SOON",
    }

    DEFAULT_WH_QUESTIONS = {
        "what": "WHAT",
        "where": "WHERE",
        "who": "WHO",
        "when": "WHEN",
        "why": "WHY",
        "how": "HOW",
    }

    DEFAULT_NEGATIONS = {
        "no": "NO",
        "not": "NO",
        "never": "NO",
        "dont": "NO",
        "don't": "NO",
        "cant": "NO",
        "can't": "NO",
        "cannot": "NO",
        "wont": "NO",
        "won't": "NO",
    }

    DEFAULT_OMISSIONS = {
        "is", "am", "are", "was", "were", "be", "been", "being",
        "the", "a", "an", "to", "of", "in", "at", "by", "for",
        "do", "does", "did", "please", "some"
    }

    DEFAULT_PRONOUNS = {
        "i": "I",
        "me": "I",
        "my": "I",
        "myself": "I",
        "you": "YOU",
        "your": "YOU",
        "yourself": "YOU",
        "he": "HE",
        "she": "SHE",
        "it": "IT",
        "we": "WE",
        "us": "WE",
        "they": "THEY",
        "them": "THEY",
    }

    DEFAULT_LEMMAS = {
        "water": "WATER",
        "drink": "WATER",
        "drinking": "WATER",
        "thirsty": "WATER",
        "food": "FOOD",
        "eat": "FOOD",
        "eating": "FOOD",
        "dinner": "FOOD",
        "lunch": "FOOD",
        "need": "NEED",
        "want": "NEED",
        "require": "NEED",
        "help": "HELP",
        "helping": "HELP",
        "assist": "HELP",
        "college": "COLLEGE",
        "university": "COLLEGE",
        "school": "COLLEGE",
        "home": "HOME",
        "house": "HOME",
        "go": "GO",
        "going": "GO",
        "went": "GO",
        "leave": "GO",
        "come": "COME",
        "coming": "COME",
        "came": "COME",
        "hello": "HELLO",
        "hi": "HELLO",
        "hey": "HELLO",
        "thanks": "THANK_YOU",
        "thank": "THANK_YOU",
        "name": "NAME",
        "called": "NAME",
        "good": "GOOD",
        "well": "GOOD",
        "fine": "GOOD",
        "bad": "BAD",
        "yes": "YES",
        "tired": "TIRED",
        "hungry": "HUNGRY",
    }

    def __init__(self, rules_path: Optional[str] = "data/isl_grammar_rules.json"):
        self.rules_path = rules_path
        self.temporal_map = dict(self.DEFAULT_TEMPORAL)
        self.wh_map = dict(self.DEFAULT_WH_QUESTIONS)
        self.negation_map = dict(self.DEFAULT_NEGATIONS)
        self.omissions = set(self.DEFAULT_OMISSIONS)
        self.pronoun_map = dict(self.DEFAULT_PRONOUNS)
        self.lemma_map = dict(self.DEFAULT_LEMMAS)

        if rules_path and Path(rules_path).exists():
            try:
                with open(rules_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.pronoun_map.update(data.get("pronoun_map", {}))
                    self.lemma_map.update(data.get("vocabulary_lemmas", {}))
                logger.info(f"Loaded ISL grammar rules from {rules_path}")
            except Exception as e:
                logger.warning(f"Failed loading {rules_path}, using defaults: {e}")

    def clean_text(self, text: str) -> List[str]:
        # Remove punctuation except apostrophes inside words
        cleaned = re.sub(r"[^\w\s']", " ", text.lower())
        tokens = cleaned.split()
        return tokens

    def translate_to_isl(self, english_sentence: str) -> GlossSequence:
        tokens = self.clean_text(english_sentence)
        if not tokens:
            return GlossSequence(
                english=english_sentence,
                isl_gloss=[],
                tokens=[],
                word_order_rule="EMPTY",
                confidence=1.0,
            )

        time_tokens: List[str] = []
        subject_tokens: List[str] = []
        object_tokens: List[str] = []
        verb_tokens: List[str] = []
        negation_tokens: List[str] = []
        question_tokens: List[str] = []

        is_question = "?" in english_sentence or any(t in self.wh_map for t in tokens)

        # Categorize tokens according to ISL semantic roles
        i = 0
        while i < len(tokens):
            w = tokens[i]

            # 1. Temporal adverbs
            if w in self.temporal_map:
                time_tokens.append(self.temporal_map[w])
            # 2. Negations
            elif w in self.negation_map:
                negation_tokens.append(self.negation_map[w])
            # 3. Interrogatives
            elif w in self.wh_map:
                question_tokens.append(self.wh_map[w])
            # 4. Pronouns / Subjects
            elif w in self.pronoun_map:
                subject_tokens.append(self.pronoun_map[w])
            # 5. Omissions (copulas, articles, prepositions)
            elif w in self.omissions:
                pass
            # 6. Content words (Verbs vs Objects)
            else:
                lemma = self.lemma_map.get(w, w.upper())
                # Classify common actions as verbs
                if lemma in {"GO", "COME", "NEED", "HELP", "EAT", "DRINK"}:
                    verb_tokens.append(lemma)
                else:
                    object_tokens.append(lemma)
            i += 1

        # ISL Word Order synthesis:
        # Time -> Subject -> Object -> Verb -> Negation -> Question
        ordered_gloss: List[str] = []
        ordered_gloss.extend(time_tokens)
        ordered_gloss.extend(subject_tokens)
        ordered_gloss.extend(object_tokens)
        ordered_gloss.extend(verb_tokens)
        ordered_gloss.extend(negation_tokens)
        ordered_gloss.extend(question_tokens)

        # Deduplicate immediate identical tokens while preserving distinct signs
        deduped: List[str] = []
        for g in ordered_gloss:
            if not deduped or deduped[-1] != g:
                deduped.append(g)

        # Determine non-manual feature (eyebrows/head)
        nmf = None
        if question_tokens:
            nmf = "eyebrows_furrowed" # WH-question
        elif is_question:
            nmf = "eyebrows_raised" # Yes/No question
        elif negation_tokens:
            nmf = "head_shake"

        # Build structured tokens
        structured_tokens: List[GlossToken] = []
        for g in deduped:
            structured_tokens.append(
                GlossToken(
                    token=g,
                    sign_id=f"isl_{g.lower()}",
                    confidence=0.94,
                    duration=1.1,
                    non_manual_feature=nmf,
                )
            )

        return GlossSequence(
            english=english_sentence,
            isl_gloss=deduped,
            tokens=structured_tokens,
            word_order_rule="TIME-SUBJECT-OBJECT-VERB (TSOV)",
            confidence=0.92,
        )
