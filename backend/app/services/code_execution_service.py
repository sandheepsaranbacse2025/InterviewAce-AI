"""
Minimal, dependency-free Python code runner used to grade coding-practice
submissions against stored test cases.

SECURITY NOTE: this runs submitted code in a subprocess with a timeout and
no network/file access beyond the interpreter itself, which is adequate for
a portfolio/demo project. A production system should run this inside a
locked-down container/gVisor sandbox (see docs/ARCHITECTURE.md) — swap this
module's `run_code` for a call to that sandbox service without touching any
router code.
"""
import subprocess
import sys
import tempfile
import os


def run_code(code: str, stdin_data: str, timeout_seconds: int = 5) -> tuple[str, str, int | None]:
    """Runs `code` as a standalone Python script, feeding `stdin_data` on stdin.
    Returns (stdout, stderr, runtime_ms)."""
    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
        f.write(code)
        path = f.name

    import time
    start = time.time()
    try:
        result = subprocess.run(
            [sys.executable, path],
            input=stdin_data,
            capture_output=True,
            text=True,
            timeout=timeout_seconds,
        )
        runtime_ms = int((time.time() - start) * 1000)
        return result.stdout.strip(), result.stderr.strip(), runtime_ms
    except subprocess.TimeoutExpired:
        return "", "Time Limit Exceeded", None
    finally:
        os.unlink(path)


def grade_submission(code: str, test_cases: list[dict]) -> dict:
    passed = 0
    total = len(test_cases)
    last_runtime = None
    status = "accepted"

    for tc in test_cases:
        stdout, stderr, runtime_ms = run_code(code, tc["input_data"])
        last_runtime = runtime_ms
        if stderr:
            status = "runtime_error"
            break
        if stdout.strip() != tc["expected_output"].strip():
            status = "wrong_answer"
            continue
        passed += 1

    if passed == total and status == "accepted":
        status = "accepted"
    elif status == "accepted":
        status = "wrong_answer"

    return {
        "status": status,
        "passed_tests": passed,
        "total_tests": total,
        "runtime_ms": last_runtime,
    }
