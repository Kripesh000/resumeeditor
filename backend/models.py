from pydantic import BaseModel, EmailStr, HttpUrl, Field, ConfigDict
from typing import List, Optional, Union, Dict, Any

class ContactInfo(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    github: Optional[str] = None
    title: Optional[str] = None

class ResumeSection(BaseModel):
    id: Union[str, int]
    title: str
    type: str  # experience, education, skills, etc.
    items: List[Dict[str, Any]]

class ResumeContent(BaseModel):
    personal: ContactInfo
    sections: List[ResumeSection]
    settings: Dict[str, Any] = {}

class ResumeCreate(BaseModel):
    title: str
    content: ResumeContent

class Resume(ResumeCreate):
    id: int
    user_id: int

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class LibraryItem(BaseModel):
    id: str  # Unique hash or ID
    content: Dict[str, Any]

class LibrarySection(BaseModel):
    section_type: str
    items: List[Dict[str, Any]]

class ContentLibrary(BaseModel):
    sections: List[LibrarySection]

class TemplateCreate(BaseModel):
    name: str
    source: Optional[str] = None
    structure: Optional[dict] = None
    config: Optional[dict] = None
    base_template_id: Optional[str] = None
    is_public: bool = False

class Template(TemplateCreate):
    id: int
    user_id: int
    # The following fields are already inherited from TemplateCreate,
    # but are explicitly listed in the instruction's Template model.
    # We will keep them here as per instruction, assuming they might override
    # or re-declare for clarity, or if TemplateBase was intended.
    # Given TemplateCreate is the base, these are redundant but harmless.
    source: Optional[str] = None
    structure: Optional[dict] = None
    config: Optional[dict] = None
    base_template_id: Optional[str] = None
    is_public: bool # Note: instruction changes default from False to required bool

    model_config = ConfigDict(from_attributes=True) # Changed from class Config to model_config for Pydantic v2
