import pytest
from backend.app.services.isl_grammar import ISLGrammarEngine
from backend.app.services.translation_service import translation_service


@pytest.fixture
def grammar_engine():
    return ISLGrammarEngine("data/isl_grammar_rules.json")


def test_tsov_word_order_tomorrow_college(grammar_engine):
    """
    English: 'I am going to college tomorrow.'
    ISL: TOMORROW I COLLEGE GO (TSOV: Time, Subject, Object, Verb)
    """
    res = grammar_engine.translate_to_isl("I am going to college tomorrow.")
    assert "TOMORROW" in res.isl_gloss
    assert res.isl_gloss[0] == "TOMORROW" # Time first
    assert "GO" in res.isl_gloss
    assert "COLLEGE" in res.isl_gloss
    assert "am" not in [g.lower() for g in res.isl_gloss] # Copula omitted


def test_interrogative_wh_question_at_end(grammar_engine):
    """
    English: 'What is your name?'
    ISL: YOUR NAME WHAT (Wh-question at end, eyebrows furrowed non-manual feature)
    """
    res = grammar_engine.translate_to_isl("What is your name?")
    assert "WHAT" in res.isl_gloss
    assert res.isl_gloss[-1] == "WHAT" # Wh-question postposed to end
    assert "NAME" in res.isl_gloss
    assert res.tokens[0].non_manual_feature == "eyebrows_furrowed"


def test_need_water(grammar_engine):
    """
    English: 'I need some water.'
    ISL: I WATER NEED (SOV)
    """
    res = grammar_engine.translate_to_isl("I need some water.")
    assert "I" in res.isl_gloss
    assert "WATER" in res.isl_gloss
    assert "NEED" in res.isl_gloss


@pytest.mark.asyncio
async def test_translation_service_e2e():
    res = await translation_service.translate("I need some water.")
    assert res.english_text == "I need some water."
    assert "WATER" in res.gloss_tokens
    assert res.confidence >= 0.70
    assert res.latency_ms > 0
