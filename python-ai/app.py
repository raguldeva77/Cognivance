from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import sys

# Initialize Flask app
app = Flask(__name__)
CORS(app)

print("Loading LLM Model (this might take a minute on first run)...")
try:
    model_id = "google/flan-t5-base"
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_id)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Failed to load model: {e}")
    sys.exit(1)


def generate(prompt, max_new_tokens=120, min_new_tokens=20):
    """Helper: generate text from a prompt with FLAN-T5."""
    inputs = tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)
    outputs = model.generate(
        **inputs,
        max_new_tokens=max_new_tokens,
        min_new_tokens=min_new_tokens,
        no_repeat_ngram_size=4,      # prevents repetition of 4-gram phrases
        repetition_penalty=2.5,      # strongly penalises repeated tokens
        num_beams=4,                 # beam search for higher quality
        early_stopping=True
    )
    return tokenizer.decode(outputs[0], skip_special_tokens=True)


@app.route('/api/summarize', methods=['POST'])
def summarize():
    data = request.json
    logs_text = data.get('logs_text', '')

    if not logs_text:
        return jsonify({"summary": "No logs provided to summarize."}), 400

    # FLAN-T5 works best with short, instruction-style QA prompts
    prompt = (
        f"Work logs: {logs_text[:400]}\n\n"
        f"Write a two-sentence professional status update describing what was accomplished and any issues."
    )

    try:
        summary = generate(prompt, max_new_tokens=100, min_new_tokens=20)
        return jsonify({"summary": summary})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/analyze-blocker', methods=['POST'])
def analyze_blocker():
    data = request.json
    # Accept both 'blocker_text' (old) and 'blockerText' (new frontend field)
    blocker_text = data.get('blocker_text') or data.get('blockerText', '')

    if not blocker_text:
        return jsonify({"resolution": "No blocker text provided."}), 400

    prompt = (
        f"Problem: {blocker_text[:300]}\n\n"
        f"Suggest one practical engineering solution to resolve this problem."
    )

    try:
        resolution = generate(prompt, max_new_tokens=80, min_new_tokens=10)
        return jsonify({"resolution": resolution})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/work-risk', methods=['POST'])
def work_risk():
    data = request.json
    planned_hours = data.get('plannedHours', 0)
    actual_hours = data.get('actualHours', 0)
    delay_days = data.get('delayDays', 0)
    blockers = data.get('blockers', 'none')

    variance = round(actual_hours - planned_hours, 1)

    prompt = (
        f"Planned: {planned_hours}h, Actual: {actual_hours}h, Variance: {variance}h, "
        f"Delays: {delay_days} days, Blockers: {blockers}. "
        f"Is the workflow health Healthy, Moderate Risk, or High Risk? Give a one-sentence reason."
    )

    try:
        risk_analysis = generate(prompt, max_new_tokens=60, min_new_tokens=5)
        return jsonify({"risk_analysis": risk_analysis})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/daily-report', methods=['POST'])
def daily_report():
    data = request.json
    team_logs = data.get('team_logs', '')

    if not team_logs:
        return jsonify({"report": "No team logs provided."}), 400

    # Truncate logs to avoid exceeding model context
    truncated = team_logs[:500]

    prompt = (
        f"Team activity: {truncated}\n\n"
        f"Write a two-sentence manager report covering what the team completed and any concerns."
    )

    try:
        report = generate(prompt, max_new_tokens=120, min_new_tokens=20)
        return jsonify({"report": report})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "running", "model": "google/flan-t5-base"})


@app.route('/', methods=['GET'])
def index():
    return "Cognivance Local AI Microservice is running and ready to accept API requests!"


if __name__ == '__main__':
    # Run on port 5001 so it doesn't conflict with the Node backend on 5000
    app.run(port=5001, debug=True, use_reloader=False)
