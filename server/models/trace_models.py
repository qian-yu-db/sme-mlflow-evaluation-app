"""Pydantic models for MLflow trace data."""

from datetime import datetime
from typing import List, Dict, Any, Optional, Literal
from pydantic import BaseModel, Field


class TraceStep(BaseModel):
    """Individual step within a trace."""
    step_id: str
    name: str
    step_type: str
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_ms: Optional[float] = None
    status: Literal["success", "warning", "error"] = "success"
    inputs: Dict[str, Any] = Field(default_factory=dict)
    outputs: Dict[str, Any] = Field(default_factory=dict)
    metadata: Dict[str, Any] = Field(default_factory=dict)
    error_message: Optional[str] = None


class TraceData(BaseModel):
    """Complete trace information for dashboard display."""
    trace_id: str
    experiment_id: str
    timestamp: datetime
    status: Literal["success", "warning", "error"] = "success"
    overall_score: Optional[float] = None
    latency_ms: Optional[float] = None
    total_tokens: Optional[int] = None
    cost_usd: Optional[float] = None
    steps: List[TraceStep] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)
    tags: Dict[str, str] = Field(default_factory=dict)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class PerformanceSummary(BaseModel):
    """Summary statistics for dashboard performance cards."""
    total_traces: int
    avg_score: Optional[float] = None
    failure_rate: float
    success_rate: float
    avg_latency_ms: Optional[float] = None
    time_range: str
    latest_10_indicator: bool = True
    total_cost_usd: Optional[float] = None
    total_tokens: Optional[int] = None


class TracesResponse(BaseModel):
    """Response model for traces API endpoint."""
    experiment_id: str
    summary: PerformanceSummary
    traces: List[TraceData]
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class TraceDetailResponse(BaseModel):
    """Response model for individual trace detail."""
    trace: TraceData
    related_traces: List[TraceData] = Field(default_factory=list)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }