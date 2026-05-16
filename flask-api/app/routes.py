from flask import Blueprint, jsonify, request, current_app
from app.metrics import collect_metrics

api = Blueprint("api", __name__)

@api.route("/api/health")
def health():
    return jsonify({"status": "ok", "service": "flask-api"})

@api.route("/api/metrics")
def metrics():
    data = collect_metrics()
    r = current_app.redis
    r.set("latest_cpu", data["cpu"])
    r.set("latest_memory", data["memory"])
    r.set("latest_disk", data["disk"])
    r.incr("total_requests")
    db = current_app.db
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO metrics (cpu, memory, disk) VALUES (%s, %s, %s)",
        (data["cpu"], data["memory"], data["disk"])
    )
    db.commit()
    cursor.close()
    data["total_requests"] = int(r.get("total_requests") or 0)
    return jsonify(data)

@api.route("/api/metrics/history")
def metrics_history():
    db = current_app.db
    cursor = db.cursor()
    cursor.execute(
        "SELECT cpu, memory, disk, timestamp FROM metrics ORDER BY timestamp DESC LIMIT 20"
    )
    rows = cursor.fetchall()
    cursor.close()
    history = [
        {"cpu": r[0], "memory": r[1], "disk": r[2], "timestamp": r[3].strftime("%H:%M:%S")}
        for r in rows
    ]
    return jsonify(history)

@api.route("/api/logs", methods=["POST"])
def receive_logs():
    data = request.get_json()
    db = current_app.db
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO logs (service, level, message) VALUES (%s, %s, %s)",
        (data["service"], data["level"], data["message"])
    )
    db.commit()
    cursor.close()
    return jsonify({"status": "saved"})

@api.route("/api/logs")
def get_logs():
    db = current_app.db
    cursor = db.cursor()
    cursor.execute(
        "SELECT service, level, message, timestamp FROM logs ORDER BY timestamp DESC LIMIT 50"
    )
    rows = cursor.fetchall()
    cursor.close()
    logs = [
        {"service": r[0], "level": r[1], "message": r[2], "timestamp": r[3].strftime("%H:%M:%S")}
        for r in rows
    ]
    return jsonify(logs)

@api.route("/api/stats")
def stats():
    r = current_app.redis
    return jsonify({
        "total_requests": int(r.get("total_requests") or 0),
        "latest_cpu": float(r.get("latest_cpu") or 0),
        "latest_memory": float(r.get("latest_memory") or 0),
        "latest_disk": float(r.get("latest_disk") or 0)
    })
