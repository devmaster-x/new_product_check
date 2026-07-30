# Product Opportunity Radar - Frontend

Modern Next.js dashboard for the Product Opportunity Radar system.

## Features

- 📊 **Dashboard** - Overview stats and quick actions
- 📦 **Products** - Browse and filter collected products
- 🎯 **Opportunities** - View scored opportunities with AI analysis
- ✉️ **Outreach** - Manage generated outreach messages
- ⚙️ **Settings** - System configuration

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Charts**: Recharts

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Backend running at http://localhost:8000

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or use the start script
start.bat
```

The frontend will be available at http://localhost:3000

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Dashboard
│   ├── products/          # Products page
│   ├── opportunities/     # Opportunities page
│   ├── outreach/          # Outreach page
│   ├── settings/          # Settings page
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   └── providers.tsx      # React Query provider
│
├── components/            # Reusable components
│   ├── Navigation.tsx     # Top navigation bar
│   └── StatCard.tsx       # Dashboard stat card
│
├── lib/                   # Utilities
│   ├── api.ts            # API client and types
│   └── utils.ts          # Helper functions
│
├── .env.local            # Environment variables
└── package.json          # Dependencies
```

## Features in Detail

### Dashboard
- System overview statistics
- Quick action buttons (Collect, Analyze)
- Progress tracking
- Next steps recommendations

### Products Page
- List all collected products
- Filter by source, status, and score
- Analyze products with one click
- View product details
- Visit product websites

### Opportunities Page
- Browse high-scoring opportunities
- View AI-generated analysis
- See scoring breakdown
- Pain points and growth opportunities
- Generate outreach messages

### Outreach Page
- View generated messages
- Copy subject and message
- Filter by status
- Track outreach lifecycle

### Settings Page
- API configuration
- Data sources status
- System information
- Help links

## Configuration

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### API Connection

The frontend connects to the backend API at the URL specified in `NEXT_PUBLIC_API_URL`.

Make sure:
1. Backend is running
2. CORS is enabled on backend
3. Port 8000 is accessible

## Development

### Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

### Build for Production

```bash
npm run build
npm run start
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## API Integration

All API calls are managed through `lib/api.ts`:

```typescript
import { getProducts, collectAll } from '@/lib/api';

// Fetch products
const products = await getProducts({ limit: 50 });

// Collect from all sources
await collectAll();
```

## Components

### Navigation
Top navigation bar with links to all pages.

### StatCard
Dashboard statistics card with icon and optional trend.

```tsx
<StatCard
  title="Total Products"
  value={150}
  icon={Package}
  color="blue"
/>
```

## Styling

Uses Tailwind CSS for styling. Main colors:

- Primary: Indigo (600)
- Success: Green (600)
- Warning: Orange (600)
- Danger: Red (600)
- Info: Blue (600)

## State Management

Uses TanStack Query for:
- Data fetching
- Caching
- Auto-refetch
- Mutation handling

Example:

```typescript
const { data, isLoading } = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const response = await getProducts();
    return response.data;
  },
});
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables for Production

Set in your deployment platform:

```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

## Troubleshooting

### Frontend won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Can't connect to backend
- Check backend is running at http://localhost:8000
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

### Build errors
```bash
# Type check
npm run type-check

# Clear Next.js cache
rm -rf .next
npm run build
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Performance

- Code splitting by route
- Image optimization
- TanStack Query caching
- Lazy loading

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT

## Support

For issues or questions:
- Check the documentation
- Review API docs at http://localhost:8000/docs
- Open an issue on GitHub
