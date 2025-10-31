import io, os, base64, ssl, certifi, httpx
from datetime import datetime, timedelta
from rest_framework.views import APIView
from rest_framework.response import Response
from groq import Groq
from customClient.models import CustomClient
from customAdmin.models import SubscriptionPlan

# Initialize Groq client
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY not found in environment!")

# Disable SSL verification (development only!)
http_client = httpx.Client(
    verify=False,  
    timeout=30.0
)
groq_client = Groq(api_key=GROQ_API_KEY, http_client=http_client)

# for production
# groq_client = Groq(api_key=GROQ_API_KEY)

def get_client_from_header(request):
    if not getattr(request, 'client', None):
        return None, Response({'valid': False, 'error': 'Invalid or missing auth token'}, status=403)

    if not request.client.api_key:
        return None, Response({'error': 'Client does not have an API key. Please contact admin.'}, status=403)

    # Get API key from frontend-sent header
    api_key_from_header = request.headers.get("X-API-KEY")

    if not api_key_from_header:
        return None, Response({'error': 'Missing API key in request header'}, status=403)

    if request.client.api_key != api_key_from_header:
        return None, Response({'error': 'API key mismatch'}, status=403)
    
    return request.client, None

# ===========================
#  USAGE / LIMIT HELPERS
# ===========================
MODULE_KEYS = {
    'text-to-text': 'text-to-text',
    'text-to-speech': 'text-to-speech',
    'text-to-gen-speech': 'text-to-gen-speech',
    'speech-to-text': 'speech-to-text',
    'speech-to-gen-text': 'speech-to-gen-text',
    'speech-to-speech': 'speech-to-speech',
    'speech-to-gen-speech': 'speech-to-gen-speech',
}

def _today_str():
    return datetime.utcnow().strftime('%Y-%m-%d')

def _cleanup_old_history(usage):
    """Remove history entries older than 15 days"""
    history = usage.get('history', {})
    if not history:
        return
    
    today = datetime.utcnow()
    cutoff_date = today - timedelta(days=15)
    cutoff_str = cutoff_date.strftime('%Y-%m-%d')
    
    # Remove entries older than 15 days
    keys_to_remove = [date for date in history.keys() if date < cutoff_str]
    for key in keys_to_remove:
        del history[key]
    
    usage['history'] = history

def _initialize_daily_usage(client: CustomClient):
    """Initialize today's usage in history and current modules"""
    usage = client.usage or {}
    today = _today_str()
    
    # Initialize history if needed
    if 'history' not in usage:
        usage['history'] = {}
    
    history = usage['history']
    
    # If today's entry doesn't exist, initialize it
    if today not in history:
        history[today] = {}
        usage['history'] = history
    
    # Initialize modules for today based on history
    if 'modules' not in usage:
        usage['modules'] = {}
    
    modules = usage['modules']
    today_usage = history[today]
    
    # Sync modules with today's history
    for module_key, count in today_usage.items():
        modules[module_key] = {'requests_today': count}
    
    # Cleanup old history (keep max 15 days)
    _cleanup_old_history(usage)
    
    usage['last_reset'] = today
    client.usage = usage
    client.save(update_fields=['usage'])

def _is_module_enabled(plan: SubscriptionPlan, module_key: str) -> bool:
    try:
        enabled_modules = plan.modules or []
    except Exception:
        enabled_modules = []
    return module_key in enabled_modules if enabled_modules else True

def _get_daily_limit(plan: SubscriptionPlan, module_key: str) -> int:
    limits = plan.limits or {}

    per_module = limits.get('per_module')
    if isinstance(per_module, dict):
        module_limits = per_module.get(module_key)
        if isinstance(module_limits, dict):
            daily = module_limits.get('requests_per_day')
            if isinstance(daily, int):
                return daily

    drm = limits.get('daily_requests_per_module')
    if isinstance(drm, dict):
        val = drm.get(module_key)
        if isinstance(val, int):
            return val

    dr = limits.get('daily_requests')
    if isinstance(dr, dict):
        val = dr.get(module_key)
        if isinstance(val, int):
            return val
    if isinstance(dr, int):
        return dr

    return None

