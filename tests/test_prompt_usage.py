import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

SCRIPT = Path(__file__).parents[1] / "mods/usage-limits/helpers/codex-session.py"
SPEC = importlib.util.spec_from_file_location("codex_session", SCRIPT)
CODEX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CODEX)


def event(kind, **payload):
    return {"type": "event_msg", "timestamp": "2026-12-07T12:00:00Z",
            "payload": {"type": kind, **payload}}


def usage(total, last):
    return event("token_count", info={"total_token_usage": {"total_tokens": total},
                                      "last_token_usage": {"total_tokens": last}})


class PromptUsageTest(unittest.TestCase):
    def metrics(self, records):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "rollout.jsonl"
            path.write_text("\n".join(map(json.dumps, records)), encoding="utf8")
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                self.assertEqual(CODEX.read_usage(path), 0)
            return dict(field.split("=") for field in output.getvalue().split())

    def test_latest_prompt_uses_cumulative_delta(self):
        fields = self.metrics([usage(100, 45), event("task_started", turn_id="a"),
                              usage(130, 30), event("turn_started", turn_id="a"),
                              usage(155, 25), event("task_started", turn_id="b"), usage(220, 65)])
        self.assertEqual(fields["promptTokens"], "65")
        self.assertEqual(fields["tokens"], "65")
        self.assertEqual(fields["calls"], "2")

    def test_missing_or_reset_baseline_never_reports_prompt_total(self):
        for records in ([event("task_started", turn_id="a"), usage(60, 40)],
                        [usage(100, 45), event("task_started", turn_id="b"), usage(20, 20)]):
            self.assertNotIn("promptTokens", self.metrics(records))


if __name__ == "__main__":
    unittest.main()
