# Warehouse WMS - Frontend

React + TypeScript frontend for warehouse management. Handles item master data, stock locations, and inventory operations (receive/transfer).

## Features

- Item management (create, read, update, delete)
- Stock location tracking by zone and type
- Stock operations: receive and transfer
- Search with debounced filtering
- Pagination for large datasets
- Form validation with error handling

## Tech Stack

| Component | Technology |
|-----------|------------|
| Language & Runtime | TypeScript, Node.js 20+ |
| Framework | React 19 |
| Build & Bundle | Vite 8 |
| State Management | TanStack Query v5 |
| Routing | React Router v7 |
| UI | shadcn/ui, Tailwind CSS |
| Forms | React Hook Form |
| HTTP & Toast | Fetch API, Sonner |

## Getting Started

### Prerequisites

- Node.js 20+
- Backend API running (default: `http://localhost:8080/api/v1`)

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
```

Edit `.env` with your backend API URL:
```env
VITE_API_URL=http://localhost:8080/api/v1
```

### Development Server

Start the development server on `http://localhost:5173`:

```bash
npm run dev
```

The app will auto-reload on file changes.

### Production Build

Build optimized production bundle:

```bash
npm run build
```

Output goes to `dist/` directory (~450KB gzipped).

Preview production build locally:

```bash
npm run preview
```

### Type Checking

```bash
npx tsc --noEmit
```

## Environment Variables

Create `.env` file in project root (template: `.env.example`).

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8080/api/v1` | Backend API URL (embedded at build time) |

**Development:**
```env
VITE_API_URL=http://localhost:8080/api/v1
```

**Production:**
```env
VITE_API_URL=https://api.example.com/api/v1
```

## Docker

### Build & Run

```bash
# Build image with custom API URL
docker build --build-arg VITE_API_URL=https://api.example.com/api/v1 -t warehouse-wms .

# Run with docker-compose
docker-compose up -d --build
```

Access at `http://localhost:3000`

## Project Structure

```
src/
├── pages/              # Page-level components (routes)
├── components/         # Reusable components + UI primitives
├── hooks/              # TanStack Query hooks
├── services/           # API service layer
├── types/              # TypeScript types
├── lib/                # Utilities
├── App.tsx             # Router
└── main.tsx            # React entry
```

## Architecture

### State Management

Server state managed with TanStack Query. Queries are cached and invalidated on mutations.

```typescript
const { data, isLoading } = useItems({ page, limit, search, category })
const createItem = useCreateItem()
await createItem.mutateAsync(payload)
```

### API Integration

Centralized API service (`services/api.ts`) with typed methods:
- `itemsApi.getAll()`, `getById()`, `create()`, `update()`, `delete()`
- `locationsApi.getAll()`
- `stockApi.getByItem()`, `receive()`, `transfer()`

API URL configured via `VITE_API_URL` environment variable.

### Routing

```
/items                 → Dashboard (list, search, filter)
/items/create          → Create form
/items/:id             → Detail + stock by location
/items/:id/edit        → Edit form
/locations             → View locations
```

### Forms

Basic client-side validation with `useState`. Errors displayed inline.

## API Contract

Backend should return:

```typescript
interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
  errors?: Array<{ field: string; reason: string }>
}
```

For paginated endpoints, include:
```typescript
{ meta: { page: number, limit: number, total: number } }
```


## Deployment

**Docker:**
```bash
docker build -t warehouse-wms . && docker-compose up -d
```

**Vercel/Netlify:**
- Build command: `npm run build`
- Output directory: `dist`
- Environment: `VITE_API_URL`

## Troubleshooting

**API connection failed:** Verify `VITE_API_URL` is correct and backend is running.

**TypeScript errors:** Run `npm install` then `npx tsc --noEmit`.

**Docker issues:** Check logs with `docker logs warehouse-wms`.

## Browser Support

Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+).

## Known Limitations

- No authentication/authorization
- No audit logging
- No real-time updates
- Mobile responsiveness not fully tested



## Support

- **Backend API Documentation:** See warehouse-api repository
- **Issues:** Create issue in repository
- **Questions:** Contact development team

---

## AI Usage

This project was scaffolded with Claude AI assistance:
- Component structure and React Query setup
- shadcn/ui integration
- API service abstraction
- TypeScript types and interfaces

The candidate:
- Reviewed and adapted all generated code
- Implemented custom logic (useDebounce, stock enrichment, error boundary)
- Integrated Docker and environment configuration
- Wrote validation and error handling
- Tested all features

Code reflects working understanding of React, TypeScript, and the architecture decisions made.

---

**Last updated:** May 12, 2026