def enforce_and_increment_usage(client: CustomClient, module_key: str, increment_by):
    # Get effective plan (auto-switches to Free if expired)
    plan = client.get_effective_plan()
    if not plan:
        raise Exception('Client has no subscription plan')
    # Check module access
    if not _is_module_enabled(plan, module_key):
        raise Exception('Module not enabled for current plan')
    
    # Initialize daily usage and history
    _initialize_daily_usage(client)
    
    # Read current count
    usage = client.usage or {}
    today = _today_str()
    
    # Get today's usage from history
    history = usage.get('history', {})
    today_usage = history.get(today, {})
    requests_today = int(today_usage.get(module_key, 0))
    
    # Check limit - ensure we don't exceed limit after increment
    limit = _get_daily_limit(plan, module_key)
    if limit is not None and (requests_today + increment_by) > int(limit):
        raise Exception('Daily request limit reached')
    
    # Increment today's usage in history
    today_usage[module_key] = requests_today + increment_by
    history[today] = today_usage
    usage['history'] = history
    
    # Also update modules for backward compatibility
    modules_usage = usage.setdefault('modules', {})
    modules_usage[module_key] = {'requests_today': today_usage[module_key]}
    usage['modules'] = modules_usage
    
    # Cleanup old history (keep max 15 days)
    _cleanup_old_history(usage)
    
    client.usage = usage
    client.save(update_fields=['usage'])

# ===========================
#  MODULE IMPLEMENTATIONS
# ===========================

# requests : 30/minute and 14.4K/day
# tokens : 6K/minute and 500K/day
def generate_text_to_text(prompt, system_role):
    try: 
        completion = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_role},
                {"role": "user", "content": prompt}
            ],
            temperature=1,
            max_completion_tokens=128,
            top_p=1,
            stream=False
        )
        return completion.choices[0].message.content
    except Exception as e:
        raise Exception(f"Text generation failed: {str(e)}")

# Requests : 10/minute and 100/day
# Tokens : 1.2K/minute and 3.6K/day
def generate_text_to_speech(prompt, voice):
    try:
        response = groq_client.audio.speech.create(
            model="playai-tts",
            voice=voice,
            input=prompt,
            response_format="wav"
        )
        audio_bytes = response.read()
        audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")
        return {"audio_base64": audio_base64}
    except Exception as e:
        raise Exception(f"Speech generation failed: {str(e)}")

# Requests : 20/minute and 2K/day
def generate_speech_to_text(file):
    try:
        file_content = file.read()
        response = groq_client.audio.transcriptions.create(
            model="whisper-large-v3",
            file=("audio.wav", io.BytesIO(file_content))
        )
        return response.text
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")

# ===========================
#  APIs IMPLEMENTATIONS
# ===========================

