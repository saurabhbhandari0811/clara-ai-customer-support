import io
import json
import unittest
from unittest.mock import patch
from server import answer


class SupportTests(unittest.TestCase):
    def demo(self, q, **kwargs):
        return answer(dict(provider="Demo", q=q, **kwargs))

    def test_hindi_order_change(self):
        result = self.demo("मेरे ऑर्डर #10482 की स्थिति क्या है?", oid="10456")
        self.assertIn("रास्ते में", result["text"])
        self.assertEqual(result["oid"], "10482")

    def test_return_flow(self):
        prompt = self.demo("Start a return")
        result = self.demo("#10456", intent=prompt["intent"])
        self.assertEqual(result["action"], "Request return")
        self.assertIsNone(self.demo("return #10482")["action"])

    def test_cancel(self):
        self.assertEqual(self.demo("Cancel #10501")["action"], "Cancel order")
        self.assertNotEqual(self.demo("Cancel #10482")["action"], "Cancel order")

    @patch("server.urllib.request.urlopen", side_effect=TimeoutError)
    def test_timeout(self, request):
        result = answer(dict(q="shipping", provider="Gemini", apiKey="fake"))
        self.assertIn("$15", result["text"])
        self.assertNotIn("generated", result)
        self.assertEqual(request.call_count, 1)

    def test_providers(self):
        for provider, key, data in [
            (
                "Gemini",
                "fake",
                {
                    "candidates": [
                        {"finishReason": "STOP", "content": {"parts": [{"text": "OK"}]}}
                    ]
                },
            ),
            (
                "OpenAI",
                "sk-fake",
                {"output": [{"content": [{"type": "output_text", "text": "OK"}]}]},
            ),
        ]:
            with patch(
                "server.urllib.request.urlopen",
                return_value=io.BytesIO(json.dumps(data).encode()),
            ) as request:
                result = answer(dict(q="shipping", provider=provider, apiKey=key))
                self.assertIn(b"Clara AI", request.call_args.args[0].data)
                self.assertTrue(result["generated"])
                self.assertEqual(result["provider"], provider)
                self.assertEqual(result["text"], "OK")
