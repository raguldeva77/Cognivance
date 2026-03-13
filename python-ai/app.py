from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import sys

# Initialize Flask app
app = Flask(__name__)
CORS(app)

print("Loading LLM Model (this might take a minute on first run)...")
try:
    model_id = "google/flan-t5-small"
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_id)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Failed to load model: {e}")
    sys.exit(1)

@app.route('/api/summarize', methods=['POST'])
def summarize():
    data = request.json
    logs_text = data.get('logs_text', '')
    
    if not logs_text:
        return jsonify({"summary": "No logs provided to summarize."}), 400

    prompt = f"Summarize the following daily work activities into a professional paragraph for a manager: {logs_text}"
    
    try:
        inputs = tokenizer(prompt, return_tensors="pt")
        outputs = model.generate(**inputs, max_length=150, min_length=30)
        summary = tokenizer.decode(outputs[0], skip_special_tokens=True)
        return jsonify({"summary": summary})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/analyze-blocker', methods=['POST'])
def analyze_blocker():
    data = request.json
    blocker_text = data.get('blocker_text', '')
    
    if not blocker_text:
        return jsonify({"resolution": "No blocker text provided."}), 400

    prompt = f"Provide a brief, practical engineering suggestion to resolve this blocker: {blocker_text}"
    
    try:
        inputs = tokenizer(prompt, return_tensors="pt")
        outputs = model.generate(**inputs, max_length=100)
        resolution = tokenizer.decode(outputs[0], skip_special_tokens=True)
        return jsonify({"resolution": resolution})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "running", "model": "google/flan-t5-small"})

@app.route('/', methods=['GET'])
def index():
    return "Cognivance Local AI Microservice is running and ready to accept API requests!"

if __name__ == '__main__':
    # Run on port 5001 so it doesn't conflict with the Node backend on 5000
    app.run(port=5001, debug=True, use_reloader=False)
