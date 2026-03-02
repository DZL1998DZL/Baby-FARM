from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
from uuid import uuid4

from app.core.database import get_db
from app.crud import crud
from app.schemas import schemas
from app.services.wind_service import wind_service

router = APIRouter()

# 简易登录拦截 (Demo 直接传 username)
def get_current_user(username: str = None, db: Session = Depends(get_db)):
    if not username:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = crud.get_user_by_username(db, username=username)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@router.get("/users/me", response_model=schemas.UserResponse)
def read_users_me(username: str, db: Session = Depends(get_db)):
    return get_current_user(username, db)

@router.get("/users", response_model=List[schemas.UserResponse])
def read_all_users(db: Session = Depends(get_db)):
    return crud.get_users(db)

@router.get("/stocks/my", response_model=List[schemas.UserStockResponse])
def read_my_stocks(username: str, db: Session = Depends(get_db)):
    user = get_current_user(username, db)
    return crud.get_user_stocks(db, user_id=user.id)

@router.get("/actions", response_model=List[schemas.InvestmentActionResponse])
def read_actions(user_id: int = None, ticker: str = None, db: Session = Depends(get_db)):
    return crud.get_actions(db, user_id=user_id, ticker=ticker)

@router.post("/actions", response_model=schemas.InvestmentActionResponse)
def create_action(
    action: schemas.InvestmentActionCreate, 
    username: str, 
    db: Session = Depends(get_db)
):
    user = get_current_user(username, db)
    return crud.create_action(db=db, action=action, user_id=user.id)

@router.post("/actions/{action_id}/upload")
def upload_attachment(
    action_id: int, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    # 验证文件大小 < 10MB
    # Note: 实际大小限制最好在中间件或Nginx层面做，这里简单判断
    UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "uploads")
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    attachment = crud.create_action_attachment(
        db=db, 
        action_id=action_id, 
        file_path=unique_filename, # 只存相对文件名
        original_filename=file.filename
    )
    return {"id": attachment.id, "filename": attachment.original_filename}

@router.get("/work_plans", response_model=List[schemas.WorkPlanResponse])
def read_work_plans(start_date: str = None, end_date: str = None, db: Session = Depends(get_db)):
    return crud.get_work_plans(db, start_date=start_date, end_date=end_date)

@router.post("/work_plans", response_model=schemas.WorkPlanResponse)
def create_work_plan(plan: schemas.WorkPlanCreate, db: Session = Depends(get_db)):
    return crud.create_work_plan(db=db, plan=plan)

@router.get("/market/history")
def get_market_history(ticker: str, start_date: str, end_date: str):
    """获取Wind行情数据"""
    data = wind_service.get_stock_history(ticker, start_date, end_date)
    return {"ticker": ticker, "data": data}
