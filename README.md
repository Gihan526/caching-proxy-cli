# Caching Proxy

A CLI-based caching proxy server built with Express, Redis, and TypeScript. The server caches API responses to reduce redundant requests and improve performance.

## Features

- HTTP proxy server with Redis-based caching
- Configurable port and TTL (Time To Live) for cached data
- CLI interface with Commander.js
- Direct post fetching and caching via command-line
- Cache clearing functionality
- TypeScript support with full type safety

## Prerequisites

- Node.js (v14 or higher)
- Redis server running locally or remotely
- npm or yarn

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the root directory:

```env
REDIS_URL=redis://localhost:6379
PORT=3000
```

## Usage

### Build the project

```bash
npm run build
```

### Start the server

```bash
npm start
```

Or with custom port:

```bash
caching-proxy --port 8080
```

### Fetch and cache a post directly

```bash
caching-proxy --id 1
```

### Clear cache

```bash
caching-proxy --clear-cache
```

### Development mode

```bash
npm run dev
```

## API Endpoints

### GET /posts/:id

Fetches a post by ID from JSONPlaceholder API. Returns cached data if available, otherwise fetches from the API and caches the response.

**Response:**

```json
{
  "from": "redis" | "api",
  "data": {
    "userId": 1,
    "id": 1,
    "title": "...",
    "body": "..."
  }
}
```

## CLI Options

- `-p, --port <number>` - Port number (default: 3000)
- `-i, --id <number>` - Post ID to fetch and cache
- `-d, --debug` - Show debug output
- `--clear-cache` - Clear all cache

## Project Structure

```
caching-proxy/
├── src/
│   ├── server.ts    # Express server and CLI setup
│   └── redis.ts     # Redis client configuration
├── dist/            # Compiled JavaScript files
├── package.json
├── tsconfig.json
└── README.md
```

## Technologies

- **Express** - Web framework
- **Redis** - In-memory data store for caching
- **Commander.js** - CLI framework
- **TypeScript** - Type-safe JavaScript
- **Dotenv** - Environment variable management

## License

ISC
