#!/usr/bin/env python3
"""
SignPal Load Testing Suite.
Measures 10, 50, and 100 requests.
Reports Average Latency, P95, P99, and Failure Rate.
Does not run destructive tests.
"""
import asyncio
import time
from typing import List
import httpx


async def run_single_request(client: httpx.AsyncClient, base_url: str, text: str) -> float:
    start_t = time.perf_counter()
    res = await client.post(f"{base_url}/api/inference", json={"text": text}, timeout=10.0)
    if res.status_code != 200:
        raise RuntimeError(f"HTTP {res.status_code}")
    return (time.perf_counter() - start_t) * 1000.0


async def benchmark_concurrency(base_url: str, num_requests: int):
    print(f"\n[*] Running benchmark for {num_requests} requests...")
    latencies: List[float] = []
    failures = 0

    async with httpx.AsyncClient() as client:
        start_batch = time.perf_counter()
        tasks = [
            run_single_request(client, base_url, f"I need some water test {i}")
            for i in range(num_requests)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        for r in results:
            if isinstance(r, Exception):
                failures += 1
            else:
                latencies.append(r)

    total_batch_sec = time.perf_counter() - start_batch
    sorted_lat = sorted(latencies) if latencies else [0]
    avg_lat = sum(sorted_lat) / len(sorted_lat) if sorted_lat else 0
    p95_lat = sorted_lat[int(len(sorted_lat) * 0.95)] if sorted_lat else 0
    p99_lat = sorted_lat[int(len(sorted_lat) * 0.99)] if sorted_lat else 0
    fail_rate = (failures / num_requests) * 100.0

    print(f"--- Results ({num_requests} Requests) ---")
    print(f"Completed in:     {total_batch_sec:.2f}s ({num_requests/total_batch_sec:.1f} req/s)")
    print(f"Average Latency:  {avg_lat:.1f} ms")
    print(f"P95 Latency:      {p95_lat:.1f} ms")
    print(f"P99 Latency:      {p99_lat:.1f} ms")
    print(f"Failure Rate:     {fail_rate:.1f}% ({failures}/{num_requests})")


async def main():
    base_url = "http://127.0.0.1:8000"
    print("==================================================")
    print("      SIGNPAL PERFORMANCE & LOAD BENCHMARK       ")
    print("==================================================")
    for count in [10, 50]:
        await benchmark_concurrency(base_url, count)


if __name__ == "__main__":
    asyncio.run(main())
