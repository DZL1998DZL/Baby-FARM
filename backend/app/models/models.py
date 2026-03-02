from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String) # Demo 用明文
    role = Column(String, default="guest") # "admin" 或 "guest"
    
    covered_stocks = relationship("UserStock", back_populates="user")
    actions = relationship("InvestmentAction", back_populates="user")
    work_plans = relationship("WorkPlan", back_populates="user")

class UserStock(Base):
    """用户覆盖的股票"""
    __tablename__ = "user_stocks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    ticker = Column(String, index=True) # 如: 605499.SH
    name = Column(String) # 如: 东鹏饮料
    
    user = relationship("User", back_populates="covered_stocks")

class InvestmentAction(Base):
    """投研动作"""
    __tablename__ = "investment_actions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    ticker = Column(String, index=True) # 关联的股票代码
    title = Column(String)
    action_type = Column(String) # 如: 日常覆盖, 投资建议
    stock_tag = Column(String) # 股票标签
    conclusion = Column(String) # 一句话结论
    facts_and_logic = Column(Text) # 事实与逻辑 (富文本HTML)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="actions")
    attachments = relationship("ActionAttachment", back_populates="action")

class ActionAttachment(Base):
    """投研动作附件"""
    __tablename__ = "action_attachments"
    id = Column(Integer, primary_key=True, index=True)
    action_id = Column(Integer, ForeignKey("investment_actions.id"))
    file_path = Column(String) # 本地相对路径
    original_filename = Column(String)
    
    action = relationship("InvestmentAction", back_populates="attachments")

class WorkPlan(Base):
    """工作计划"""
    __tablename__ = "work_plans"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id")) # 指派给哪个用户
    target_date = Column(String, index=True) # 格式: YYYY-MM-DD
    title = Column(String) # 比如: 华友钴业一对一
    plan_type = Column(String) # (可选) 计划类型标签
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="work_plans")
