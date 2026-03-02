from __future__ import annotations
import json
from typing import List

from openai import AzureOpenAI

SYSTEM_PROMPT = """You are an expert document analyst. Analyze the provided PDF page content and extract a hierarchical outline.

Return ONLY a valid JSON object with this exact structure:
{
  "nodes": [
    {
      "id": "1",
      "title": "Chapter Title",
      "level": "chapter",
      "pageStart": 1,
      "pageEnd": 10,
      "summary": "One sentence describing this section.",
      "children": [
        {
          "id": "1.1",
          "title": "Section Title",
          "level": "section",
          "pageStart": 1,
          "pageEnd": 5,
          "summary": "One sentence describing this section.",
          "children": [
            {
              "id": "1.1.1",
              "title": "Subsection Title",
              "level": "subsection",
              "pageStart": 1,
              "pageEnd": 3,
              "summary": "One sentence describing this subsection.",
              "children": []
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- level must be exactly "chapter", "section", or "subsection"
- pageStart and pageEnd are 1-based page numbers
- pageEnd must be >= pageStart
- summary must be a single sentence
- children is an array (may be empty)
- id uses dot notation: "1", "1.1", "1.1.1"
- Infer structure from headings, titles, numbering patterns in the text
- If the document has no clear chapters, use "section" as the top level
- Return ONLY the JSON object, no markdown fences, no extra text
"""


def build_user_prompt(pages: List[dict]) -> str:
    lines = []
    for page in pages:
        lines.append(f"[Page {page['pageNumber']}]")
        if page["text"]:
            lines.append(page["text"])
        else:
            lines.append("(empty page)")
        lines.append("")
    return "\n".join(lines)


def generate_outline(pages: List[dict], settings: dict) -> List[dict]:
    """Call Azure OpenAI and parse the returned JSON outline."""
    client = AzureOpenAI(
        azure_endpoint=settings["azure_endpoint"],
        api_key=settings["azure_api_key"],
        api_version=settings["azure_api_version"],
    )

    user_prompt = build_user_prompt(pages)

    response = client.chat.completions.create(
        model=settings["azure_deployment"],
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
        max_tokens=4096,
    )

    raw = response.choices[0].message.content.strip()

    # Parse and validate
    data = json.loads(raw)
    nodes = data.get("nodes", [])
    if not isinstance(nodes, list):
        raise ValueError("LLM response missing 'nodes' array")
    return nodes
