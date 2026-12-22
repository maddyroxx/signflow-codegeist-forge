import json
from pathlib import Path
from sqlalchemy import select
from backend.app.core.logging import logger
from backend.app.db.base import Base
from backend.app.db.session import engine, async_session_factory
from backend.app.models.sign import Sign
from backend.app.models.dataset import Dataset, DatasetSample
from backend.app.models.ml_model import MLModel


async def init_db():
    logger.info("Initializing database schemas...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as session:
        # Check if signs are already seeded
        result = await session.execute(select(Sign).limit(1))
        existing_sign = result.scalar_one_or_none()

        if not existing_sign:
            seed_file = Path("data/seed_dictionary.json")
            if seed_file.exists():
                logger.info(f"Seeding ISL dictionary from {seed_file}...")
                with open(seed_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for sign_dict in data.get("signs", []):
                        sign = Sign(
                            sign_id=sign_dict["sign_id"],
                            gloss=sign_dict["gloss"],
                            english_meanings=sign_dict.get("english_meanings", []),
                            category=sign_dict.get("category", "general"),
                            duration=sign_dict.get("duration", 1.0),
                            hand_shape=sign_dict.get("hand_shape", ""),
                            orientation=sign_dict.get("orientation", ""),
                            movement=sign_dict.get("movement", ""),
                            facial_expression=sign_dict.get("facial_expression", {}),
                            keyframes=sign_dict.get("keyframes", []),
                            validation_status=sign_dict.get("validation_status", "demo"),
                            version=sign_dict.get("version", "1.0.0"),
                        )
                        session.add(sign)
                await session.commit()
                logger.info("ISL dictionary successfully seeded.")

        # Check if benchmark dataset is seeded
        ds_result = await session.execute(select(Dataset).limit(1))
        if not ds_result.scalar_one_or_none():
            bench_file = Path("data/benchmark_dataset.json")
            if bench_file.exists():
                logger.info(f"Seeding benchmark dataset from {bench_file}...")
                with open(bench_file, "r", encoding="utf-8") as f:
                    bench = json.load(f)
                    dataset = Dataset(
                        dataset_id="ISL-Bench-v1.0",
                        name="Standard Indian Sign Language Benchmark",
                        version=bench.get("version", "1.0.0"),
                        description=bench.get("description", ""),
                        sample_count=len(bench.get("samples", [])),
                        signer_count=len(bench.get("signers", [])),
                        validation_status="training_ready",
                        metadata_json=bench.get("splits", {}),
                    )
                    session.add(dataset)

                    for s in bench.get("samples", []):
                        sample = DatasetSample(
                            sample_id=s["id"],
                            dataset_id="ISL-Bench-v1.0",
                            english=s["english"],
                            isl_text=" ".join(s["isl_gloss"]),
                            isl_gloss=s["isl_gloss"],
                            signer_id=s.get("signer", "signer_01"),
                            split=s.get("split", "train"),
                            status="validated",
                            quality_score=0.98,
                        )
                        session.add(sample)
                await session.commit()
                logger.info("Benchmark dataset successfully seeded.")

        # Seed initial baseline models in Model Registry
        model_result = await session.execute(select(MLModel).limit(1))
        if not model_result.scalar_one_or_none():
            logger.info("Seeding baseline models in Model Registry...")
            models_to_seed = [
                MLModel(
                    model_id="mod_trans_rule_v1",
                    name="ISL Linguistic Rule Transformer Baseline",
                    version="1.0.0",
                    model_type="translation_seq2seq",
                    dataset_version="ISL-Bench-v1.0",
                    accuracy=0.742,
                    f1_score=0.728,
                    latency_ms=95.0,
                    memory_mb=120.0,
                    status="production",
                    is_production=True,
                    metadata_json={"notes": "Grammar transformation engine for ISL TSOV"},
                ),
                MLModel(
                    model_id="mod_sign_bilstm_v1",
                    name="BiLSTM ISL Landmark Sign Classifier",
                    version="1.0.0",
                    model_type="sign_classifier",
                    dataset_version="ISL-Bench-v1.0",
                    accuracy=0.785,
                    f1_score=0.771,
                    latency_ms=45.0,
                    memory_mb=85.0,
                    status="ready",
                    is_production=True,
                    metadata_json={"notes": "Trained on normalized shoulder-centered landmarks"},
                ),
                MLModel(
                    model_id="mod_motion_dict_v1",
                    name="Kinematic Keyframe Motion Generator",
                    version="1.0.0",
                    model_type="motion_generator",
                    dataset_version="ISL-Bench-v1.0",
                    accuracy=0.820,
                    f1_score=0.810,
                    latency_ms=30.0,
                    memory_mb=40.0,
                    status="production",
                    is_production=True,
                    metadata_json={"notes": "Procedural bone kinematics with smooth transitions"},
                ),
                MLModel(
                    model_id="mod_asr_whisper_small",
                    name="Faster-Whisper ASR Adapter",
                    version="small",
                    model_type="asr",
                    dataset_version="librispeech_eval",
                    accuracy=0.885,
                    f1_score=0.870,
                    latency_ms=210.0,
                    memory_mb=480.0,
                    status="production",
                    is_production=True,
                    metadata_json={"notes": "Optimized CTranslate2 quantized Whisper"},
                ),
            ]
            session.add_all(models_to_seed)
            await session.commit()
            logger.info("Model registry seeded.")
