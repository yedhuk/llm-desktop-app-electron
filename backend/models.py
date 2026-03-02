from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel


class TreeNode(BaseModel):
    id: str
    title: str
    level: Literal["chapter", "section", "subsection"]
    pageStart: int
    pageEnd: int
    summary: str
    children: List[TreeNode] = []


class OutlineResponse(BaseModel):
    filename: str
    totalPages: int
    processingTimeMs: int
    nodes: List[TreeNode]


class SettingsPayload(BaseModel):
    azure_endpoint: Optional[str] = None
    azure_api_key: Optional[str] = None
    azure_deployment: Optional[str] = None
    azure_api_version: Optional[str] = None


class SettingsResponse(BaseModel):
    azure_endpoint: str
    azure_api_key_masked: str
    azure_deployment: str
    azure_api_version: str
