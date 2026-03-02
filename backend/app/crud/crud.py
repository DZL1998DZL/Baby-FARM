from sqlalchemy.orm import Session
from app.models import models
from app.schemas import schemas
from typing import List

# User
def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_users(db: Session):
    return db.query(models.User).all()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(username=user.username, password=user.password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# UserStock
def get_user_stocks(db: Session, user_id: int):
    return db.query(models.UserStock).filter(models.UserStock.user_id == user_id).all()

def create_user_stock(db: Session, stock: schemas.UserStockCreate):
    db_stock = models.UserStock(**stock.model_dump())
    db.add(db_stock)
    db.commit()
    db.refresh(db_stock)
    return db_stock

# InvestmentAction
def get_actions(db: Session, user_id: int = None, ticker: str = None):
    query = db.query(models.InvestmentAction)
    if user_id:
        query = query.filter(models.InvestmentAction.user_id == user_id)
    if ticker:
        query = query.filter(models.InvestmentAction.ticker == ticker)
    return query.order_by(models.InvestmentAction.created_at.desc()).all()

def create_action(db: Session, action: schemas.InvestmentActionCreate, user_id: int):
    db_action = models.InvestmentAction(**action.model_dump(), user_id=user_id)
    db.add(db_action)
    db.commit()
    db.refresh(db_action)
    return db_action

def create_action_attachment(db: Session, action_id: int, file_path: str, original_filename: str):
    db_attachment = models.ActionAttachment(
        action_id=action_id, 
        file_path=file_path, 
        original_filename=original_filename
    )
    db.add(db_attachment)
    db.commit()
    db.refresh(db_attachment)
    return db_attachment

# WorkPlan
def get_work_plans(db: Session, start_date: str = None, end_date: str = None):
    query = db.query(models.WorkPlan)
    if start_date:
        query = query.filter(models.WorkPlan.target_date >= start_date)
    if end_date:
        query = query.filter(models.WorkPlan.target_date <= end_date)
    return query.all()

def create_work_plan(db: Session, plan: schemas.WorkPlanCreate):
    db_plan = models.WorkPlan(**plan.model_dump())
    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    return db_plan
