from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

app = FastAPI(title="Dark Zone Store API", version="1.0.0")

# CORS middleware to allow frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files (HTML, CSS, JS)
app.mount("/static", StaticFiles(directory="."), name="static")

# Pydantic models
class Game(BaseModel):
    id: int
    title: str
    price: float
    platform: str
    image: str
    discount: Optional[int] = None

class CartItem(BaseModel):
    game_id: int
    quantity: int

class User(BaseModel):
    username: str
    email: str
    password: str

# Sample data
games_db = [
    {"id": 1, "title": "Cyberpunk 2077", "price": 59.99, "platform": "PC", "image": "https://via.placeholder.com/300x400", "discount": 20},
    {"id": 2, "title": "The Last of Us Part II", "price": 69.99, "platform": "PlayStation", "image": "https://via.placeholder.com/300x400"},
    {"id": 3, "title": "Halo Infinite", "price": 59.99, "platform": "Xbox", "image": "https://via.placeholder.com/300x400", "discount": 15},
]

# Routes
@app.get("/")
async def read_root():
    """Serve the main HTML file"""
    return FileResponse("index.html")

@app.get("/api/games", response_model=List[Game])
async def get_games(platform: Optional[str] = None):
    """Get all games, optionally filtered by platform"""
    if platform:
        return [game for game in games_db if game["platform"].lower() == platform.lower()]
    return games_db

@app.get("/api/games/{game_id}", response_model=Game)
async def get_game(game_id: int):
    """Get a specific game by ID"""
    game = next((g for g in games_db if g["id"] == game_id), None)
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game

@app.get("/api/best-sellers", response_model=List[Game])
async def get_best_sellers():
    """Get best selling games"""
    return games_db[:6]  # Return first 6 games as best sellers

@app.get("/api/deals", response_model=List[Game])
async def get_deals():
    """Get games with discounts"""
    return [game for game in games_db if game.get("discount")]

@app.post("/api/cart/add")
async def add_to_cart(item: CartItem):
    """Add item to cart"""
    # In a real application, this would manage a user's cart in a database
    return {"message": "Item added to cart", "item": item}

@app.post("/api/auth/register")
async def register(user: User):
    """Register a new user"""
    # In a real application, this would hash the password and save to database
    return {"message": "User registered successfully", "username": user.username}

@app.post("/api/auth/login")
async def login(email: str, password: str):
    """Login user"""
    # In a real application, this would verify credentials from database
    return {"message": "Login successful", "token": "fake-jwt-token"}

@app.get("/api/user/profile")
async def get_profile():
    """Get user profile"""
    # In a real application, this would get user data from database
    return {"username": "user", "email": "user@example.com", "wallet": 100.00}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

