# Technical Design Document: SME MLflow Evaluation Dashboard

## High-Level Design

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                         │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │ Dashboard   │  │ Trace Detail │  │ Performance Cards   │ │
│  │ Table       │  │ Flow View    │  │ & Filters           │ │
│  └─────────────┘  └──────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                         React Query
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Backend (FastAPI)                        │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │ Traces API  │  │ Processing   │  │ In-Memory Cache     │ │
│  │ Endpoints   │  │ Layer        │  │ (5min TTL)          │ │
│  └─────────────┘  └──────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                      MLflow Client
                              │
┌─────────────────────────────────────────────────────────────┐
│                MLflow Tracking Server                       │
│              (Databricks MLflow)                            │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Backend Framework:**
- **FastAPI**: High-performance async API framework
- **MLflow Client**: Direct integration with `mlflow.search_traces()`
- **Pydantic**: Data validation and serialization
- **Async/Await**: Non-blocking I/O for better performance

**Frontend Libraries:**
- **React 18**: Component-based UI framework
- **TypeScript**: Type safety and better development experience
- **shadcn/ui**: Consistent design system components
- **TanStack React Query**: Server state management and caching
- **TanStack React Table**: Advanced table functionality
- **React Flow**: Interactive trace flow diagrams
- **Recharts**: Performance metrics visualization
- **Tailwind CSS**: Utility-first styling with MLflow theme

**Data Management:**
- **React Query**: Client-side caching and state management
- **Python `cachetools`**: Server-side in-memory caching
- **JSON serialization**: Optimized data transfer format

### Libraries and Frameworks

**Core Dependencies:**
```python
# Backend (pyproject.toml)
fastapi = "^0.115.0"
mlflow = "^3.1.4"
pydantic = "^2.11.7"
cachetools = "^5.5.2"
databricks-sdk = "^0.59.0"

# Frontend (package.json)
"@tanstack/react-query": "^5.82.0"
"@tanstack/react-table": "^8.20.5"
"reactflow": "^11.11.4"
"recharts": "^3.1.0"
"date-fns": "^4.1.0"
```

**UI Components:**
- `shadcn/ui` components: Table, Card, Button, Input, Badge, Progress
- Custom components: TraceFlow, PerformanceCards
- Icons: Lucide React for consistent iconography

### Data Architecture

**Data Flow Pattern:**
```
Experiment ID → MLflow API → Server Processing → Client Cache → UI Rendering
```

**Data Models:**
```typescript
interface TraceData {
  trace_id: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
  overall_score: number;
  latency_ms: number;
  steps: TraceStep[];
  metadata: Record<string, any>;
}

interface PerformanceSummary {
  total_traces: number;
  avg_score: number;
  failure_rate: number;
  time_range: string;
  latest_10_indicator: boolean;
}
```

**Caching Strategy:**
- **Server Cache**: 5-minute TTL for processed MLflow data
- **Client Cache**: React Query with stale-while-revalidate
- **Cache Keys**: Based on experiment ID for efficient invalidation

### Integration Points

**MLflow Integration:**
```python
# Primary API for trace retrieval
async def fetch_experiment_traces(experiment_id: str) -> List[TraceData]:
    traces = mlflow.search_traces(
        experiment_id=experiment_id,
        max_results=10,
        order_by=["timestamp DESC"]
    )
    return process_traces_for_dashboard(traces)
```

**Databricks Authentication:**
- Uses existing Databricks SDK configuration
- Inherits workspace authentication from environment
- No additional auth setup required

**API Endpoints:**
- `GET /api/traces/{experiment_id}` - Fetch latest 10 traces
- `GET /api/traces/{experiment_id}/{trace_id}` - Get detailed trace
- `GET /api/health` - System health check

## Implementation Plan

### Phase 1: Core Dashboard (MVP)
**Duration**: 2-3 weeks
**Goal**: Basic functional dashboard

#### Backend Implementation
1. **API Foundation** (Days 1-2)
   - Set up FastAPI router in `server/routers/traces.py`
   - Implement basic MLflow integration
   - Add experiment validation and error handling

2. **Data Processing** (Days 3-4)
   - Create trace data transformation functions
   - Implement performance summary calculations
   - Add basic in-memory caching

3. **Core Endpoints** (Days 5-6)
   - `/api/traces/{experiment_id}` - main traces endpoint
   - Basic response models and validation
   - Error handling for invalid experiment IDs

#### Frontend Implementation
1. **Page Structure** (Days 1-2)
   - Replace WelcomePage with Dashboard component
   - Set up React Query client configuration
   - Create basic layout with MLflow theme

2. **Experiment Input** (Days 3-4)
   - Input form with default experiment ID
   - "Download Traces" button with loading state
   - Basic error handling and validation

3. **Performance Cards** (Days 5-7)
   - Summary statistics display using shadcn/ui Cards
   - Simple metrics visualization with Recharts
   - "Latest 10 Traces" indicator

4. **Basic Data Table** (Days 8-10)
   - Implement TanStack React Table
   - Core columns: ID, Timestamp, Score, Latency, Status
   - Color-coded status indicators
   - Basic sorting functionality

5. **Simple Trace Detail** (Days 11-14)
   - Modal or separate page for trace details
   - Basic trace information display
   - Navigation back to main dashboard

**Deliverables:**
- Functional dashboard with experiment input
- Performance summary cards
- Sortable traces table with status indicators
- Basic trace detail view
- MLflow color theme applied

### Phase 2: Advanced Analytics
**Duration**: 2-3 weeks
**Goal**: Enhanced user experience with advanced features

