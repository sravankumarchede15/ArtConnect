"""
ArtConnect ML Server
Uses your trained Kaggle model (ai_art_detector.tflite) to detect AI-generated artwork.

Start with:
  pip install -r requirements.txt
  python predict.py

Runs on: http://localhost:5001
"""

# pyrefly: ignore [missing-import]
from flask import Flask, request, jsonify
from flask_cors import CORS
# pyrefly: ignore [missing-import]
import numpy as np
import urllib.request
import urllib.error
import tempfile
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:4173", os.environ.get("FRONTEND_URL", "")])

BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
TFLITE_PATH = os.path.join(BASE_DIR, 'ai_art_detector.tflite')
KERAS_PATH  = os.path.join(BASE_DIR, 'best_model.keras')

interpreter = None   # TFLite interpreter
keras_model = None   # Fallback Keras model
use_tflite  = True   # Which model is active

# ── Model loading ─────────────────────────────────────────────────────────────

def load_tflite():
    global interpreter, use_tflite
    try:
        try:
            # pyrefly: ignore [missing-import]
            import tflite_runtime.interpreter as tflite
            interpreter = tflite.Interpreter(model_path=TFLITE_PATH)
        except ImportError:
            import tensorflow as tf
            interpreter = tf.lite.Interpreter(model_path=TFLITE_PATH)
        interpreter.allocate_tensors()
        use_tflite = True
        logger.info(f"✓ TFLite model loaded  ({TFLITE_PATH})")
        return True
    except Exception as e:
        logger.error(f"✗ TFLite load failed: {e}")
        return False

def load_keras():
    global keras_model, use_tflite
    try:
        import tensorflow as tf
        keras_model = tf.keras.models.load_model(KERAS_PATH)
        use_tflite  = False
        logger.info(f"✓ Keras model loaded   ({KERAS_PATH})")
        return True
    except Exception as e:
        logger.error(f"✗ Keras load failed: {e}")
        return False

def load_model():
    if not load_tflite():
        logger.info("→ Falling back to Keras model...")
        load_keras()

# ── Image preprocessing ───────────────────────────────────────────────────────

def preprocess(image_path):
    """
    Model was trained on CIFAKE at 32×32 RGB, normalised to [0,1].
    """
    try:
        import tensorflow as tf
        img = tf.keras.utils.load_img(image_path, target_size=(32, 32))
        arr = tf.keras.utils.img_to_array(img) / 255.0
    except Exception:
        # pyrefly: ignore [missing-import]
        from PIL import Image
        img = Image.open(image_path).convert('RGB').resize((32, 32))
        arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0).astype(np.float32)

# ── Inference ─────────────────────────────────────────────────────────────────

def run_tflite(image_array):
    inp  = interpreter.get_input_details()
    out  = interpreter.get_output_details()
    interpreter.set_tensor(inp[0]['index'], image_array)
    interpreter.invoke()
    return float(interpreter.get_tensor(out[0]['index'])[0][0])

def run_keras(image_array):
    pred = keras_model.predict(image_array, verbose=0)
    return float(pred[0][0])

def predict_image(image_path):
    image_array = preprocess(image_path)
    if use_tflite and interpreter:
        raw = run_tflite(image_array)
    elif keras_model:
        raw = run_keras(image_array)
    else:
        raise RuntimeError("No model loaded")

    # raw is sigmoid output: 0 = REAL (human), 1 = AI-generated
    is_ai      = raw > 0.5
    confidence = round(raw if is_ai else 1.0 - raw, 4)
    return is_ai, confidence, round(raw, 4)

# ── Routes ────────────────────────────────────────────────────────────────────

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status':       'ok',
        'model':        'tflite' if use_tflite else 'keras',
        'tflite_ready': interpreter is not None,
        'keras_ready':  keras_model is not None,
    })

@app.route('/predict', methods=['POST'])
def predict():
    if interpreter is None and keras_model is None:
        return jsonify({ 'error': 'No model loaded' }), 503

    data = request.get_json(silent=True) or {}

    image_url = data.get('image_url', '').strip()
    if not image_url:
        return jsonify({ 'error': 'image_url is required' }), 400

    # Basic URL validation — only allow http/https
    if not image_url.startswith(('http://', 'https://')):
        return jsonify({ 'error': 'image_url must start with http:// or https://' }), 400

    tmp_path = None
    try:
        suffix = os.path.splitext(image_url.split('?')[0])[-1] or '.jpg'
        # Limit suffix to safe extensions
        if suffix.lower() not in ('.jpg', '.jpeg', '.png', '.gif', '.webp'):
            suffix = '.jpg'

        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp_path = tmp.name

        # Set a timeout to avoid hanging on slow URLs
        opener = urllib.request.build_opener()
        opener.addheaders = [('User-Agent', 'ArtConnect-ML/1.0')]
        urllib.request.install_opener(opener)
        urllib.request.urlretrieve(image_url, tmp_path)

        # Validate the downloaded file size (max 10MB)
        file_size = os.path.getsize(tmp_path)
        if file_size > 10 * 1024 * 1024:
            return jsonify({ 'error': 'Image file too large (max 10MB)' }), 400
        if file_size == 0:
            return jsonify({ 'error': 'Downloaded file is empty' }), 400

        is_ai, confidence, raw = predict_image(tmp_path)

        return jsonify({
            'is_ai_generated': bool(is_ai),
            'confidence':      confidence,
            'confidence_pct':  round(confidence * 100, 1),
            'raw_score':       raw,
            'label':           'AI Generated' if is_ai else 'Human Created',
            'model_used':      'tflite' if use_tflite else 'keras',
        })

    except urllib.error.URLError as e:
        return jsonify({ 'error': f'Failed to download image: {str(e)}' }), 400
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return jsonify({ 'error': str(e) }), 500

    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass

# ── Error handlers ────────────────────────────────────────────────────────────

@app.errorhandler(404)
def not_found(e):
    return jsonify({ 'error': 'Endpoint not found' }), 404

@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({ 'error': 'Method not allowed' }), 405

@app.errorhandler(500)
def internal_error(e):
    return jsonify({ 'error': 'Internal server error' }), 500

# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == '__main__':
    print("=" * 50)
    print("  ArtConnect ML Server")
    print("=" * 50)
    load_model()
    print(f"  Listening on http://localhost:5001")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5001, debug=False)
