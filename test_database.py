import sqlite3
import unittest
from pathlib import Path


class DatabaseTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA foreign_keys=ON")
        self.sql = Path(__file__).with_name("worker").joinpath("schema.sql").read_text()
        self.db.executescript(self.sql)

    def test_repeat_setup_and_relationships(self):
        self.db.executescript(self.sql)
        for table, count in dict(
            customers=100,
            products=50,
            orders=500,
            order_items=1000,
            tickets=100,
            return_requests=50,
            knowledge_articles=100,
        ).items():
            self.assertEqual(
                self.db.execute(f"SELECT count(*) FROM {table}").fetchone()[0], count
            )
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])
        self.assertEqual(
            self.db.execute(
                "SELECT count(DISTINCT order_id) FROM order_items"
            ).fetchone()[0],
            500,
        )

    def test_sample_orders(self):
        from server import orders

        for oid, expected in orders.items():
            self.assertEqual(
                self.db.execute(
                    """
            SELECT p.name,o.status,o.detail FROM orders o
            JOIN order_items i ON o.id=i.order_id
            JOIN products p ON p.id=i.product_id WHERE o.id=?""",
                    (oid,),
                ).fetchall(),
                [expected],
            )
