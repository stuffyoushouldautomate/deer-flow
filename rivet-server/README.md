# Trade Pro Rivet Server

Rivet server for Trade Pro market research platform, deployed on Railway with PostgreSQL.

## Railway Deployment

### Environment Variables

Set these in Railway Rivet service:

```bash
PORT=6420
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}
FRONTEND_URL=https://your-frontend-domain.com
```

Railway will automatically inject `${{Postgres.DATABASE_URL}}` when Postgres service is linked.

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
PORT=8080
RIVET__POSTGRES__URL=postgresql://postgres:password@localhost:5432/rivet
FRONTEND_URL=http://localhost:3000
```

3. Start development server:
```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

- `GET /health` - Health check
- `POST /api/session/:threadId` - Initialize or get session
- `GET /api/session/:threadId` - Get session state
- `POST /api/session/:threadId/update` - Update session state

## Testing

```bash
# Health check
curl https://your-rivet-service.railway.app/health

# Initialize session
curl -X POST https://your-rivet-service.railway.app/api/session/test-123 \
  -H "Content-Type: application/json" \
  -d '{"initialize": true, "topic": "Test research", "locale": "en-US"}'
```

