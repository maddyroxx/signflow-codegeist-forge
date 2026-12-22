import os
from pathlib import Path
from typing import List, Optional
import yaml
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppSettings(BaseModel):
    title: str = "SIGNPAL - Real-Time Speech to Indian Sign Language Avatar"
    version: str = "1.0.0-research-preview"
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]


class DatabaseSettings(BaseModel):
    url: str = "sqlite+aiosqlite:///./data/signpal.db"
    echo: bool = False


class RedisSettings(BaseModel):
    url: str = "redis://localhost:6379/0"
    enabled: bool = False


class ASRSettings(BaseModel):
    provider: str = "faster_whisper"
    model_size: str = "small"
    device: str = "auto"
    compute_type: str = "float32"
    language: str = "en"
    max_audio_seconds: int = 30
    fallback_to_mock: bool = True


class TranslationSettings(BaseModel):
    provider: str = "rule_based"
    fallback_provider: str = "rule_based"
    target_language: str = "isl"
    confidence_threshold: float = 0.70
    grammar_rules: str = "data/isl_grammar_rules.json"


class MotionSettings(BaseModel):
    generator: str = "dictionary"
    dictionary_path: str = "data/seed_dictionary.json"
    transition_duration: float = 0.25
    interpolation: str = "smooth_step"
    fps: int = 30


class AvatarSettings(BaseModel):
    engine: str = "threejs"
    model_format: str = "skeletal_rig"
    default_speed: float = 1.0
    render_quality: str = "high"


class TrainingSettings(BaseModel):
    checkpoints_dir: str = "ml/checkpoints"
    default_epochs: int = 30
    batch_size: int = 16
    learning_rate: float = 0.001
    device: str = "auto"


class EvaluationSettings(BaseModel):
    target_accuracy: float = 0.90
    benchmark_dataset: str = "data/benchmark_dataset.json"


class LoggingSettings(BaseModel):
    level: str = "INFO"
    format: str = "json"
    sanitize_audio: bool = True


class CircuitBreakerSettings(BaseModel):
    failure_threshold: int = 3
    recovery_timeout_seconds: float = 15.0


class RetrySettings(BaseModel):
    max_attempts: int = 3
    initial_backoff_ms: int = 100
    backoff_multiplier: float = 2.5


class FaultToleranceSettings(BaseModel):
    circuit_breaker: CircuitBreakerSettings = CircuitBreakerSettings()
    retry: RetrySettings = RetrySettings()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    environment: str = Field(default="development", alias="ENVIRONMENT")
    mode: str = Field(default="demo", alias="SIGNPAL_MODE")

    app: AppSettings = AppSettings()
    database: DatabaseSettings = DatabaseSettings()
    redis: RedisSettings = RedisSettings()
    asr: ASRSettings = ASRSettings()
    translation: TranslationSettings = TranslationSettings()
    motion: MotionSettings = MotionSettings()
    avatar: AvatarSettings = AvatarSettings()
    training: TrainingSettings = TrainingSettings()
    evaluation: EvaluationSettings = EvaluationSettings()
    logging: LoggingSettings = LoggingSettings()
    fault_tolerance: FaultToleranceSettings = FaultToleranceSettings()

    # Environment overrides
    database_url_env: Optional[str] = Field(default=None, alias="DATABASE_URL")
    redis_url_env: Optional[str] = Field(default=None, alias="REDIS_URL")
    whisper_model_env: Optional[str] = Field(default=None, alias="WHISPER_MODEL")
    translation_provider_env: Optional[str] = Field(
        default=None, alias="TRANSLATION_PROVIDER"
    )
    llm_provider_env: Optional[str] = Field(default=None, alias="LLM_PROVIDER")
    llm_api_key_env: Optional[str] = Field(default=None, alias="LLM_API_KEY")
    log_level_env: Optional[str] = Field(default=None, alias="LOG_LEVEL")
    max_audio_seconds_env: Optional[int] = Field(
        default=None, alias="MAX_AUDIO_SECONDS"
    )

    @classmethod
    def load(cls) -> "Settings":
        yaml_path = Path("config.yaml")
        yaml_data = {}
        if yaml_path.exists():
            with open(yaml_path, "r", encoding="utf-8") as f:
                yaml_data = yaml.safe_load(f) or {}

        settings = cls(**yaml_data)

        # Apply environment overrides if provided
        if settings.database_url_env:
            settings.database.url = settings.database_url_env
        if settings.redis_url_env:
            settings.redis.url = settings.redis_url_env
        if settings.whisper_model_env:
            settings.asr.model_size = settings.whisper_model_env
        if settings.translation_provider_env:
            settings.translation.provider = settings.translation_provider_env
        if settings.log_level_env:
            settings.logging.level = settings.log_level_env
        if settings.max_audio_seconds_env:
            settings.asr.max_audio_seconds = settings.max_audio_seconds_env

        return settings


settings = Settings.load()
