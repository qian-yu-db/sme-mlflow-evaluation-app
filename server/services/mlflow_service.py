"""MLflow integration service for trace data retrieval and processing."""

import os
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
import logging
from cachetools import TTLCache
import mlflow
from mlflow.entities import Trace

from ..models.trace_models import TraceData, TraceStep, PerformanceSummary, TracesResponse

logger = logging.getLogger(__name__)

# In-memory cache with 5-minute TTL
trace_cache = TTLCache(maxsize=100, ttl=300)  # 5 minutes


class MLflowService:
    """Service for interacting with MLflow tracking API."""
    
    def __init__(self):
        """Initialize MLflow service with Databricks configuration."""
        # Use existing Databricks configuration
        self.client = mlflow.tracking.MlflowClient()
        
    async def get_experiment_traces(self, experiment_id: str) -> TracesResponse:
        """
        Fetch and process traces for the given experiment ID.
        Returns latest 10 traces with performance summary.
        """
        cache_key = f"traces_{experiment_id}"
        
        # Check cache first
        if cache_key in trace_cache:
            logger.info(f"Returning cached traces for experiment {experiment_id}")
            return trace_cache[cache_key]
        
        try:
            logger.info(f"Fetching traces for experiment {experiment_id}")
            
            # Check if this is a development mode (mock data)
            if experiment_id == "demo" or experiment_id == "mock":
                return await self._get_mock_traces(experiment_id)
            
            # Fetch latest 10 traces using mlflow.search_traces
            try:
                traces = mlflow.search_traces(
                    experiment_ids=[experiment_id],
                    max_results=10,
                    order_by=["timestamp DESC"]
                )
            except Exception as mlflow_error:
                logger.error(f"MLflow search_traces failed: {str(mlflow_error)}")
                # Re-raise the error instead of falling back to mock data
                raise Exception(f"Failed to fetch traces from MLflow: {str(mlflow_error)}")
            
            # Process traces for dashboard
            processed_traces = []
            if traces is not None and len(traces) > 0:
                for trace in traces:
                    try:
                        processed_trace = await self._process_trace(trace)
                        processed_traces.append(processed_trace)
                    except Exception as e:
                        logger.warning(f"Error processing trace, skipping: {str(e)}")
                        continue
            
            # If no processed traces, return empty response
            if not processed_traces:
                logger.info(f"No traces found for experiment {experiment_id}, returning empty response")
                summary = PerformanceSummary(
                    total_traces=0,
                    failure_rate=0.0,
                    success_rate=0.0,
                    time_range="No traces available for this experiment",
                    latest_10_indicator=True
                )
                return TracesResponse(
                    experiment_id=experiment_id,
                    summary=summary,
                    traces=[]
                )
            
            # Calculate performance summary
            summary = self._calculate_performance_summary(processed_traces, experiment_id)
            
            # Create response
            response = TracesResponse(
                experiment_id=experiment_id,
                summary=summary,
                traces=processed_traces
            )
            
            # Cache the response
            trace_cache[cache_key] = response
            logger.info(f"Cached traces for experiment {experiment_id}")
            
            return response
            
        except Exception as e:
            logger.error(f"Error fetching traces for experiment {experiment_id}: {str(e)}")
            # Re-raise the error to let the API layer handle it properly
            raise e
    
    async def get_trace_detail(self, experiment_id: str, trace_id: str) -> Optional[TraceData]:
        """Get detailed information for a specific trace."""
        try:
            # First try to get from cache
            cache_key = f"traces_{experiment_id}"
            if cache_key in trace_cache:
                cached_response = trace_cache[cache_key]
                for trace in cached_response.traces:
                    if trace.trace_id == trace_id:
                        return trace
            
            # If not in cache, fetch individual trace
            trace = mlflow.get_trace(trace_id)
            if trace:
                return await self._process_trace(trace)
            
            return None
            
        except Exception as e:
            logger.error(f"Error fetching trace detail {trace_id}: {str(e)}")
            return None
    
    async def _process_trace(self, trace: Trace) -> TraceData:
        """Process raw MLflow trace into dashboard format."""
        try:
            # Extract basic trace information
            trace_data = TraceData(
                trace_id=trace.info.request_id,
                experiment_id=trace.info.experiment_id or "unknown",
                timestamp=datetime.fromtimestamp(trace.info.timestamp_ms / 1000),
                metadata=trace.data.to_dict() if trace.data else {}
            )
            
            # Process trace steps/spans
            steps = []
            if hasattr(trace, 'data') and trace.data and hasattr(trace.data, 'spans'):
                for span in trace.data.spans:
                    step = await self._process_trace_step(span)
                    steps.append(step)
            
            trace_data.steps = steps
            
            # Calculate derived metrics
            trace_data.latency_ms = self._calculate_trace_latency(steps)
            trace_data.overall_score = self._extract_overall_score(trace)
            trace_data.status = self._determine_trace_status(trace, steps)
            trace_data.total_tokens = self._extract_token_count(trace)
            trace_data.cost_usd = self._extract_cost(trace)
            
            return trace_data
            
        except Exception as e:
            logger.error(f"Error processing trace {trace.info.request_id}: {str(e)}")
            # Return minimal trace data on error
            return TraceData(
                trace_id=getattr(trace.info, 'request_id', 'unknown'),
                experiment_id=getattr(trace.info, 'experiment_id', 'unknown'),
                timestamp=datetime.fromtimestamp(getattr(trace.info, 'timestamp_ms', 0) / 1000),
                status="error"
            )
    
    async def _process_trace_step(self, span) -> TraceStep:
        """Process individual trace step/span."""
        try:
            start_time = datetime.fromtimestamp(span.start_time_ns / 1_000_000_000) if hasattr(span, 'start_time_ns') else datetime.now()
            end_time = datetime.fromtimestamp(span.end_time_ns / 1_000_000_000) if hasattr(span, 'end_time_ns') and span.end_time_ns else None
            
            duration_ms = None
            if end_time and start_time:
                duration_ms = (end_time - start_time).total_seconds() * 1000
            
            # Extract step information
            step = TraceStep(
                step_id=getattr(span, 'span_id', 'unknown'),
                name=getattr(span, 'name', 'Unknown Step'),
                step_type=getattr(span, 'span_type', 'unknown'),
                start_time=start_time,
                end_time=end_time,
                duration_ms=duration_ms,
                inputs=getattr(span, 'inputs', {}) if hasattr(span, 'inputs') else {},
                outputs=getattr(span, 'outputs', {}) if hasattr(span, 'outputs') else {},
                metadata=getattr(span, 'attributes', {}) if hasattr(span, 'attributes') else {}
            )
            
            # Determine step status
            if hasattr(span, 'status_code'):
                if span.status_code == 'ERROR':
                    step.status = "error"
                elif span.status_code == 'OK':
                    step.status = "success"
                else:
                    step.status = "warning"
            
            return step
            
        except Exception as e:
            logger.error(f"Error processing trace step: {str(e)}")
            return TraceStep(
                step_id="error",
                name="Error Processing Step",
                step_type="error",
                start_time=datetime.now(),
                status="error"
            )
    
    def _calculate_trace_latency(self, steps: List[TraceStep]) -> Optional[float]:
        """Calculate total trace latency from steps."""
        if not steps:
            return None
        
        try:
            # Find earliest start and latest end
            start_times = [step.start_time for step in steps if step.start_time]
            end_times = [step.end_time for step in steps if step.end_time]
            
            if start_times and end_times:
                earliest_start = min(start_times)
                latest_end = max(end_times)
                return (latest_end - earliest_start).total_seconds() * 1000
            
            return None
            
        except Exception:
            return None
    
    def _extract_overall_score(self, trace: Trace) -> Optional[float]:
        """Extract overall performance score from trace."""
        try:
            # Look for common score fields in trace data
            if hasattr(trace, 'data') and trace.data:
                data_dict = trace.data.to_dict()
                
                # Common score field names
                score_fields = ['score', 'overall_score', 'quality_score', 'performance_score']
                for field in score_fields:
                    if field in data_dict and isinstance(data_dict[field], (int, float)):
                        return float(data_dict[field])
            
            return None
            
        except Exception:
            return None
    
    def _determine_trace_status(self, trace: Trace, steps: List[TraceStep]) -> str:
        """Determine overall trace status based on steps and data."""
        try:
            # Check if any steps failed
            error_steps = [step for step in steps if step.status == "error"]
            if error_steps:
                return "error"
            
            # Check if any steps have warnings
            warning_steps = [step for step in steps if step.status == "warning"]
            if warning_steps:
                return "warning"
            
            # Check overall score if available
            score = self._extract_overall_score(trace)
            if score is not None:
                if score < 0.5:
                    return "error"
                elif score < 0.8:
                    return "warning"
            
            return "success"
            
        except Exception:
            return "warning"
    
    def _extract_token_count(self, trace: Trace) -> Optional[int]:
        """Extract token usage from trace."""
        try:
            if hasattr(trace, 'data') and trace.data:
                data_dict = trace.data.to_dict()
                
                # Common token field names
                token_fields = ['tokens', 'total_tokens', 'token_count', 'usage_tokens']
                for field in token_fields:
                    if field in data_dict and isinstance(data_dict[field], int):
                        return data_dict[field]
            
            return None
            
        except Exception:
            return None
    
    def _extract_cost(self, trace: Trace) -> Optional[float]:
        """Extract cost information from trace."""
        try:
            if hasattr(trace, 'data') and trace.data:
                data_dict = trace.data.to_dict()
                
                # Common cost field names
                cost_fields = ['cost', 'cost_usd', 'total_cost', 'price']
                for field in cost_fields:
                    if field in data_dict and isinstance(data_dict[field], (int, float)):
                        return float(data_dict[field])
            
            return None
            
        except Exception:
            return None
    
    def _calculate_performance_summary(self, traces: List[TraceData], experiment_id: str) -> PerformanceSummary:
        """Calculate performance summary statistics."""
        try:
            total_traces = len(traces)
            if total_traces == 0:
                return PerformanceSummary(
                    total_traces=0,
                    failure_rate=0.0,
                    success_rate=0.0,
                    time_range="No data available",
                    latest_10_indicator=True
                )
            
            # Calculate status distribution
            success_count = len([t for t in traces if t.status == "success"])
            error_count = len([t for t in traces if t.status == "error"])
            
            success_rate = success_count / total_traces
            failure_rate = error_count / total_traces
            
            # Calculate average score
            scores = [t.overall_score for t in traces if t.overall_score is not None]
            avg_score = sum(scores) / len(scores) if scores else None
            
            # Calculate average latency
            latencies = [t.latency_ms for t in traces if t.latency_ms is not None]
            avg_latency = sum(latencies) / len(latencies) if latencies else None
            
            # Calculate total cost and tokens
            costs = [t.cost_usd for t in traces if t.cost_usd is not None]
            total_cost = sum(costs) if costs else None
            
            tokens = [t.total_tokens for t in traces if t.total_tokens is not None]
            total_tokens = sum(tokens) if tokens else None
            
            # Determine time range
            timestamps = [t.timestamp for t in traces]
            if timestamps:
                earliest = min(timestamps)
                latest = max(timestamps)
                time_range = f"{earliest.strftime('%Y-%m-%d %H:%M')} - {latest.strftime('%Y-%m-%d %H:%M')}"
            else:
                time_range = "No data available"
            
            return PerformanceSummary(
                total_traces=total_traces,
                avg_score=avg_score,
                failure_rate=failure_rate,
                success_rate=success_rate,
                avg_latency_ms=avg_latency,
                time_range=time_range,
                latest_10_indicator=True,
                total_cost_usd=total_cost,
                total_tokens=total_tokens
            )
            
        except Exception as e:
            logger.error(f"Error calculating performance summary: {str(e)}")
            return PerformanceSummary(
                total_traces=len(traces),
                failure_rate=0.0,
                success_rate=0.0,
                time_range="Error calculating range",
                latest_10_indicator=True
            )
    
    async def _get_mock_traces(self, experiment_id: str, is_fallback: bool = False) -> TracesResponse:
        """Generate mock trace data for development and demo purposes."""
        import random
        from datetime import datetime, timedelta
        
        logger.info(f"Generating mock traces for experiment {experiment_id} (fallback: {is_fallback})")
        
        # Generate 10 mock traces with realistic data
        mock_traces = []
        base_time = datetime.now()
        
        for i in range(10):
            # Create realistic trace data
            trace_time = base_time - timedelta(minutes=i*5 + random.randint(0, 5))
            
            # Generate random performance data
            score = random.uniform(0.3, 0.98)
            latency = random.uniform(100, 2000)
            token_count = random.randint(50, 500)
            cost = random.uniform(0.001, 0.05)
            
            # Determine status based on score and latency
            if score < 0.5 or latency > 1500:
                status = "error"
            elif score < 0.75 or latency > 800:
                status = "warning"
            else:
                status = "success"
            
            # Create mock steps
            steps = []
            step_count = random.randint(2, 6)
            step_start = trace_time
            
            for j in range(step_count):
                step_duration = random.uniform(20, 300)
                step_end = step_start + timedelta(milliseconds=step_duration)
                
                step = TraceStep(
                    step_id=f"step_{i}_{j}",
                    name=f"Step {j+1}: {random.choice(['Input Processing', 'Model Inference', 'Output Generation', 'Validation', 'Post-processing'])}",
                    step_type=random.choice(["llm", "retrieval", "processing", "validation"]),
                    start_time=step_start,
                    end_time=step_end,
                    duration_ms=step_duration,
                    status="success" if status != "error" or j != step_count-1 else "error",
                    inputs={"input_text": f"Sample input for step {j+1}"},
                    outputs={"output": f"Sample output from step {j+1}"},
                    metadata={"model": "gpt-4", "temperature": 0.7}
                )
                
                steps.append(step)
                step_start = step_end
            
            # Create trace
            trace = TraceData(
                trace_id=f"trace_{experiment_id}_{i}",
                experiment_id=experiment_id,
                timestamp=trace_time,
                status=status,
                overall_score=round(score, 3),
                latency_ms=round(latency, 1),
                total_tokens=token_count,
                cost_usd=round(cost, 4),
                steps=steps,
                metadata={
                    "model": "gpt-4",
                    "temperature": 0.7,
                    "user_id": f"user_{random.randint(1, 10)}",
                    "session_id": f"session_{random.randint(100, 999)}"
                },
                tags={
                    "environment": "demo" if not is_fallback else "development",
                    "version": "1.0.0"
                }
            )
            
            mock_traces.append(trace)
        
        # Calculate summary from mock traces
        summary = self._calculate_performance_summary(mock_traces, experiment_id)
        summary.latest_10_indicator = True
        
        # Add demo indicator to time range if this is mock data
        if not is_fallback:
            summary.time_range = f"DEMO DATA - {summary.time_range}"
        else:
            summary.time_range = f"FALLBACK DATA - {summary.time_range}"
        
        response = TracesResponse(
            experiment_id=experiment_id,
            summary=summary,
            traces=mock_traces
        )
        
        # Cache the mock response
        cache_key = f"traces_{experiment_id}"
        trace_cache[cache_key] = response
        
        logger.info(f"Generated {len(mock_traces)} mock traces for experiment {experiment_id}")
        return response