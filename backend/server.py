from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

# Import route modules
from routes import songs, explore, artists, marketing, social, distribution, video, activity, subscription, auth, admin

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Suno AI Clone API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Health check endpoint
@api_router.get("/")
async def root():
    return {"message": "Suno AI Clone API is running", "status": "healthy"}

# Include the base router
app.include_router(api_router)

# Include feature routers (they already have /api prefix)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(songs.router)
app.include_router(explore.router)
app.include_router(artists.router)
app.include_router(marketing.router)
app.include_router(social.router)
app.include_router(distribution.router)
app.include_router(video.router)
app.include_router(activity.router)
app.include_router(subscription.router)

# CORS middleware
frontend_url = os.environ.get('FRONTEND_URL', 'http://localhost:3000')
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[frontend_url],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Admin seeding and indexes
@app.on_event("startup")
async def startup_event():
    from routes.auth import hash_password, verify_password
    from datetime import datetime, timezone
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    await db.login_attempts.create_index("identifier")
    
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@muzikfabrikasi.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin2024!Secure")
    
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        })
        logger.info(f"✅ Admin user created: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        logger.info(f"✅ Admin password updated: {admin_email}")
    
    # Write test credentials
    try:
        with open("/app/memory/test_credentials.md", "w") as f:
            f.write("# Test Credentials\n\n")
            f.write("## Admin Account\n")
            f.write(f"- Email: {admin_email}\n")
            f.write(f"- Password: {admin_password}\n")
            f.write(f"- Role: admin\n\n")
            f.write("## Test User Account\n")
            f.write("- Email: test@muzikfabrikasi.com\n")
            f.write("- Password: Test123!\n")
            f.write("- Role: user\n")
            f.write("- Note: Create this user via /api/auth/register\n\n")
            f.write("## Auth Endpoints\n")
            f.write("- POST /api/auth/register\n")
            f.write("- POST /api/auth/login\n")
            f.write("- POST /api/auth/logout\n")
            f.write("- GET /api/auth/me\n")
            f.write("- POST /api/auth/refresh\n")
            f.write("- POST /api/auth/forgot-password\n")
            f.write("- POST /api/auth/reset-password\n")
        logger.info("✅ Test credentials written to /app/memory/test_credentials.md")
    except Exception as e:
        logger.error(f"Failed to write test credentials: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
