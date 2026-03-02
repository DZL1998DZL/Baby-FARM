from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base, SessionLocal
from app.api.endpoints import router
from app.models import models
from app.schemas import schemas
from app.crud import crud

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Baby-FARM API")

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Demo allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

# Initialize demo data
def init_db():
    db = SessionLocal()
    try:
        # Create users if not exist
        zhanlei = crud.get_user_by_username(db, "zhanlei")
        if not zhanlei:
            zhanlei = crud.create_user(db, schemas.UserCreate(username="zhanlei", password="zhanlei", role="admin"))
            # Assign stocks
            stocks = [
                {"ticker": "688337.SH", "name": "普源精电"},
                {"ticker": "600570.SH", "name": "恒生电子"},
                {"ticker": "002371.SZ", "name": "北方华创"},
            ]
            for s in stocks:
                crud.create_user_stock(db, schemas.UserStockCreate(**s, user_id=zhanlei.id))
        
        guest = crud.get_user_by_username(db, "guest")
        if not guest:
            guest = crud.create_user(db, schemas.UserCreate(username="guest", password="guest", role="guest"))
            stocks = [
                {"ticker": "09999.HK", "name": "网易"},
                {"ticker": "09961.HK", "name": "携程"},
            ]
            for s in stocks:
                crud.create_user_stock(db, schemas.UserStockCreate(**s, user_id=guest.id))
                
    finally:
        db.close()

init_db()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
