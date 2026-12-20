from pydantic import BaseModel, Field
from langchain_groq import ChatGroq

from app.config import (
    LLM_API_KEY,
    LLM_MODEL,
)

from app.models.question import MCQQuestion
from app.prompts.mcq_prompt import MCQ_SYSTEM_PROMPT
from app.validators.mcq_validator import validate_mcq


class MCQBatch(BaseModel):
    questions: list[MCQQuestion]


class MCQVerificationItem(BaseModel):
    correct_index: int = Field(
        description="Zero-based index (0-3) of the single best option, or -1 if none/multiple are correct"
    )
    correct_option_count: int = Field(
        description="Exact number of options (0-4) that are technically correct"
    )


class MCQBatchVerification(BaseModel):
    results: list[MCQVerificationItem]


def _parse_structured_response(response, model_cls):
    import json

    parsed = response.get("parsed") if isinstance(response, dict) else None
    if parsed is not None:
        return parsed
    raw_msg = response.get("raw") if isinstance(response, dict) else response
    raw_text = raw_msg.content if hasattr(raw_msg, "content") else str(raw_msg)
    data = json.loads(raw_text)
    if isinstance(data, dict) and "properties" in data and isinstance(data["properties"], dict):
        data = data["properties"]
    return model_cls.model_validate(data)


def _verify_mcq_independently(question: MCQQuestion) -> bool:
    """Second-pass independent LLM check: solves the MCQ without seeing the stored answer."""
    llm = ChatGroq(
        model=LLM_MODEL,
        api_key=LLM_API_KEY,
        temperature=0.0,
        max_tokens=400,
    )
    structured_llm = llm.with_structured_output(
        MCQVerificationItem,
        method="json_schema",
        include_raw=True,
    )
    options_text = "\n".join(
        f"{idx}: {opt}" for idx, opt in enumerate(question.options)
    )
    prompt = f"""Solve this multiple-choice question independently. Do not guess.
Count how many options are technically correct (0 to 4). If exactly 1 option is correct, return its zero-based index (0-3); otherwise return -1.

Question:
{question.question}

Options:
{options_text}
"""
    try:
        response = structured_llm.invoke(prompt)
        res = _parse_structured_response(response, MCQVerificationItem)
        return (
            res.correct_option_count == 1
            and res.correct_index == question.correct_answer
        )
    except Exception as err:
        print(f"MCQ verification pass error: {err}")
        return False


def _verify_mcq_batch_independently(questions: list[MCQQuestion]) -> list[bool]:
    """Second-pass independent LLM check for a batch of MCQs in a single call."""
    if not questions:
        return []
    llm = ChatGroq(
        model=LLM_MODEL,
        api_key=LLM_API_KEY,
        temperature=0.0,
        max_tokens=min(2500, 300 * len(questions)),
    )
    structured_llm = llm.with_structured_output(
        MCQBatchVerification,
        method="json_schema",
        include_raw=True,
    )
    items_text = "\n\n".join(
        f"Question {i + 1}:\n{q.question}\nOptions:\n"
        + "\n".join(f"  {idx}: {opt}" for idx, opt in enumerate(q.options))
        for i, q in enumerate(questions)
    )
    prompt = f"""Solve each multiple-choice question independently.
For each question in order, count how many options are technically correct (0 to 4).
If exactly 1 option is correct, set correct_index to its zero-based index (0-3); otherwise set correct_index to -1.

{items_text}
"""
    try:
        response = structured_llm.invoke(prompt)
        res = _parse_structured_response(response, MCQBatchVerification)
        if len(res.results) != len(questions):
            return [False] * len(questions)
        return [
            item.correct_option_count == 1
            and item.correct_index == q.correct_answer
            for item, q in zip(res.results, questions)
        ]
    except Exception as err:
        print(f"MCQ batch verification error: {err}")
        return [False] * len(questions)


def create_llm():
    return ChatGroq(
        model=LLM_MODEL,
        api_key=LLM_API_KEY,
        temperature=0.4,
        max_tokens=800,
    )


def generate_mcq_batch(
    role: str,
    difficulty: str,
    topic: str,
    count: int = 5,
) -> list[MCQQuestion]:
    """Generate multiple MCQs in a single LLM call and verify answers independently."""
    llm = ChatGroq(
        model=LLM_MODEL,
        api_key=LLM_API_KEY,
        temperature=0.4,
        max_tokens=min(4000, 600 * count),
    )
    structured_llm = llm.with_structured_output(MCQBatch)

    verified_questions: list[MCQQuestion] = []
    max_rounds = 2

    for round_idx in range(max_rounds):
        needed = count - len(verified_questions)
        if needed <= 0:
            break

        prompt = f"""
{MCQ_SYSTEM_PROMPT}

Generate exactly {needed} distinct MCQs using these requirements:
Role: {role}
Difficulty: {difficulty}
Topic: {topic}

Ensure every question has exactly 4 unique options and exactly 1 unambiguously correct answer.
Return all {needed} questions in the `questions` list.
"""
        result = structured_llm.invoke(prompt)
        candidates = [
            q for q in result.questions if validate_mcq(q)[0]
        ]
        if not candidates:
            continue

        verdicts = _verify_mcq_batch_independently(candidates)
        for q, passed in zip(candidates, verdicts):
            if passed and len(verified_questions) < count:
                verified_questions.append(q)

    return verified_questions[:count]


def generate_mcq(
    role: str,
    difficulty: str,
    topic: str,
):
    llm = create_llm()

    structured_llm = llm.with_structured_output(MCQQuestion)

    prompt = f"""
{MCQ_SYSTEM_PROMPT}

Generate exactly one MCQ using these requirements:

Role: {role}
Difficulty: {difficulty}
Topic: {topic}

Make the question appropriate for a technical recruitment mock test.

Requirements:
- Generate exactly 4 options.
- Only one option must be correct.
- correct_answer must be the zero-based index of the correct option.
- Do not generate duplicate options.
- Provide a clear explanation.
"""

    max_attempts = 3

    for attempt in range(max_attempts):
        result = structured_llm.invoke(prompt)

        is_valid, error_message = validate_mcq(result)

        if is_valid and _verify_mcq_independently(result):
            return result

        if is_valid:
            error_message = (
                "Independent verification failed: either multiple options or no option matched the stored correct_answer."
            )

        print(
            f"MCQ validation failed "
            f"(attempt {attempt + 1}/{max_attempts}): "
            f"{error_message}"
        )

        prompt = f"""
{MCQ_SYSTEM_PROMPT}

Generate a new MCQ.

Role: {role}
Difficulty: {difficulty}
Topic: {topic}

The previous generated question failed validation.

Validation error:
{error_message}

Generate a completely new question.

Requirements:
- Exactly 4 unique options.
- Only one correct answer.
- correct_answer must be a zero-based index from 0 to 3.
- Provide a clear explanation.
"""

    raise ValueError(
        "Failed to generate a valid MCQ after 3 attempts."
    )