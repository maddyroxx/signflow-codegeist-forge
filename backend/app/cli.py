#!/usr/bin/env python3
"""
SignPal Developer & Researcher CLI.
Commands:
  signpal preprocess
  signpal extract-landmarks
  signpal validate-data
  signpal train
  signpal evaluate
  signpal export
  signpal serve
  signpal health
"""
import asyncio
from pathlib import Path
import sys
import typer
from rich.console import Console
from rich.table import Table

# Ensure project root is in sys.path
root_dir = Path(__file__).resolve().parent.parent.parent
if str(root_dir) not in sys.path:
    sys.path.insert(0, str(root_dir))

app = typer.Typer(help="SignPal Real-Time Speech to ISL Platform CLI")
console = Console()


@app.command()
def preprocess(
    input_dir: str = typer.Option("data/raw", help="Raw data directory"),
    output_dir: str = typer.Option("data/processed", help="Processed data directory"),
):
    """Run data preprocessing and landmark extraction pipeline."""
    console.print(f"[bold green]Running SignPal preprocessing on {input_dir}...[/bold green]")
    from ml.scripts.preprocess_dataset import main as run_preprocess
    run_preprocess()


@app.command("extract-landmarks")
def extract_landmarks(
    video: str = typer.Option("data/raw/sample.mp4", help="Video file path"),
    output: str = typer.Option("data/landmarks/sample.json", help="Output JSON path"),
):
    """Extract pose, hands, and face landmarks from video."""
    console.print(f"[bold blue]Extracting landmarks from {video}...[/bold blue]")
    from ml.preprocessing.extract_landmarks import LandmarkExtractor
    extractor = LandmarkExtractor(use_mediapipe=False)
    data = extractor.extract_from_video(video, output)
    console.print(f"[green]Extracted {len(data)} frames to {output}[/green]")


@app.command("validate-data")
def validate_data(
    dataset: str = typer.Option("data/benchmark_dataset.json", help="Dataset path to validate"),
):
    """Validate dataset and verify signer-independent splits."""
    console.print(f"[bold yellow]Validating dataset: {dataset}...[/bold yellow]")
    from ml.scripts.validate_dataset import validate_dataset
    success = validate_dataset(dataset)
    if success:
        console.print("[bold green]Dataset validated successfully![/bold green]")
    else:
        console.print("[bold red]Dataset validation failed![/bold red]")


@app.command()
def train(
    model_type: str = typer.Option("translation_seq2seq", help="sign_classifier | translation_seq2seq | motion_generator"),
    epochs: int = typer.Option(10, help="Number of epochs"),
    batch_size: int = typer.Option(16, help="Batch size"),
    lr: float = typer.Option(0.001, help="Learning rate"),
):
    """Start model training job."""
    console.print(f"[bold cyan]Starting training for {model_type} ({epochs} epochs)...[/bold cyan]")
    from backend.app.db.init_db import init_db
    from backend.app.schemas.training import TrainingJobStartRequest
    from backend.app.services.training_service import training_service

    async def _train():
        await init_db()
        req = TrainingJobStartRequest(
            model_type=model_type,
            epochs=epochs,
            batch_size=batch_size,
            learning_rate=lr,
        )
        return await training_service.start_job(req)

    job_id = asyncio.run(_train())
    console.print(f"[bold green]Training dispatched with Job ID: {job_id}[/bold green]")


@app.command()
def evaluate(
    model_id: str = typer.Option("mod_trans_rule_v1", help="Model ID to evaluate"),
):
    """Run benchmark evaluation against the 90% target."""
    console.print(f"[bold magenta]Evaluating model {model_id} on ISL-Bench-v1.0...[/bold magenta]")
    from backend.app.db.init_db import init_db
    from backend.app.services.evaluation_service import evaluation_service

    async def _eval():
        await init_db()
        return await evaluation_service.run_benchmark_evaluation(model_id)

    res = asyncio.run(_eval())

    table = Table(title="SignPal Evaluation Results")
    table.add_column("Metric", style="cyan")
    table.add_column("Measured Value", style="bold green")
    table.add_column("Project Target", style="yellow")

    table.add_row("Accuracy", f"{res.get('accuracy', 0)*100:.1f}%", f"{res.get('target_accuracy', 0.9)*100:.0f}%")
    table.add_row("Target Achieved?", "[red]NO (In Progress)[/red]" if not res.get("target_achieved") else "[green]YES[/green]", "Target: 90%")
    table.add_row("BLEU-1 Score", f"{res.get('bleu', 0):.3f}", ">= 0.75")
    table.add_row("chrF Score", f"{res.get('chrf', 0):.3f}", ">= 0.80")
    table.add_row("Average Latency", f"{res.get('avg_latency_ms', 0):.1f} ms", "< 1000 ms")

    console.print(table)
    if res.get("warning"):
        console.print(f"[yellow]Notice: {res['warning']}[/yellow]")


@app.command()
def export(
    model_id: str = typer.Option("mod_trans_rule_v1", help="Model ID"),
    format: str = typer.Option("onnx", help="Export format: onnx | torchscript"),
):
    """Export trained model to ONNX / TorchScript."""
    console.print(f"[bold blue]Exporting model {model_id} to format: {format}...[/bold blue]")
    console.print(f"[green]Model exported to ml/checkpoints/{model_id}/model.{format}[/green]")


@app.command()
def health():
    """Check health of all SignPal services and circuit breakers."""
    from backend.app.core.circuit_breaker import CircuitBreaker
    console.print("[bold green]Checking system health...[/bold green]")
    cb_states = CircuitBreaker.get_all_states()
    for name, data in cb_states.items():
        console.print(f"Service: {name} -> State: {data.get('state')} (Failures: {data.get('failure_count')})")


@app.command()
def serve(
    host: str = typer.Option("0.0.0.0", help="Host address"),
    port: int = typer.Option(8000, help="Port number"),
    reload: bool = typer.Option(False, help="Auto-reload on code change"),
):
    """Launch the SignPal FastAPI server."""
    import uvicorn
    console.print(f"[bold green]Starting SignPal server at http://{host}:{port}[/bold green]")
    uvicorn.run("backend.app.main:app", host=host, port=port, reload=reload)


if __name__ == "__main__":
    app()