# ----- TEXT TO TEXT -----
class TextToTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        try:
            enforce_and_increment_usage(client, MODULE_KEYS['text-to-text'], increment_by=1)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system message / personality
        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            output = generate_text_to_text(prompt, system_role)
            return Response({"response": output}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- TEXT TO SPEECH -----
class TextToSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        try:
            enforce_and_increment_usage(client, MODULE_KEYS['text-to-speech'], increment_by=1)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        # Get voice parameter, default to Thunder-PlayAI
        voice = request.data.get("voice", "Thunder-PlayAI")

        try:
            audio_data = generate_text_to_speech(prompt, voice)
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}"}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- TEXT TO GEN SPEECH -----
class TextToGenSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        try:
            enforce_and_increment_usage(client, MODULE_KEYS['text-to-gen-speech'], increment_by=1)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # Get voice parameter, default to Thunder-PlayAI
        voice = request.data.get("voice", "Thunder-PlayAI")

        try:
            generated_text = generate_text_to_text(prompt, system_role)
            audio_data = generate_text_to_speech(generated_text, voice)
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "generated_text": generated_text}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO TEXT -----
class SpeechToTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        try:
            enforce_and_increment_usage(client, MODULE_KEYS['speech-to-text'], increment_by=1)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        try:
            transcript = generate_speech_to_text(file)
            return Response({"transcript": transcript}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
            
# ----- SPEECH TO GEN TEXT -----
class SpeechToGenTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        try:
            enforce_and_increment_usage(client, MODULE_KEYS['speech-to-gen-text'], increment_by=1)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            transcript = generate_speech_to_text(file)
            response = generate_text_to_text(transcript, system_role)
            return Response({"response": response}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO SPEECH -----
class SpeechToSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        try:
            enforce_and_increment_usage(client, MODULE_KEYS['speech-to-speech'], increment_by=2)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)
        
        # Get voice parameter, default to Thunder-PlayAI
        voice = request.data.get("voice", "Thunder-PlayAI")
            
        try:
            transcript = generate_speech_to_text(file)
            audio_data = generate_text_to_speech(transcript, voice)
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "transcript": transcript}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO GEN SPEECH -----
class SpeechToGenSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        try:
            enforce_and_increment_usage(client, MODULE_KEYS['speech-to-gen-speech'], increment_by=2)
        except Exception as e:
            return Response({"error": str(e)}, status=403)

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # Get voice parameter, default to Thunder-PlayAI
        voice = request.data.get("voice", "Thunder-PlayAI")

        try:
            transcript = generate_speech_to_text(file)
            response = generate_text_to_text(transcript, system_role)
            audio_data = generate_text_to_speech(response, voice)
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "response": response}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
# ===========================
#  WEBSOCKET HELPER FUNCTIONS
# ===========================

def process_speech_to_gen_speech(client: CustomClient, audio_file, system_role, messages=None, voice=None):
    """
    Process speech-to-generated-speech with usage tracking and subscription checks.
    Used by WebSocket consumers.
    
    Args:
        client: CustomClient instance
        audio_file: File-like object containing audio data
        system_role: System role/personality for AI
        messages: Optional list of conversation messages [{role, content}, ...]
        voice: Optional voice name (defaults to Thunder-PlayAI)
    
    Returns: (transcript, generated_text, audio_base64)
    Raises: Exception if limits exceeded or module not enabled
    """
    # Enforce usage limits BEFORE processing - WebSocket services count as +2 usage
    enforce_and_increment_usage(client, MODULE_KEYS['speech-to-gen-speech'], increment_by=2)
    
    # Default voice to Thunder-PlayAI if not provided
    if not voice:
        voice = "Thunder-PlayAI"
    
    # Step 1: Speech to Text
    transcript = generate_speech_to_text(audio_file)
    
    # Step 2: Generate text using AI with conversation history
    # Build the prompt with conversation history if provided
    if messages and isinstance(messages, list) and len(messages) > 0:
        # Build conversation context from history
        conversation_context = ""
        for msg in messages:
            if isinstance(msg, dict) and "role" in msg and "content" in msg:
                role_label = "User" if msg["role"] == "user" else "Assistant"
                conversation_context += f"{role_label}: {msg['content']}\n"
        
        # Add current transcript as user input
        full_prompt = f"{conversation_context}User: {transcript}"
    else:
        # No history, just use transcript as prompt
        full_prompt = transcript
    
    # Generate AI response using text-to-text
    generated_text = generate_text_to_text(full_prompt, system_role)
    print(f"Generated text: {generated_text}")

    # Step 3: Text to Speech
    audio_data = generate_text_to_speech(generated_text, voice)
    audio_base64 = audio_data['audio_base64']
    
    return transcript, generated_text, audio_base64
