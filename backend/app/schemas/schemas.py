from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "guest"

class UserResponse(UserBase):
    id: int
    role: str
    class Config:
        from_attributes = True

class UserStockBase(BaseModel):
    ticker: str
    name: str

class UserStockCreate(UserStockBase):
    user_id: int

class UserStockResponse(UserStockBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

class ActionAttachmentResponse(BaseModel):
    id: int
    original_filename: str
    file_path: str
    class Config:
        from_attributes = True

class InvestmentActionBase(BaseModel):
    ticker: str
    title: str
    action_type: str
    stock_tag: Optional[str] = None
    conclusion: str
    facts_and_logic: str

class InvestmentActionCreate(InvestmentActionBase):
    pass # 附件单独通过接口上传并绑定

class InvestmentActionResponse(InvestmentActionBase):
    id: int
    user_id: int
    created_at: datetime
    attachments: List[ActionAttachmentResponse] = []
    user: UserResponse
    class Config:
        from_attributes = True

class WorkPlanBase(BaseModel):
    target_date: str
    title: str
    plan_type: Optional[str] = None

class WorkPlanCreate(WorkPlanBase):
    user_id: int

class WorkPlanResponse(WorkPlanBase):
    id: int
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True