#### Enhanced Backend
1. **Advanced Data Processing** (Days 1-3)
   - Implement trace step extraction and processing
   - Add performance metrics calculation
   - Optimize caching with TTL and cache invalidation

2. **Filtering & Search** (Days 4-5)
   - Server-side filtering capabilities
   - Search functionality for trace content
   - Query parameter handling

#### Enhanced Frontend
1. **Advanced Table Features** (Days 1-4)
   - Implement filtering and search UI
   - Quick filter buttons (Poor Performance, Recent, Failed)
   - Column sorting and custom sorting logic
   - Filter persistence across navigation

2. **Visual Trace Flow** (Days 5-9)
   - Implement React Flow for trace step visualization
   - Create custom nodes for different step types
   - Add performance metrics to flow diagram
   - Highlight bottlenecks and errors

3. **Enhanced UI/UX** (Days 10-12)
   - Loading states and skeleton components
   - Error boundaries and error handling
   - Responsive design for different screen sizes
   - Accessibility improvements

4. **Export Functionality** (Days 13-14)
   - CSV export for filtered table data
   - Performance report generation
   - Share trace detail links

**Deliverables:**
- Advanced filtering and search capabilities
- Visual trace flow diagrams
- Export and sharing functionality
- Responsive design and error handling

### Phase 3: Business Intelligence Features
**Duration**: 3-4 weeks
**Goal**: Business value optimization

#### Advanced Features
1. **Performance Analytics** (Days 1-5)
   - Trend analysis and performance patterns
   - Comparative metrics across traces
   - Automated anomaly detection
   - Performance threshold indicators

2. **Enhanced Visualizations** (Days 6-10)
   - Advanced charts for performance trends
   - Heatmaps for performance patterns
   - Custom dashboard layouts
   - Interactive data exploration

3. **Business Intelligence** (Days 11-15)
   - Advanced export formats (Excel, PDF reports)
   - Automated performance alerts
   - Custom metric calculations
   - Integration with business reporting tools

4. **Collaboration Features** (Days 16-20)
   - Shareable dashboard states
   - Annotation and commenting system
   - User preferences and saved views
   - Team collaboration features

**Deliverables:**
- Advanced analytics and trend analysis
- Business intelligence reporting
- Collaboration and sharing features
- Custom dashboard configurations

### Phase 4: Optimization and Scale
**Duration**: 2-3 weeks
**Goal**: Performance and scalability improvements

#### Performance Optimization
1. **Data Optimization** (Days 1-4)
   - Implement data pagination for larger datasets
   - Add data compression and optimization
   - Optimize MLflow API calls
   - Add performance monitoring

2. **UI Optimization** (Days 5-8)
   - Implement virtual scrolling for large tables
   - Add progressive loading for trace details
   - Optimize React rendering performance
   - Add performance profiling

3. **Scalability** (Days 9-12)
   - Support for multiple experiment comparison
   - Bulk data operations
   - Advanced caching strategies
   - Database integration for persistence

4. **Integration** (Days 13-14)
   - Integration with other Databricks tools
   - API documentation and SDK
   - Third-party tool integrations
   - Enterprise feature support

**Deliverables:**
- High-performance dashboard for large datasets
- Enterprise-grade scalability
- Third-party integrations
- Comprehensive documentation

## Development Workflow

### Implementation Approach
**Additive Development Strategy:**
- ✅ **REPLACE** WelcomePage with Dashboard component (first step)
- ✅ **ADD** new API endpoints to `server/routers/traces.py`
- ✅ **ADD** new React components to `client/src/components/`
- ✅ **ADD** new pages to `client/src/pages/`
- ✅ **EXTEND** existing FastAPI app configuration
- ✅ **ENHANCE** existing React app structure

### File Structure
```
server/
├── routers/
│   ├── traces.py          # New MLflow trace endpoints
│   └── user.py           # Existing user endpoints
├── services/
│   ├── mlflow_service.py  # New MLflow integration
│   ├── cache_service.py   # New caching layer
│   └── user_service.py   # Existing user service
└── models/
    └── trace_models.py    # New Pydantic models

client/src/
├── pages/
│   ├── Dashboard.tsx      # Replace WelcomePage
│   └── TraceDetail.tsx    # New trace detail page
├── components/
│   ├── ExperimentInput.tsx    # New experiment input
│   ├── PerformanceCards.tsx   # New performance cards
│   ├── TracesTable.tsx        # New traces table
│   ├── TraceFlow.tsx          # New trace flow diagram
│   └── ui/                    # Existing shadcn/ui components
└── hooks/
    └── useTraces.tsx      # New React Query hooks
```

### Testing Strategy
- **Unit Tests**: Jest/Vitest for components and utilities
- **API Tests**: FastAPI TestClient for backend endpoints
- **Integration Tests**: End-to-end testing with Playwright
- **Performance Tests**: Load testing for MLflow integration

### Deployment Process
- Use existing `./deploy.sh` script
- No changes to deployment pipeline
- Environment variables for MLflow configuration
- Monitoring through existing Databricks Apps logs

## Technical Risk Mitigation

### Performance Risks
- **Risk**: Large trace datasets causing slow responses
- **Mitigation**: 10-trace limit with clear indicators, server-side processing

### Integration Risks
- **Risk**: MLflow API changes or authentication issues
- **Mitigation**: Error handling, fallback mechanisms, comprehensive testing

### User Experience Risks
- **Risk**: Complex interface overwhelming business users
- **Mitigation**: Progressive disclosure, clear visual hierarchy, user testing

This technical design provides a solid foundation for building the SME MLflow Evaluation Dashboard while maintaining the existing infrastructure and following best practices for scalability and maintainability.