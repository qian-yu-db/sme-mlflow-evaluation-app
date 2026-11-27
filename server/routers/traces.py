"""FastAPI router for MLflow trace endpoints."""

import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends
from ..services.mlflow_service import MLflowService
from ..models.trace_models import TracesResponse, TraceDetailResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/traces", tags=["traces"])

# Dependency to get MLflow service
def get_mlflow_service() -> MLflowService:
    return MLflowService()


@router.get("/health")
async def health_check():
    """Health check endpoint for traces service."""
    return {"status": "healthy", "service": "traces"}


@router.get("/{experiment_id}", response_model=TracesResponse)
async def get_experiment_traces(
    experiment_id: str,
    mlflow_service: MLflowService = Depends(get_mlflow_service)
) -> TracesResponse:
    """
    Get latest 10 traces for the specified experiment ID.
    
    Args:
        experiment_id: MLflow experiment ID
        
    Returns:
        TracesResponse containing traces and performance summary
        
    Raises:
        HTTPException: If experiment not found or error fetching traces
    """
    try:
        logger.info(f"Fetching traces for experiment: {experiment_id}")
        
        # Validate experiment ID format (basic validation)
        if not experiment_id or len(experiment_id.strip()) == 0:
            raise HTTPException(
                status_code=400, 
                detail="Experiment ID cannot be empty"
            )
        
        # Fetch traces from MLflow
        traces_response = await mlflow_service.get_experiment_traces(experiment_id)
        
        logger.info(f"Successfully fetched {len(traces_response.traces)} traces for experiment {experiment_id}")
        return traces_response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching traces for experiment {experiment_id}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch traces: {str(e)}"
        )


@router.get("/{experiment_id}/{trace_id}", response_model=TraceDetailResponse)
async def get_trace_detail(
    experiment_id: str,
    trace_id: str,
    mlflow_service: MLflowService = Depends(get_mlflow_service)
) -> TraceDetailResponse:
    """
    Get detailed information for a specific trace.
    
    Args:
        experiment_id: MLflow experiment ID
        trace_id: Specific trace ID
        
    Returns:
        TraceDetailResponse with detailed trace information
        
    Raises:
        HTTPException: If trace not found or error fetching detail
    """
    try:
        logger.info(f"Fetching trace detail: {trace_id} from experiment: {experiment_id}")
        
        # Validate parameters
        if not experiment_id or not trace_id:
            raise HTTPException(
                status_code=400,
                detail="Both experiment_id and trace_id are required"
            )
        
        # Fetch trace detail
        trace_detail = await mlflow_service.get_trace_detail(experiment_id, trace_id)
        
        if not trace_detail:
            raise HTTPException(
                status_code=404,
                detail=f"Trace {trace_id} not found in experiment {experiment_id}"
            )
        
        # Create response with trace detail
        response = TraceDetailResponse(trace=trace_detail)
        
        logger.info(f"Successfully fetched trace detail for {trace_id}")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching trace detail {trace_id}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch trace detail: {str(e)}"
        )


@router.post("/{experiment_id}/refresh")
async def refresh_experiment_cache(
    experiment_id: str,
    mlflow_service: MLflowService = Depends(get_mlflow_service)
):
    """
    Refresh cache for the specified experiment.
    
    Args:
        experiment_id: MLflow experiment ID to refresh
        
    Returns:
        Success message
    """
    try:
        logger.info(f"Refreshing cache for experiment: {experiment_id}")
        
        # Clear cache for this experiment
        from ..services.mlflow_service import trace_cache
        cache_key = f"traces_{experiment_id}"
        if cache_key in trace_cache:
            del trace_cache[cache_key]
            logger.info(f"Cache cleared for experiment {experiment_id}")
        
        # Fetch fresh data
        await mlflow_service.get_experiment_traces(experiment_id)
        
        return {"status": "success", "message": f"Cache refreshed for experiment {experiment_id}"}
        
    except Exception as e:
        logger.error(f"Error refreshing cache for experiment {experiment_id}: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to refresh cache: {str(e)}"
        )