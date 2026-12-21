"""Transient recent processing state. Results are never written to Blob Storage."""

import logging
import threading
from collections import deque

_lock = threading.Lock()
_orders = {}
_logs = deque(maxlen=500)
_MAX_RECENT_ORDERS = 200


def record_log(order_id, stage, message, level="info"):
    event = {"stage": stage, "message": str(message)}
    with _lock:
        order_logs = _orders.get(order_id, {}).get("processingLogs", [])
        order_logs = [*order_logs, event][-100:]
        if order_id in _orders:
            _orders[order_id]["processingLogs"] = order_logs
        _logs.append({"orderId": order_id, **event})
    log_method = getattr(logging, level, logging.info)
    log_method("PODS order=%s stage=%s: %s", order_id, stage, message)
    return event


def remember_order(order):
    with _lock:
        _orders[order["id"]] = order
        while len(_orders) > _MAX_RECENT_ORDERS:
            _orders.pop(next(iter(_orders)))


def get_orders():
    with _lock:
        return list(reversed(list(_orders.values())))


def get_order(order_id):
    with _lock:
        return _orders.get(order_id)


def get_logs(order_id=None):
    with _lock:
        events = list(_logs)
    if order_id:
        events = [event for event in events if event.get("orderId") == order_id]
    return events[-200:]
