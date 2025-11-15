# Dark Zone Store - FastAPI Backend

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

## API Documentation

FastAPI automatically generates interactive API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

- `GET /` - Serve the main HTML file
- `GET /api/games` - Get all games (optional `platform` query parameter)
- `GET /api/games/{game_id}` - Get a specific game
- `GET /api/best-sellers` - Get best selling games
- `GET /api/deals` - Get games with discounts
- `POST /api/cart/add` - Add item to cart
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/user/profile` - Get user profile

## Notes

- CORS is enabled for all origins (change in production)
- Static files are served from the root directory
- This is a basic setup - you'll need to add database integration, authentication, etc. for production use

