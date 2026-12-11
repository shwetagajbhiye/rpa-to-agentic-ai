from dataclasses import dataclass
from datetime import datetime, timedelta
import http.client
import json
import re


class IntegrationError(Exception):
    def __init__(self, code):
        self.code = code
        super().__init__(code)


@dataclass(frozen=True)
class Scope:
    region: str
    order_ids: frozenset[str]


@dataclass(frozen=True)
class Evidence:
    order_id: str
    order_status: str
    promised_at: datetime
    carrier_status: str | None
    observed_at: datetime
    eta: datetime | None
    evidence_state: str
    disposition: str


def timestamp(value):
    if not isinstance(value, str):
        raise IntegrationError('INVALID_CONTRACT')
    try:
        result = datetime.fromisoformat(value.replace('Z', '+00:00'))
        if result.utcoffset() is None:
            raise ValueError('offset required')
        return result
    except ValueError as exc:
        raise IntegrationError('INVALID_CONTRACT') from exc


class LocalReadAPI:
    """Loopback-only teaching transport. No redirects or retries."""

    def __init__(self, port, token, timeout=1.0):
        self.port = port
        self.token = token
        self.timeout = timeout

    def read(self, resource, order_id):
        if resource not in {'orders', 'shipments'} or not re.fullmatch(r'O-[0-9]{3}', order_id):
            raise IntegrationError('INVALID_REQUEST')
        conn = http.client.HTTPConnection('127.0.0.1', self.port, timeout=self.timeout)
        try:
            conn.request('GET', f'/v1/{resource}/{order_id}', headers={
                'Authorization': f'Bearer {self.token}', 'Accept': 'application/json'})
            response = conn.getresponse()
            if response.status != 200:
                codes = {401: 'AUTHENTICATION_FAILED', 403: 'ACCESS_DENIED',
                         404: 'RECORD_NOT_FOUND', 429: 'RATE_LIMITED'}
                raise IntegrationError(codes.get(response.status, 'UPSTREAM_ERROR'))
            if response.getheader('Content-Type', '').split(';')[0].strip().lower() != 'application/json':
                raise IntegrationError('INVALID_CONTRACT')
            body = response.read(65537)
            if len(body) > 65536:
                raise IntegrationError('RESPONSE_TOO_LARGE')
            try:
                data = json.loads(body)
            except (ValueError, UnicodeError) as exc:
                raise IntegrationError('INVALID_CONTRACT') from exc
            if not isinstance(data, dict):
                raise IntegrationError('INVALID_CONTRACT')
            return data
        except TimeoutError as exc:
            raise IntegrationError('UPSTREAM_TIMEOUT') from exc
        except (OSError, http.client.HTTPException) as exc:
            raise IntegrationError('UPSTREAM_UNAVAILABLE') from exc
        finally:
            conn.close()


def investigate(order_id, scope, api, *, now, freshness=timedelta(hours=2)):
    # Scope is trusted application context, not an agent-supplied argument.
    if not isinstance(order_id, str) or not re.fullmatch(r'O-[0-9]{3}', order_id):
        raise IntegrationError('INVALID_REQUEST')
    if order_id not in scope.order_ids:
        raise IntegrationError('ACCESS_DENIED')
    if now.utcoffset() is None or freshness <= timedelta(0):
        raise ValueError('offset-aware clock and positive freshness required')
    order = api.read('orders', order_id)
    if order.get('orderNumber') != order_id or order.get('regionCode') != scope.region:
        raise IntegrationError('SCOPE_MISMATCH')
    if order.get('dispatchState') != 'DISPATCHED':
        raise IntegrationError('INVALID_CONTRACT')
    promised = timestamp(order.get('promiseUtc'))
    shipment = api.read('shipments', order_id)
    if shipment.get('linkedOrder') != order_id or shipment.get('region') != scope.region:
        raise IntegrationError('SCOPE_MISMATCH')
    if 'movement' not in shipment:
        raise IntegrationError('INVALID_CONTRACT')
    movement = shipment['movement']
    if movement not in (None, 'IN_TRANSIT', 'WEATHER_DELAY'):
        raise IntegrationError('INVALID_CONTRACT')
    observed = timestamp(shipment.get('eventUtc'))
    eta_raw = shipment.get('etaUtc')
    eta = None if eta_raw is None else timestamp(eta_raw)
    if observed > now:
        raise IntegrationError('INVALID_CONTRACT')
    if now - observed > freshness:
        state, disposition = 'STALE', 'REVIEW_REQUIRED'
    elif movement is None or eta is None:
        state, disposition = 'UNKNOWN', 'REVIEW_REQUIRED'
    elif eta > promised or movement == 'WEATHER_DELAY':
        state, disposition = 'AVAILABLE', 'REVIEW_REQUIRED'
    else:
        state, disposition = 'AVAILABLE', 'ETA_WITHIN_PROMISE'
    # Suppress stale or incomplete ETA in the canonical recommendation view.
    return Evidence(order_id, order['dispatchState'], promised, movement if state == 'AVAILABLE' else None,
                    observed, eta if state == 'AVAILABLE' else None, state, disposition)
