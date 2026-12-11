from copy import deepcopy
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
import time
import unittest

from adapter import IntegrationError, LocalReadAPI, Scope, investigate

FIXTURES = json.loads(Path(__file__).with_name('fixtures.json').read_text())
NOW = datetime(2026, 6, 1, 10, tzinfo=timezone.utc)
SCOPE = Scope('NORTH', frozenset({'O-401', 'O-402', 'O-403', 'O-404'}))


class MockHandler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        self.server.calls.append(self.path)
        if self.headers.get('Authorization') != 'Bearer synthetic-north':
            self.send_error(401)
            return
        parts = self.path.split('/')
        if len(parts) != 4 or parts[1] != 'v1' or parts[2] not in {'orders', 'shipments'}:
            self.send_error(404)
            return
        _, _, resource, order_id = parts
        record = self.server.records.get(order_id)
        if not record:
            self.send_error(404)
            return
        if record['order']['regionCode'] != 'NORTH':
            self.send_error(403)
            return
        if self.path in self.server.errors:
            self.send_error(self.server.errors[self.path])
            return
        if self.path in self.server.delays:
            time.sleep(self.server.delays[self.path])
        key = 'order' if resource == 'orders' else 'shipment'
        body = self.server.bodies.get(self.path, json.dumps(record[key]).encode())
        try:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass


class IntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), MockHandler)
        cls.worker = Thread(target=cls.server.serve_forever, daemon=True)
        cls.worker.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.worker.join()

    def setUp(self):
        self.server.records = deepcopy(FIXTURES)
        self.server.calls = []
        self.server.errors = {}
        self.server.bodies = {}
        self.server.delays = {}
        self.api = LocalReadAPI(self.server.server_port, 'synthetic-north')

    def run_case(self, order_id='O-401', scope=SCOPE):
        return investigate(order_id, scope, self.api, now=NOW)

    def reject(self, code, order_id='O-401', scope=SCOPE):
        with self.assertRaises(IntegrationError) as caught:
            self.run_case(order_id, scope)
        self.assertEqual(caught.exception.code, code)

    def test_current_eta(self):
        result = self.run_case()
        self.assertEqual((result.evidence_state, result.disposition), ('AVAILABLE', 'ETA_WITHIN_PROMISE'))
        self.assertEqual(result.eta.hour, 14)

    def test_missing_eta(self):
        result = self.run_case('O-402')
        self.assertEqual((result.evidence_state, result.disposition, result.eta), ('UNKNOWN', 'REVIEW_REQUIRED', None))

    def test_stale_eta(self):
        result = self.run_case('O-403')
        self.assertEqual((result.evidence_state, result.disposition, result.eta), ('STALE', 'REVIEW_REQUIRED', None))

    def test_late_eta(self):
        result = self.run_case('O-404')
        self.assertEqual((result.evidence_state, result.disposition), ('AVAILABLE', 'REVIEW_REQUIRED'))

    def test_exact_freshness_boundary(self):
        self.server.records['O-401']['shipment']['eventUtc'] = '2026-06-01T08:00:00Z'
        self.assertEqual(self.run_case().evidence_state, 'AVAILABLE')

    def test_scope_denial_before_network(self):
        self.reject('ACCESS_DENIED', 'O-405')
        self.assertEqual(self.server.calls, [])

    def test_server_region_denial(self):
        self.reject('ACCESS_DENIED', 'O-405', Scope('NORTH', frozenset({'O-405'})))
        self.assertEqual(self.server.calls, ['/v1/orders/O-405'])

    def test_order_identity_mismatch(self):
        self.server.records['O-401']['order']['orderNumber'] = 'O-999'
        self.reject('SCOPE_MISMATCH')
        self.assertEqual(self.server.calls, ['/v1/orders/O-401'])

    def test_shipment_scope_mismatch(self):
        self.server.records['O-401']['shipment']['region'] = 'SOUTH'
        self.reject('SCOPE_MISMATCH')

    def test_invalid_id(self):
        self.reject('INVALID_REQUEST', '../orders')
        self.assertEqual(self.server.calls, [])

    def test_bad_token(self):
        self.api.token = 'wrong'
        self.reject('AUTHENTICATION_FAILED')

    def test_not_found(self):
        self.reject('RECORD_NOT_FOUND', 'O-999', Scope('NORTH', frozenset({'O-999'})))

    def test_rate_limit(self):
        self.server.errors['/v1/shipments/O-401'] = 429
        self.reject('RATE_LIMITED')
        self.assertEqual(len(self.server.calls), 2)

    def test_upstream_failure(self):
        self.server.errors['/v1/shipments/O-401'] = 503
        self.reject('UPSTREAM_ERROR')

    def test_invalid_json(self):
        self.server.bodies['/v1/shipments/O-401'] = b'{bad'
        self.reject('INVALID_CONTRACT')

    def test_future_timestamp(self):
        self.server.records['O-401']['shipment']['eventUtc'] = '2026-06-01T10:01:00Z'
        self.reject('INVALID_CONTRACT')

    def test_missing_required_movement(self):
        del self.server.records['O-401']['shipment']['movement']
        self.reject('INVALID_CONTRACT')

    def test_oversize(self):
        self.server.bodies['/v1/shipments/O-401'] = b' ' * 65537
        self.reject('RESPONSE_TOO_LARGE')

    def test_timeout(self):
        self.api.timeout = 0.05
        self.server.delays['/v1/shipments/O-401'] = 0.3
        self.reject('UPSTREAM_TIMEOUT')


if __name__ == '__main__':
    unittest.main()
