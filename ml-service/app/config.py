"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ml_service_port: int = 8000
    ml_service_host: str = "0.0.0.0"
    ml_service_api_key: str = ""
    algorithm_version: str = "1.0.0"
    log_level: str = "INFO"
    max_candidates: int = 500


@lru_cache
def get_settings() -> Settings:
    return Settings()
