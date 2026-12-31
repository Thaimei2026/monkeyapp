import unittest
from unittest.mock import patch

# Prevent real AWS connections during import
with patch("boto3.client"):
    import rag


class TestRAG(unittest.TestCase):

    @patch("rag.llm")
    @patch("rag.kb")
    def test_answer(self, kb, llm):

        kb.retrieve.return_value = {
            "retrievalResults": [
                {
                    "content": {"text": "Revenue is 4320000"},
                    "location": {
                        "s3Location": {
                            "uri": "s3://demo/Q4_Sales_Report.txt"
                        }
                    }
                }
            ]
        }

        llm.converse.return_value = {
            "output": {
                "message": {
                    "content": [
                        {"text": "Revenue is 4320000 [1]"}
                    ]
                }
            }
        }

        result = rag.ask_question("What is Q4 revenue?")

        self.assertIn("4320000", result["answer"])
        self.assertIn("Q4_Sales_Report.txt", result["sources"][0])


    @patch("rag.llm")
    @patch("rag.kb")
    def test_no_documents(self, kb, llm):

        kb.retrieve.return_value = {
            "retrievalResults": []
        }

        result = rag.ask_question("Unknown information")

        self.assertIn("Information not found", result["answer"])
        llm.converse.assert_not_called()


if __name__ == "__main__":
    unittest.main()